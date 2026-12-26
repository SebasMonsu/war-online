// Servidor do War Online: páginas, salas com código, partida, chat e voz.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { criaSalas } from './game/salas.js';
import { Stats } from './game/stats.js';
import { StatsBanco, conecta, endereco } from './game/banco.js';
import { Tradutor, Fala, LINGUAS } from './game/voz.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = +process.env.PORT || 3777;
const DATA = process.env.DATA_DIR || path.join(ROOT, 'data');
const BOT_MS = +process.env.BOT_MS || 0; // só para testes: pausa fixa dos robôs
const GRACE = +process.env.GRACE_MS || 25000; // tempo para reconectar antes do robô assumir
fs.mkdirSync(DATA, { recursive: true });
if (!process.env.LINK_VIVO) fs.rmSync(path.join(DATA, 'link.txt'), { force: true }); // link de uma sessão anterior já não vale
const ARQ = path.join(DATA, 'stats.json');
let stats;
if (process.env.DATABASE_URL) { stats = new StatsBanco(ARQ, await conecta(endereco(process.env.DATABASE_URL))); if (await stats.envia()) console.log('Ranking guardado no banco de dados:', Object.keys(stats.d).length, 'jogadores'); } else stats = new Stats(ARQ);
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, async () => { if (stats.fila?.length) await Promise.race([stats.envia(), new Promise((r) => setTimeout(r, 8000))]); process.exit(0); });
const DADOS_MS = +(process.env.DADOS_MS ?? 15000); // espera a pessoa jogar os dados; depois eles caem sozinhos
const tradutor = new Tradutor(); tradutor.liga(); // já deixa pronto: carregar demora uns 20 s

// ---------- arquivos ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const nm = (...p) => path.join(ROOT, 'node_modules', ...p);
const MOUNT = [['/vendor/three/', nm('three') + path.sep], ['/vendor/fonts/', nm('@fontsource') + path.sep], ...['map', 'engine', 'bot', 'salas', 'sorte'].map((x) => [`/shared/${x}.js`, path.join(ROOT, 'game', x + '.js')]), ['/', path.join(ROOT, 'public') + path.sep]];
const server = http.createServer((req, res) => {
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (p === '/health') { res.end('ok'); return; }
  if (p === '/ranking-ok') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify({ banco: !!stats.db, pronto: !!stats.pronto, fila: stats.fila?.length ?? 0 })); return; } // só diz se o ranking está a salvo
  if (p === '/link') { let l = ''; try { l = fs.readFileSync(path.join(DATA, 'link.txt'), 'utf8').trim(); } catch {} res.writeHead(200, { 'content-type': 'text/plain', 'cache-control': 'no-store' }).end(l); return; } // endereço público criado por online.js
  if (p === '/') p = '/index.html';
  const [pre, dir] = MOUNT.find(([a]) => p.startsWith(a));
  const f = pre.endsWith('/') ? path.normalize(path.join(dir, p.slice(pre.length))) : dir;
  if (!f.startsWith(dir) || !MIME[path.extname(f)]) { res.writeHead(404).end('Não encontrado'); return; }
  fs.stat(f, (e, s) => {
    if (e || !s.isFile()) { res.writeHead(404).end('Não encontrado'); return; }
    const tag = `"${s.size.toString(36)}-${Math.floor(s.mtimeMs).toString(36)}"`;
    const h = { 'content-type': MIME[path.extname(f)], etag: tag, 'cache-control': p.startsWith('/vendor/') ? 'public, max-age=86400' : 'no-cache', 'x-content-type-options': 'nosniff' };
    if (req.headers['if-none-match'] === tag) { res.writeHead(304, h).end(); return; }
    res.writeHead(200, { ...h, 'content-length': s.size });
    if (req.method === 'HEAD') res.end(); else fs.createReadStream(f).on('error', () => res.destroy()).pipe(res);
  });
});

const { H, rooms } = criaSalas({ stats, tradutor, LINGUAS, BOT_MS, GRACE, DADOS_MS });

// ---------- mensagens ----------
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16 * 1024 });
wss.on('connection', (ws) => {
  ws.alive = true; ws.budget = 60; ws.voice = 80;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => {});
  ws.on('message', (buf, bin) => {
    if (bin) { // voz: repassa aos outros da sala com 2 bytes de identificação na frente
      const r = ws.room; if (!r || !ws.member.mic || buf.length > 2000 || --ws.voice < 0) return;
      const out = Buffer.allocUnsafe(buf.length + 2); out.writeUInt16LE(ws.member.id, 0); buf.copy(out, 2);
      for (const x of r.m) if (x.ws && x.ws !== ws && x.ws.readyState === 1 && x.ws.bufferedAmount < 60000) x.ws.send(out, { binary: true });
      if (tradutor.usavel && r.alvos(ws).length) (ws.fala ??= new Fala((pcm) => tradutor.ouve(pcm, ws.lang), (o) => ws.room?.traduz(ws, o.texto).catch((e) => console.error('[voz]', e)))).quadro(buf);
      return;
    }
    if (--ws.budget < 0) return;
    try {
      const d = JSON.parse(buf); if (typeof d !== 'object' || !d || !Object.hasOwn(H, d.t)) return;
      if (d.t !== 'hello' && !ws.token) return;
      H[d.t](ws, d);
    } catch (e) { ws.send(JSON.stringify({ t: 'err', m: e instanceof SyntaxError ? 'Mensagem inválida.' : e.message })); }
  });
  ws.on('close', () => { ws.fala?.para(); ws.room?.drop(ws); });
});
setInterval(() => { for (const ws of wss.clients) { ws.budget = Math.min(60, ws.budget + 20); ws.voice = Math.min(80, ws.voice + 35); } }, 1000).unref();
setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, 20000).unref();

server.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `A porta ${PORT} já está em uso. O jogo talvez já esteja aberto: http://localhost:${PORT}` : e); process.exit(1); });
server.listen(PORT, () => {
  console.log(`\n  WAR ONLINE\n  Neste computador:  http://localhost:${PORT}`);
  for (const l of Object.values(os.networkInterfaces())) for (const a of l) if (a.family === 'IPv4' && !a.internal) console.log(`  Na mesma rede:     http://${a.address}:${PORT}`);
});

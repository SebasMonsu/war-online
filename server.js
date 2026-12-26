// Servidor do War Online: páginas, salas com código, partida, chat e voz.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomInt, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { Game } from './game/engine.js';
import { botAction } from './game/bot.js';
import { Stats } from './game/stats.js';
import { Tradutor, Fala, LINGUAS } from './game/voz.js';
import { MAPAS, COLORS, MAX_PLAYERS, battleMs, marchMs, NOTICE } from './game/map.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = +process.env.PORT || 3777;
const DATA = process.env.DATA_DIR || path.join(ROOT, 'data');
const BOT_MS = +process.env.BOT_MS || 0; // só para testes: pausa fixa dos robôs
const GRACE = +process.env.GRACE_MS || 25000; // tempo para reconectar antes do robô assumir
fs.mkdirSync(DATA, { recursive: true });
if (!process.env.LINK_VIVO) fs.rmSync(path.join(DATA, 'link.txt'), { force: true }); // link de uma sessão anterior já não vale
const stats = new Stats(path.join(DATA, 'stats.json'));
const DADOS_MS = +(process.env.DADOS_MS ?? 15000); // espera a pessoa jogar os dados; depois eles caem sozinhos
const tradutor = new Tradutor(); let nChat = 0, nTrad = 0; tradutor.liga(); // já deixa pronto: carregar demora uns 20 s

// ---------- arquivos ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const nm = (...p) => path.join(ROOT, 'node_modules', ...p);
const MOUNT = [['/vendor/three/', nm('three') + path.sep], ['/vendor/fonts/', nm('@fontsource') + path.sep], ['/shared/map.js', path.join(ROOT, 'game', 'map.js')], ['/', path.join(ROOT, 'public') + path.sep]];
const server = http.createServer((req, res) => {
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (p === '/health') { res.end('ok'); return; }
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

// ---------- salas ----------
const rooms = new Map();
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const BOTS = ['General Bigode', 'Capitã Faísca', 'Sargento Pudim', 'Major Trovão', 'Cabo Batata', 'Coronel Gelado', 'Tenente Pipoca', 'Marechal Soneca', 'Recruta Zé', 'Almirante Boia'];
const clean = (s, n) => String(s ?? '').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n);
const fail = (m) => { throw new Error(m); };

class Room {
  constructor() {
    do this.code = Array.from({ length: 5 }, () => ABC[randomInt(ABC.length)]).join(''); while (rooms.has(this.code));
    this.m = []; this.game = null; this.opts = { timer: 180, fast: false, map: 'mundo' }; this.log = []; this.timers = {}; this.nextId = 1; this.empty = Date.now();
    rooms.set(this.code, this);
  }
  // membros: {id, token, name, color, bot, ws, seat, mic, watch}
  players() { return this.m.filter((x) => !x.watch); }
  send(x, d) { if (x.ws?.readyState === 1) x.ws.send(typeof d === 'string' ? d : JSON.stringify(d)); }
  all(d) { const s = JSON.stringify(d); for (const x of this.m) this.send(x, s); }
  freeColor() { return Object.keys(COLORS).find((c) => !this.players().some((x) => x.color === c)); }
  sync() {
    const host = this.host();
    this.all({ t: 'room', code: this.code, opts: this.opts, host: host?.id, playing: !!this.game, m: this.m.map((x) => ({ id: x.id, name: x.name, color: x.color, bot: !!x.bot, on: !!x.bot || !!x.ws, mic: !!x.mic, seat: x.seat ?? -1, watch: !!x.watch, wins: x.bot ? null : stats.get(x.token).wins })) });
  }
  // ---------- tradução ----------
  /** Idiomas de quem está na sala e quer ouvir `ws` traduzido. */
  alvos(ws) { return ws.lang ? [...new Set(this.m.filter((x) => x.ws && x.ws !== ws && x.ws.quer && x.ws.lang && x.ws.lang !== ws.lang).map((x) => x.ws.lang))] : []; }
  /** Traduz `texto` (ou a promessa dele) e vai mandando a legenda enquanto ela sai. */
  async traduz(ws, texto, extra = {}) {
    const x = ws.member, para = this.alvos(ws), de = ws.lang, k = ++nTrad; if (!x || !para.length) return;
    texto = await texto; if (!texto) return;
    const manda = (tr, fim) => { for (const y of this.m) if (y.ws && y !== x && y.ws.quer && tr[y.ws.lang]) this.send(y, { t: 'trad', k, fim, id: x.id, name: x.name, color: x.color, de, text: tr[y.ws.lang], orig: texto, ...extra }); };
    await tradutor.traduz(texto, de, para, manda);
  }
  host() { return this.m.find((x) => !x.bot && x.ws) || this.m.find((x) => !x.bot); }
  say(text) { this.all({ t: 'sys', text }); }

  join(ws, { token, name, color }) {
    let x = this.m.find((y) => y.token === token);
    if (x) {
      if (x.ws && x.ws !== ws) { const old = x.ws; old.room = null; old.member = null; old.send(JSON.stringify({ t: 'bye', m: 'Você entrou nesta sala em outra janela.' })); }
      x.ws = ws; if (name && !this.game) x.name = name;
      clearTimeout(this.timers['g' + x.id]);
      if (x.seat >= 0 && this.game && !x.left) { this.game.p[x.seat].bot = false; clearTimeout(this.timers.bot); }
    } else {
      const watch = !!this.game || this.players().length >= MAX_PLAYERS;
      if (this.m.length >= 40) fail('A sala está lotada.');
      const free = !watch && COLORS[color] && !this.players().some((y) => y.color === color);
      x = { id: this.nextId++, token, name, color: watch ? null : free ? color : this.freeColor(), ws, watch };
      this.m.push(x);
    }
    ws.room = this; ws.member = x; this.empty = 0;
    this.send(x, { t: 'joined', code: this.code, id: x.id, seat: x.seat ?? -1 });
    this.sync();
    if (this.game) { this.send(x, { t: 'game', ev: [], s: this.game.view(x.seat ?? -1), dl: this.left(), snap: true }); if (this.rola) this.send(x, { ...this.rola.msg, who: [...this.rola.who] }); this.arm(); }
    this.say(`${x.name} entrou${x.watch ? ' para assistir' : ''}.`);
  }
  drop(ws) {
    const x = ws.member; if (!x || x.ws !== ws) return;
    x.ws = null; x.mic = false;
    if (this.game && x.seat >= 0) {
      this.say(`${x.name} caiu. Se não voltar logo, um robô joga no lugar.`);
      this.timers['g' + x.id] = setTimeout(() => { if (!x.ws && this.game) { this.game.p[x.seat].bot = true; this.pushView(); this.arm(); } }, GRACE);
    } else { this.timers['g' + x.id] = setTimeout(() => { if (!x.ws) { this.m = this.m.filter((y) => y !== x); this.sync(); } }, GRACE); }
    if (!this.m.some((y) => y.ws)) this.empty = Date.now();
    this.sync();
  }
  leave(ws) {
    const x = ws.member; ws.fala?.para(); ws.room = ws.member = null; if (!x) return;
    x.ws = null; x.mic = false; clearTimeout(this.timers['g' + x.id]);
    if (this.game && x.seat >= 0 && this.game.phase !== 'over') { stats.record(x.token, x.name, false, this.game.p[x.seat].st); x.left = true; x.token = 'saiu-' + randomUUID(); this.game.p[x.seat].bot = true; this.pushView(); this.arm(); } else this.m = this.m.filter((y) => y !== x);
    if (!this.m.some((y) => y.ws)) this.empty = Date.now();
    this.say(`${x.name} saiu.`); this.sync();
  }

  // ---------- partida ----------
  start() {
    const pl = this.players();
    if (pl.length < 2) fail('Chame alguém com o código da sala ou adicione um robô.');
    pl.forEach((x, i) => { x.seat = i; });
    this.game = new Game(pl, { openObjectives: false, map: this.opts.map });
    this.mem = {}; this.recorded = false; this.hold = Date.now() + NOTICE.mission; for (const x of this.m) x.ready = false;
    this.sync(); this.push(true);
  }
  // ---------- dados na mão ----------
  /** Faz a jogada; num ataque, antes espera as pessoas envolvidas jogarem os dados. */
  joga(seat, x) {
    const g = this.game; if (this.rola) fail('Espere os dados.');
    if (x?.a === 'next') this.sobra = this.left();
    if (x?.a !== 'attack' || seat !== g.turn) { g.act(seat, x); return this.push(); }
    g.checkAttack(x); const def = g.t[x.to].o, gente = (i) => !g.p[i].bot && this.m.some((y) => y.seat === i && y.ws && !y.left), who = new Set([seat, def].filter(gente));
    if (!who.size || !DADOS_MS) { g.act(seat, x); return this.push(); }
    clearTimeout(this.timers.bot); clearTimeout(this.timers.turn);
    this.rola = { seat, x, who, t0: Date.now(), msg: { t: 'dados', from: x.from, to: x.to, p: seat, def, a0: g.t[x.from].n, d0: g.t[x.to].n, na: Math.min(x.n ?? 3, g.t[x.from].n - 1), nd: Math.min(3, g.t[x.to].n) } };
    this.all({ ...this.rola.msg, who: [...who] });
    this.timers.rola = setTimeout(() => this.soltaDados(), DADOS_MS * (this.opts.fast ? .5 : 1));
  }
  jogou(seat) { const r = this.rola; if (!r?.who.delete(seat)) return; this.all({ t: 'rolou', p: seat, who: [...r.who] }); if (!r.who.size) { clearTimeout(this.timers.rola); this.timers.rola = setTimeout(() => this.soltaDados(), Math.min(500, DADOS_MS)); } }
  soltaDados() { const r = this.rola; clearTimeout(this.timers.rola); this.rola = null; if (!r || !this.game || this.game.phase === 'over') return; if (this.deadline) this.deadline += Date.now() - r.t0; this.safely(() => { this.game.act(r.seat, r.x); this.push(); }); }
  left() { return this.deadline ? Math.max(0, this.deadline - Date.now()) : null; }
  pushView() { for (const x of this.m) this.send(x, { t: 'game', ev: [], s: this.game.view(x.seat ?? -1), dl: this.left() }); }
  push(start) {
    const g = this.game, ev = g.flush(), now = Date.now();
    let anim = 0;
    for (const e of ev) { if (e.k === 'battle') anim += battleMs(e.rounds.length, this.opts.fast); if (e.k === 'march') anim += marchMs(e); if (e.k === 'out' || (e.k === 'conquer' && (e.malvinas || e.cont))) anim += NOTICE.big; if (e.k === 'turn') { this.mem = {}; this.deadline = this.opts.timer ? now + this.opts.timer * 1000 + NOTICE.turn + (start ? NOTICE.mission : 0) : null; anim += NOTICE.turn; } }
    this.hold = Math.max(this.hold || 0, now) + anim;
    if (ev.some((e) => e.k === 'volta')) { this.mem = {}; this.hold = now + 1200; this.deadline = this.opts.timer ? now + Math.max(15000, this.sobra || 0) : null; }
    if (this.deadline && !ev.some((e) => e.k === 'turn')) this.deadline += anim; // a animação não gasta o tempo de ninguém
    if (g.phase === 'over') { this.deadline = null; this.finish(); }
    for (const x of this.m) this.send(x, { t: 'game', start: !!start, ev, s: g.view(x.seat ?? -1), dl: this.left() });
    this.arm();
  }
  arm() {
    clearTimeout(this.timers.bot); clearTimeout(this.timers.turn);
    const g = this.game; if (!g || g.phase === 'over' || this.rola) return;
    if (!this.m.some((x) => x.ws)) return; // sala vazia: pausa
    const now = Date.now(), wait = Math.max(0, (this.hold || 0) - now);
    if (g.p[g.turn].bot) {
      const quick = this.opts.fast || !g.p.some((p) => p.alive && !p.bot);
      const d = BOT_MS || Math.max(g.undo ? 6000 : 0, wait + (g.phase === 'reinforce' ? 1300 : 1700) * (quick ? .5 : 1)); // dá tempo de a pessoa anterior voltar à vez dela
      this.timers.bot = setTimeout(() => this.safely(() => this.joga(g.turn, botAction(g, this.mem))), d);
    } else if (this.deadline) this.timers.turn = setTimeout(() => this.safely(() => { g.forceEnd(); this.push(); }), Math.max(50, this.deadline - now));
  }
  safely(f) { try { f(); } catch (e) { console.error(`[${this.code}]`, e); try { this.game.flush(); this.game.forceEnd(); this.push(); } catch (e2) { console.error('sem recuperação', e2); } } }
  finish() {
    if (this.recorded) return; this.recorded = true;
    const g = this.game;
    for (const x of this.players()) if (!x.bot && !x.left && x.seat >= 0) { stats.record(x.token, x.name, g.winner === x.seat, g.p[x.seat].st); this.send(x, { t: 'stats', me: stats.get(x.token), top: stats.top() }); }
    this.sync();
  }
  again() {
    this.game = null; this.deadline = null; this.rola = null; clearTimeout(this.timers.rola); clearTimeout(this.timers.bot); clearTimeout(this.timers.turn);
    this.m = this.m.filter((x) => !x.left && (x.bot || x.ws));
    for (const x of this.m) { x.seat = -1; if (x.watch && this.players().length < MAX_PLAYERS) { x.watch = false; x.color = this.freeColor(); } }
    this.sync();
  }
}
setInterval(() => { for (const r of rooms.values()) if (r.empty && Date.now() - r.empty > 30 * 60e3) { Object.values(r.timers).forEach(clearTimeout); rooms.delete(r.code); } }, 60e3).unref();

// ---------- mensagens ----------
const need = (ws) => ws.room || fail('Entre em uma sala primeiro.');
const lobby = (ws, host = true) => { const r = need(ws); if (r.game) fail('A partida já começou.'); if (host && r.host() !== ws.member) fail('Só quem criou a sala pode fazer isso.'); return r; };
const ident = (ws, d) => { const name = clean(d.name, 16); if (!name) fail('Escreva o seu nome.'); return { token: ws.token, name, color: d.color }; };
const H = {
  hello(ws, d) { if (typeof d.token !== 'string' || !/^[\w-]{16,64}$/.test(d.token)) fail('Identificação inválida.'); if (ws.room) return; ws.token = d.token; ws.send(JSON.stringify({ t: 'stats', me: stats.get(d.token), top: stats.top() })); ws.send(JSON.stringify({ t: 'tradutor', ok: tradutor.usavel })); },
  create(ws, d) { const id = ident(ws, d); if (ws.room) ws.room.leave(ws); if (rooms.size > 500) fail('Servidor cheio, tente mais tarde.'); new Room().join(ws, id); },
  join(ws, d) { const id = ident(ws, d), r = rooms.get(clean(d.code, 8).toUpperCase()); if (!r) fail('Não existe sala com esse código.'); if (ws.room && ws.room !== r) ws.room.leave(ws); r.join(ws, id); },
  leave(ws) { ws.room?.leave(ws); },
  color(ws, d) { const r = lobby(ws, false), x = ws.member; if (!Object.hasOwn(COLORS, d.color) || x.watch) return; if (r.players().some((y) => y !== x && y.color === d.color)) fail('Essa cor já foi escolhida.'); x.color = d.color; r.sync(); },
  opts(ws, d) { const r = lobby(ws); if (typeof d.fast === 'boolean') r.opts.fast = d.fast; if ([0, 60, 120, 180, 300, 600].includes(d.timer)) r.opts.timer = d.timer; if (typeof d.map === 'string' && Object.hasOwn(MAPAS, d.map)) r.opts.map = d.map; r.sync(); },
  bot(ws) { const r = lobby(ws); if (r.players().length >= MAX_PLAYERS) fail('A sala está cheia.'); const name = BOTS.find((b) => !r.m.some((x) => x.name === b)); r.m.push({ id: r.nextId++, token: 'bot', name, color: r.freeColor(), bot: true }); r.sync(); },
  kick(ws, d) { const r = lobby(ws), x = r.m.find((y) => y.id === d.id); if (!x || x === ws.member) return; if (x.ws) { x.ws.send(JSON.stringify({ t: 'bye', m: 'Você foi removido da sala.' })); r.leave(x.ws); } else { r.m = r.m.filter((y) => y !== x); r.sync(); } },
  start(ws) { lobby(ws).start(); },
  act(ws, d) { const r = need(ws), g = r.game; if (!g || !(ws.member.seat >= 0)) fail('Você está só assistindo.'); if (typeof d.x !== 'object' || !d.x) fail('Ação inválida.'); r.joga(ws.member.seat, d.x); },
  rola(ws) { if (ws.room?.rola && ws.member.seat >= 0) ws.room.jogou(ws.member.seat); },
  ready(ws) { // leu a missão; quando todos leram, a partida anda
    const r = need(ws), g = r.game; if (!g || ws.member.ready || g.round > 1) return; ws.member.ready = true;
    if (r.players().every((x) => x.bot || !x.ws || x.ready)) { const w = Math.max(0, r.hold - Date.now() - NOTICE.turn); r.hold -= w; if (r.deadline) r.deadline -= w; r.arm(); r.all({ t: 'go', dl: r.left() }); }
  },
  again(ws) { const r = need(ws); if (r.game?.phase !== 'over') fail('A partida ainda não terminou.'); r.again(); },
  chat(ws, d) { const r = need(ws), text = clean(d.text, 200); if (!text) return; const n = ++nChat; r.all({ t: 'chat', n, id: ws.member.id, name: ws.member.name, color: ws.member.color, text }); if (/\p{L}{2}/u.test(text)) r.traduz(ws, text, { chat: n }); },
  lang(ws, d) { if (LINGUAS.has(d.id)) ws.lang = d.id; ws.quer = !!d.quer; if (ws.room?.alvos(ws).length || (ws.quer && ws.room?.m.some((x) => x.ws && x.ws.lang && x.ws.lang !== ws.lang))) tradutor.liga(); },
  mic(ws, d) { const r = need(ws); ws.member.mic = !!d.on; if (!d.on) ws.fala?.fecha(); r.sync(); if (d.on && r.alvos(ws).length) tradutor.liga(); },
};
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

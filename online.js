// Abre o jogo na internet: liga o servidor (se preciso) e cria um link https pela Cloudflare.
import { spawn } from 'node:child_process';
import dns from 'node:dns';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = +process.env.PORT || 3777, LOCAL = `http://127.0.0.1:${PORT}`;
const DATA = process.env.DATA_DIR || path.join(ROOT, 'data'), LINK = path.join(DATA, 'link.txt');
const EXE = path.join(ROOT, 'tools', 'cloudflared', process.platform === 'win32' ? 'cloudflared.exe' : 'cloudflared');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const alive = () => fetch(LOCAL + '/health', { signal: AbortSignal.timeout(2000) }).then((r) => r.ok, () => false);
const kids = [];
let closing = false;
const stop = (m) => { if (closing) return; closing = true; if (m) console.error('\n  ' + m); fs.rmSync(LINK, { force: true }); for (const k of kids) k.kill(); process.exit(m ? 1 : 0); };
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => stop());

fs.mkdirSync(DATA, { recursive: true }); fs.rmSync(LINK, { force: true });
if (!fs.existsSync(EXE)) stop('Falta o arquivo tools/cloudflared/cloudflared.exe (veja o README).');
console.log('\n  Abrindo o War Online na internet. Espere alguns segundos...');
if (!await alive()) {
  // se o jogo reiniciar (atualização ou erro), volta sozinho e o link continua o mesmo
  let quedas = [];
  const liga = () => {
    const s = spawn(process.execPath, [path.join(ROOT, 'server.js')], { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, LINK_VIVO: '1' } });
    kids[0] = s; s.on('exit', () => { if (closing) return; quedas = [...quedas.filter((t) => Date.now() - t < 60000), Date.now()]; if (quedas.length > 3) return stop('O servidor do jogo parou.'); setTimeout(() => closing || liga(), 500); });
  };
  liga();
  for (let i = 0; i < 40 && !await alive(); i++) await wait(250);
  if (!await alive()) stop('O servidor do jogo não abriu.');
}

// --config vazio: ignora qualquer configuração da Cloudflare que exista neste computador
const cf = spawn(EXE, ['tunnel', '--config', process.platform === 'win32' ? 'NUL' : '/dev/null', '--no-autoupdate', '--url', LOCAL], { stdio: ['ignore', 'pipe', 'pipe'] });
kids.push(cf);
let log = '', url, ready = false;
const read = (b) => { log = (log + b).slice(-20000); url ||= log.match(/https:\/\/[a-z0-9]+(?:-[a-z0-9]+)+\.trycloudflare\.com/)?.[0]; ready ||= log.includes('Registered tunnel connection'); };
cf.stdout.on('data', read); cf.stderr.on('data', read);
cf.on('error', (e) => stop('Não consegui abrir o cloudflared: ' + e.message));
cf.on('exit', () => stop('O link foi encerrado. Abra de novo para criar outro.\n' + log.split('\n').slice(-6).join('\n')));
for (let i = 0; i < 180 && !(url && ready); i++) await wait(250);
if (!url || !ready) stop('A Cloudflare não respondeu. Últimas mensagens:\n' + log.split('\n').slice(-8).join('\n'));

// Só mostra o link quando ele já existe no DNS; abrir antes faria o navegador guardar o erro.
const pub = new dns.promises.Resolver({ timeout: 3000, tries: 1 }); pub.setServers(['1.1.1.1', '8.8.8.8']);
for (let i = 0; i < 120; i++) { if (await pub.resolve4(new URL(url).hostname).then((a) => a.length, () => 0)) break; await wait(1000); }
await wait(2000);
fs.writeFileSync(LINK, url);
console.log(`\n  PRONTO! Mande este link para os seus amigos:\n\n      ${url}\n\n  Você joga em:  http://localhost:${PORT}\n  Deixe esta janela aberta. Para tirar o jogo da internet, feche-a.\n`);
if (process.platform === 'win32' && !process.env.NO_OPEN) spawn('cmd', ['/c', 'start', '', `http://localhost:${PORT}`], { stdio: 'ignore' });

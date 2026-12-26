// Sobe o servidor de verdade e joga por WebSocket.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import WebSocket from 'ws';
const PORT = +process.env.PORTA_TESTE || 3791, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'war-'));
let srv;
test.before(async () => { srv = spawn(process.execPath, ['server.js'], { env: { ...process.env, PORT, DATA_DIR: dir, BOT_MS: '1', GRACE_MS: '300', SEM_VOZ: '1', DADOS_MS: '5' }, stdio: 'inherit' }); for (let i = 0; i < 50; i++) { try { await fetch(`http://localhost:${PORT}/health`); return; } catch { await new Promise((r) => setTimeout(r, 100)); } } });
test.after(() => { srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); });
const client = (tok) => new Promise((ok) => {
  const ws = new WebSocket(`ws://localhost:${PORT}/ws`), c = { ws, log: [], wait: (f, ms = 20000) => new Promise((r, j) => { const hit = c.log.find(f); if (hit) return r(hit); const to = setTimeout(() => j(new Error('esperou demais: ' + f)), ms); c.w.push((m) => { if (f(m)) { clearTimeout(to); r(m); return true; } }); }), w: [], tx: (d) => ws.send(JSON.stringify(d)) };
  ws.on('message', (b, bin) => { const m = bin ? { t: 'voz', b } : JSON.parse(b); c.log.push(m); c.w = c.w.filter((f) => !f(m)); });
  ws.on('open', () => { c.tx({ t: 'hello', token: tok.padEnd(20, 'x') }); ok(c); });
});
test('arquivos: serve o jogo e não deixa sair da pasta', async () => {
  assert.equal((await fetch(`http://localhost:${PORT}/assets/map.json`)).status, 200);
  assert.equal((await fetch(`http://localhost:${PORT}/vendor/three/..%2f..%2fserver.js`)).status, 404);
  assert.equal((await fetch(`http://localhost:${PORT}/..%2fdata%2fstats.json`)).status, 404);
});
test('sala com código, cores, voz, partida inteira e placar', async () => {
  const a = await client('ana'), b = await client('beto');
  a.tx({ t: 'create', name: 'Ana', color: 'azul' });
  const { code } = await a.wait((m) => m.t === 'joined'); assert.match(code, /^[A-Z2-9]{5}$/);
  b.tx({ t: 'join', code: code.toLowerCase(), name: 'Beto', color: 'azul' });
  const r = await b.wait((m) => m.t === 'room' && m.m.length === 2); assert.notEqual(r.m[1].color, 'azul');
  b.tx({ t: 'start' }); await b.wait((m) => m.t === 'err');
  a.tx({ t: 'mic', on: true }); a.ws.send(Buffer.alloc(320, 7));
  const v = await b.wait((m) => m.t === 'voz'); assert.equal(v.b.length, 322); assert.equal(a.log.filter((m) => m.t === 'voz').length, 0);
  a.tx({ t: 'bot' }); a.tx({ t: 'opts', timer: 0, open: false }); a.tx({ t: 'start' });
  const g = await b.wait((m) => m.t === 'game'); assert.equal(g.s.p.length, 3); assert.equal(g.s.p.filter((p) => p.obj).length, 1);
  // os dois saem do controle: Beto cai, Ana sai e volta como público; robôs terminam a partida
  b.ws.close();
  const c = await client('carla'); c.tx({ t: 'join', code, name: 'Carla', color: 'rosa' }); await c.wait((m) => m.t === 'joined');
  a.tx({ t: 'leave' });
  await c.wait((m) => m.t === 'game' && m.s.phase === 'over', 180000);
  c.tx({ t: 'again' }); await c.wait((m) => m.t === 'room' && !m.playing);
  await new Promise((r) => setTimeout(r, 100));
  const st = Object.values(JSON.parse(fs.readFileSync(path.join(dir, 'stats.json'), 'utf8'))); assert.deepEqual(st.map((x) => x.name).sort(), ['Ana', 'Beto']); assert.ok(st.every((x) => x.games === 1)); assert.equal(st.find((x) => x.name === 'Ana').wins, 0); // sair no meio conta como derrota
  a.ws.close(); c.ws.close();
});
test('quem cai consegue voltar para a partida', async () => {
  const a = await client('dani'); a.tx({ t: 'create', name: 'Dani', color: 'verde' }); const { code } = await a.wait((m) => m.t === 'joined'); a.tx({ t: 'bot' }); a.tx({ t: 'start' }); await a.wait((m) => m.t === 'game'); a.ws.close();
  const b = await client('dani'); b.tx({ t: 'join', code, name: 'Dani' }); const j = await b.wait((m) => m.t === 'joined'); assert.equal(j.seat, 0);
  const g = await b.wait((m) => m.t === 'game'); assert.equal(g.s.me, 0); assert.equal(g.s.p[0].bot, false); b.ws.close();
});

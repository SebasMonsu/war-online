// Conferência com voz de verdade (não roda no "npm test"): node test/voz-ao-vivo.mjs porta es1.wav en1.wav
import fs from 'node:fs'; import WebSocket from 'ws';
const [, , PORT, es, en] = process.argv, z = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now();
const mu = (s) => { const g = s < 0 ? 0x80 : 0; s = Math.min(32635, Math.abs(s)) + 132; let e = 7; for (let m = 0x4000; !(s & m) && e > 0; m >>= 1) e--; return ~(g | (e << 4) | ((s >> (e + 3)) & 15)) & 255; };
const wav = (f) => { const b = fs.readFileSync(f), i = b.indexOf('data') + 8, n = (b.length - i) >> 1, o = Buffer.alloc(n); for (let k = 0; k < n; k++) o[k] = mu(b.readInt16LE(i + k * 2)); return o; };
const gente = (nome, id, quer = true) => new Promise((ok) => { const ws = new WebSocket(`ws://localhost:${PORT}/ws`), c = { ws, nome, log: [], tx: (d) => ws.send(JSON.stringify(d)) }; ws.on('message', (b, bin) => { if (bin) return; const m = JSON.parse(b); c.log.push(m); if (m.t === 'trad') console.log(`${((Date.now() - (c.fim || t0)) / 1000).toFixed(1)}s | ${nome} (${id}) ${m.fim === false ? 'vai lendo' : 'recebe'} de ${m.name}${m.chat ? ' [escrito]' : ' [voz]'}: ${m.text}   <- ${m.orig}`); if (m.t === 'err') console.log('ERRO', nome, m); }); ws.on('open', () => { c.tx({ t: 'hello', token: ('t' + nome).padEnd(20, 'x') }); c.tx({ t: 'lang', id, quer }); ok(c); }); });
const a = await gente('Ana', 'es'), b = await gente('Beto', 'pt'), c = await gente('Chloe', 'fr'), d = await gente('Duda', 'en', false), todos = [a, b, c, d];
a.tx({ t: 'create', name: 'Ana', color: 'azul' }); await z(300); const code = a.log.find((m) => m.t === 'joined').code; for (const x of [b, c, d]) { x.tx({ t: 'join', code, name: x.nome, color: 'verde' }); await z(100); }
console.log('tradutor disponível:', a.log.find((m) => m.t === 'tradutor')?.ok);
const fala = async (x, f) => { x.tx({ t: 'mic', on: true }); const w = wav(f); for (let i = 0; i < w.length; i += 640) { x.ws.send(w.subarray(i, i + 640)); await z(40); } for (const y of todos) y.fim = Date.now(); for (let i = 0; i < 12; i++) { x.ws.send(Buffer.alloc(640, 255)); await z(40); } };
await z(9000); await fala(a, es); await z(9000); await fala(d, en); await z(9000);
for (const y of todos) y.fim = Date.now(); c.tx({ t: 'chat', text: 'Bonjour ! Je veux faire la paix avec toi.' }); await z(7000);
console.log('Duda (tradução desligada) recebeu:', d.log.filter((m) => m.t === 'trad').length); process.exit(0);

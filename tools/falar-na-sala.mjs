// Entra numa sala aberta e fala espanhol, para conferir a legenda: node tools/falar-na-sala.mjs porta fala.wav CÓDIGO
import fs from 'node:fs'; import WebSocket from 'ws';
const [, , PORT, es, code] = process.argv, z = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now();
const mu = (s) => { const g = s < 0 ? 0x80 : 0; s = Math.min(32635, Math.abs(s)) + 132; let e = 7; for (let m = 0x4000; !(s & m) && e > 0; m >>= 1) e--; return ~(g | (e << 4) | ((s >> (e + 3)) & 15)) & 255; };
const wav = (f) => { const b = fs.readFileSync(f), i = b.indexOf('data') + 8, n = (b.length - i) >> 1, o = Buffer.alloc(n); for (let k = 0; k < n; k++) o[k] = mu(b.readInt16LE(i + k * 2)); return o; };
const gente = (nome, id, quer = true) => new Promise((ok) => { const ws = new WebSocket(`ws://localhost:${PORT}/ws`), c = { ws, nome, log: [], tx: (d) => ws.send(JSON.stringify(d)) }; ws.on('message', (b, bin) => { if (bin) return; const m = JSON.parse(b); c.log.push(m); if (m.t === 'trad') console.log(`${((Date.now() - (c.fim || t0)) / 1000).toFixed(1)}s | ${nome} (${id}) recebe de ${m.name}${m.chat ? ' [escrito]' : ' [voz]'}: ${m.text}   <- ${m.orig}`); if (m.t === 'err') console.log('ERRO', nome, m); }); ws.on('open', () => { c.tx({ t: 'hello', token: ('t' + nome).padEnd(20, 'x') }); c.tx({ t: 'lang', id, quer }); ok(c); }); });
const a = await gente('Ana', 'es'); a.tx({ t: 'join', code, name: 'Ana', color: 'azul' }); await z(8000);
a.tx({ t: 'mic', on: true }); const w = wav(es); for (let i = 0; i < w.length; i += 640) { a.ws.send(w.subarray(i, i + 640)); await z(40); }
await z(1500); a.tx({ t: 'chat', text: 'Hola, ¿jugamos otra partida?' }); await z(9000); process.exit(0);

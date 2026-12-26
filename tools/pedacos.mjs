// Divide os áudios como na sala e compara a sobra de silêncio dada ao Whisper. Uso: node tools/pedacos.mjs pasta
import fs from 'node:fs'; import { Fala } from '../game/voz.js'; import { carrega } from '../game/voz-modelo.js';
const mu = (s) => { const g = s < 0 ? 0x80 : 0; s = Math.min(32635, Math.abs(s)) + 132; let e = 7; for (let m = 0x4000; !(s & m) && e > 0; m >>= 1) e--; return ~(g | (e << 4) | ((s >> (e + 3)) & 15)) & 255; };
const dir = process.argv[2], v = await carrega('tools/modelos', 6, 'ouvir');
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.wav'))) { const b = fs.readFileSync(dir + '/' + f), i = b.indexOf('data') + 8, n = (b.length - i) >> 1, o = Buffer.alloc(n + 640 * 12, 255); for (let k = 0; k < n; k++) o[k] = mu(b.readInt16LE(i + k * 2)); const ps = [], F = new Fala((pcm) => ({ pcm, cancela() {} }), (t) => ps.push(t.pcm)); for (let k = 0; k + 640 <= o.length; k += 640) F.quadro(o.subarray(k, k + 640)); F.fecha();
  for (const p of ps) for (const g of [60, 100, 160, 240]) { const t = performance.now(), x = await v.ouvir(p, f.slice(0, 2), g); console.log(f, (p.length / 16000).toFixed(1) + 's', 'folga', g, Math.round(performance.now() - t) + 'ms', x); } }
process.exit(0);

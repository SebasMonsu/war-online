// Mede o tempo de entender e traduzir. Uso: node tools/medir-voz.js threads pasta-com-wavs [folgas]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { carrega } from '../game/voz-modelo.js';
let t = performance.now(); const lap = (n) => { console.log(Math.round(performance.now() - t), 'ms |', n); t = performance.now(); };
const [, , th, dir, fol = '100'] = process.argv, v = await carrega(path.join(path.dirname(fileURLToPath(import.meta.url)), 'modelos'), +th); lap('carregou, ' + Math.round(process.memoryUsage().rss / 1e6) + ' MB');
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.wav'))) { const b = fs.readFileSync(path.join(dir, f)), i = b.indexOf('data') + 8, pcm = Float32Array.from({ length: (b.length - i) >> 1 }, (_, k) => b.readInt16LE(i + k * 2) / 32768), de = f.slice(0, 2); let x; for (const g of fol.split(',')) { t = performance.now(); x = await v.ouvir(pcm, de, +g); lap(f + ' folga ' + g + ': ' + x); } lap(JSON.stringify(await v.traduzir(x, de, de === 'es' ? 'pt' : 'es'))); }
process.exit(0);

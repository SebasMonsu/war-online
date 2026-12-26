// Mostra quais contas demoram mais no decodificador do tradutor. Uso: node tools/perfil-voz.js threads
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
import ort from 'onnxruntime-node';
const d = path.join(path.dirname(fileURLToPath(import.meta.url)), 'modelos', 'Xenova', 'm2m100_418M', 'onnx'), th = +process.argv[2] || 8, prof = process.argv[3] === 'p';
const s = await ort.InferenceSession.create(path.join(d, 'decoder_segue.onnx'), { intraOpNumThreads: th, logSeverityLevel: 3, ...(prof ? { enableProfiling: true, profileFilePrefix: path.join(os.tmpdir(), 'war-perfil') } : {}) });
const f = { input_ids: new ort.Tensor('int64', [5n], [1, 1]), encoder_attention_mask: new ort.Tensor('int64', Array(12).fill(1n), [1, 12]), encoder_hidden_states: new ort.Tensor('float32', new Float32Array(12 * 1024), [1, 12, 1024]) };
for (const n of s.inputNames) if (n.startsWith('past')) { const k = n.includes('.encoder.') ? 12 : 6; f[n] = new ort.Tensor('float32', new Float32Array(16 * k * 64), [1, 16, k, 64]); }
const so = { logits: null }, tempo = async (nome, run) => { const a = []; for (let i = 0; i < 12; i++) { const t = performance.now(); await run(); a.push(performance.now() - t); } console.log('th' + th, nome, 'mediana', Math.round(a.sort((x, y) => x - y)[6]), 'ms'); };
await tempo('tudo', () => s.run(f)); await tempo('so logits', () => s.run(f, ['logits']));
if (prof) {
  s.endProfiling(); const arq = fs.readdirSync(os.tmpdir()).filter((x) => x.startsWith('war-perfil')).sort().pop(), ev = JSON.parse(fs.readFileSync(path.join(os.tmpdir(), arq), 'utf8')), por = {}, nos = {};
  for (const e of ev) if (e.cat === 'Node' && e.name.endsWith('_kernel_time')) { por[e.args.op_name] = (por[e.args.op_name] || 0) + e.dur; nos[e.name] = (nos[e.name] || 0) + e.dur; }
  const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([k, v]) => k + ' ' + (v / 24000).toFixed(1)); console.log(top(por).join('\n')); console.log('---\n' + top(nos).join('\n'));
}
process.exit(0);

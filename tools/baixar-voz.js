// Baixa (uma vez só) os modelos que entendem e traduzem a fala. Depois disso tudo roda neste computador.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env, pipeline } from '@huggingface/transformers';

env.cacheDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'modelos');
const last = {};
const progress_callback = (p) => { if (p.status === 'progress' && p.total > 5e6) { const k = Math.floor(p.progress / 25); if (last[p.file] !== k) { last[p.file] = k; console.log(p.file, Math.round(p.progress) + '%', Math.round(p.total / 1e6) + ' MB'); } } };
await Promise.all([
  pipeline('automatic-speech-recognition', 'onnx-community/whisper-small', { dtype: 'q8', progress_callback }),
  pipeline('translation', 'Xenova/m2m100_418M', { dtype: 'q8', progress_callback }),
]);
const { prepara } = await import('./separar-modelo.js'); prepara(); // versões rápidas
console.log('PRONTO');
process.exit(0);

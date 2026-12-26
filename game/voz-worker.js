// Entende (Whisper) ou traduz (M2M100) neste computador, fora da linha do jogo para não travar a partida.
import { parentPort, workerData } from 'node:worker_threads';
import { carrega } from './voz-modelo.js';

const { papel } = workerData, v = await carrega(workerData.modelos, workerData.threads, papel);

// Frases que o Whisper inventa quando só há ruído.
const FALSAS = /amara\.org|subt[ií]tul|legendas? |sous-titr|untertitel|thanks? (you )?for watching|obrigad[oa] por assistir|gracias por ver|suscr[ií]b|inscreva-se|^\W*(you|thank you)\W*$/i;
const limpa = (s) => { s = s.replace(/\[[^\]]*\]|\([^)]*\)|♪/g, ' ').replace(/\s+/g, ' ').trim(); if (!/\p{L}{2}/u.test(s) || FALSAS.test(s)) return ''; const w = s.toLowerCase().split(' '); return w.length > 11 && new Set(w).size < w.length / 4 ? '' : s; };
const arruma = (s) => ((s.match(/[“”"«»]/g) || []).length % 2 ? s.replace(/[“”"«»]/g, '') : s).replace(/^\s*-\s*/, '').replace(/\s+/g, ' ').trim();

const cancelados = new Set(), memo = new Map();
async function ouvir({ n, pcm, de }) { return { texto: limpa(await v.ouvir(pcm, de, 60, () => cancelados.has(n))) }; }
/** Traduz frase por frase e avisa a cada poucas palavras, para a legenda ir aparecendo. */
async function traduzir({ n, texto, de, para }) {
  const tr = {}, frases = (texto.match(/[^.!?…。！？]+[.!?…。！？]*/g) || [texto]).map((f) => f.trim()).filter(Boolean);
  for (const [i, f] of frases.entries()) for (const p of para) {
    if (p === de) continue; const k = `${de}>${p}:${f}`, antes = tr[p] ? tr[p] + ' ' : ''; let x = memo.get(k);
    if (x === undefined) { x = arruma(await v.traduzir(f, de, p, (s) => parentPort.postMessage({ n, parte: { [p]: antes + arruma(s) } }))); memo.set(k, x); if (memo.size > 400) memo.delete(memo.keys().next().value); }
    tr[p] = antes + x; if (i === frases.length - 1) parentPort.postMessage({ n, parte: { [p]: tr[p] }, fim: true }); // cada idioma sai assim que fica pronto
  }
  return { tr };
}
let fila = Promise.resolve();
parentPort.on('message', (m) => {
  if (m.cancela) { cancelados.add(m.cancela); return; }
  fila = fila.then(async () => { let r; try { r = cancelados.has(m.n) ? { texto: '' } : await (papel === 'ouvir' ? ouvir : traduzir)(m); } catch (e) { r = { erro: String(e?.message || e) }; } cancelados.delete(m.n); parentPort.postMessage({ n: m.n, ...r }); });
});
// a primeira conta é sempre mais lenta: faz uma de aquecimento antes de alguém falar
try { if (papel === 'ouvir') await v.ouvir(Float32Array.from({ length: 24000 }, (_, i) => Math.sin(i / 9) * .1), 'pt'); else await v.traduzir('Olá, vamos jogar?', 'pt', 'es'); } catch (e) { console.error('[voz] aquecimento:', e.message); }
parentPort.postMessage({ pronto: true });

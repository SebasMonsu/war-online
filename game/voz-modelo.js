// Whisper (entende a fala) e M2M100 (traduz), rodando neste computador. Usa as redes separadas por tools/separar-modelo.js.
import fs from 'node:fs';
import path from 'node:path';
import ort from 'onnxruntime-node';
import { env, AutoProcessor, AutoTokenizer } from '@huggingface/transformers';

const palavras = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
/** O Whisper às vezes repete a frase curta; devolve o texto sem a repetição, ou nada se não houver. */
export function semEco(s) {
  const f = s.match(/[^.!?…]+[.!?…]*/g) || []; if (f.length < 2) return null;
  const a = palavras(f.at(-2)), b = palavras(f.at(-1)); return b.length >= 3 && b.length <= a.length && b.every((x, i) => x === a[i]) ? f.slice(0, -1).join('').trim() : null;
}
const i64 = (a) => new ort.Tensor('int64', BigInt64Array.from(a, BigInt), [1, a.length]);
/** `papel`: 'ouvir', 'traduzir' ou nada para os dois. */
export async function carrega(pasta, threads, papel) {
  env.cacheDir = pasta; env.allowRemoteModels = false;
  const o = { intraOpNumThreads: threads, interOpNumThreads: 1, logSeverityLevel: 3 };
  const redes = async (id) => { const d = path.join(pasta, id, 'onnx'), [enc, um, segue] = await Promise.all([id.includes('whisper') ? 'encoder_curto' : 'encoder_model_quantized', 'decoder_primeiro', 'decoder_segue'].map((f) => ort.InferenceSession.create(path.join(d, f + '.onnx'), o))); return { enc, um, segue, g: JSON.parse(fs.readFileSync(path.join(pasta, id, 'generation_config.json'), 'utf8')) }; };
  const W = 'onnx-community/whisper-small', M = 'Xenova/m2m100_418M';
  let w, m, proc, wt, mt;
  if (papel !== 'traduzir') [w, proc, wt] = await Promise.all([redes(W), AutoProcessor.from_pretrained(W), AutoTokenizer.from_pretrained(W)]);
  if (papel !== 'ouvir') [m, mt] = await Promise.all([redes(M), AutoTokenizer.from_pretrained(M)]);

  /** Escolhe sempre a palavra mais provável, uma por vez. `veta(logits, saida)` risca opções antes da escolha. */
  async function gera(r, comeco, extra, fim, max, veta, cada) {
    const melhor = (t, out) => { const V = t.dims[2], l = t.data.subarray(t.data.length - V); veta?.(l, out); let b = 0; for (let i = 1; i < V; i++) if (l[i] > l[b]) b = i; return b; };
    let res = await r.um.run({ input_ids: i64(comeco), ...extra }); const past = {}, out = [];
    const guarda = (x, tudo) => { for (const k in x) if (k.startsWith('present.') && (tudo || k.includes('.decoder.'))) past[k.replace('present', 'past_key_values')] = x[k]; };
    guarda(res, true); let t = melhor(res.logits, out);
    while (t !== fim && out.length < max) { out.push(t); if (cada?.(out)) break; res = await r.segue.run({ input_ids: i64([t]), ...extra, ...past }); guarda(res, false); t = melhor(res.logits, out); }
    return out;
  }
  const semRepetir = (l, out) => { const n = out.length; if (n < 4) return; for (let i = 0; i + 3 < n; i++) if (out[i] === out[n - 3] && out[i + 1] === out[n - 2] && out[i + 2] === out[n - 1]) l[out[i + 3]] = -Infinity; };

  return {
    async ouvir(pcm, de, folga = 100, parar) {
      const n = Math.min(3000, Math.max(400, Math.ceil(pcm.length / 160) + folga) & ~1); // 100 quadros por segundo; só prepara o pedaço que tem fala
      const { input_features: f } = await proc.feature_extractor(pcm, { max_length: n * 160 }); if (parar?.()) return '';
      const h = (await w.enc.run({ input_features: new ort.Tensor('float32', f.data, f.dims) })).last_hidden_state; if (parar?.()) return '';
      const g = w.g, lang = g.lang_to_id[`<|${de}|>`]; if (lang === undefined) throw new Error('idioma ' + de);
      let eco = null; const ids = await gera(w, [g.decoder_start_token_id, lang, g.task_to_id.transcribe, g.no_timestamps_token_id], { encoder_hidden_states: h }, g.eos_token_id, Math.min(160, 12 + Math.ceil(pcm.length / 16000 * 9)), (l, out) => { for (const x of g.suppress_tokens || []) l[x] = -Infinity; if (!out.length) for (const x of g.begin_suppress_tokens || []) l[x] = -Infinity; for (let i = g.no_timestamps_token_id; i < l.length; i++) l[i] = -Infinity; semRepetir(l, out); }, (o) => { if (parar?.()) return true; if (o.length < 8) return false; eco = semEco(wt.decode(o, { skip_special_tokens: true })); return eco !== null; });
      return parar?.() ? '' : eco ?? wt.decode(ids, { skip_special_tokens: true }).trim();
    },
    /** Traduz uma frase; `aos` recebe o que já saiu, a cada poucas palavras. */
    async traduzir(texto, de, para, aos) {
      const cod = (x) => { const i = mt.convert_tokens_to_ids([`__${x}__`])[0]; if (i === undefined) throw new Error('idioma ' + x); return Number(i); };
      const ids = [cod(de), ...mt.encode(texto, { add_special_tokens: false }).map(Number), 2], mask = i64(ids.map(() => 1)), h = (await m.enc.run({ input_ids: i64(ids), attention_mask: mask })).last_hidden_state, txt = (o) => mt.decode(o, { skip_special_tokens: true }).trim();
      return txt(await gera(m, [2, cod(para)], { encoder_attention_mask: mask, encoder_hidden_states: h }, 2, ids.length * 2 + 12, semRepetir, aos && ((o) => { if (o.length % 4 === 0) aos(txt(o)); })));
    },
  };
}

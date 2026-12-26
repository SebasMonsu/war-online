// Tradução da voz: junta os pedaços de fala de cada pessoa e pede a tradução ao processo separado. Nada é gravado.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Worker } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url))), MOD = path.join(ROOT, 'tools', 'modelos');
export const LINGUAS = new Set(['pt', 'es', 'en', 'fr', 'de', 'it', 'ar', 'ja', 'zh', 'ko', 'ru', 'nl', 'pl', 'tr', 'uk', 'hi', 'sv', 'el', 'ro', 'cs', 'he', 'id', 'vi', 'ca', 'gl', 'da', 'fi', 'hu', 'no', 'bg', 'hr', 'sr', 'sk', 'af', 'sq', 'hy', 'az']);
const DEC = Float32Array.from({ length: 256 }, (_, i) => { const u = ~i & 255, e = (u >> 4) & 7, s = (((u & 15) << 3) + 132 << e) - 132; return (u & 0x80 ? -s : s) / 32768; });
const MAX = 16000 * 14, FILA = 6, ALTO = .009; // mesmo limite de volume do microfone
const TENTA = 6, FECHA = 11, LONGA = 16000 * 4; // em quadros de 40 ms sem voz: começa a entender aos 240 ms e fecha a frase aos 440 ms

export class Tradutor {
  constructor() { this.n = 0; this.p = new Map(); this.w = {}; this.usavel = !process.env.SEM_VOZ && ['onnx-community/whisper-small/onnx/encoder_curto.onnx', 'Xenova/m2m100_418M/onnx/decoder_segue.onnx'].every((f) => fs.existsSync(path.join(MOD, f))); }
  /** Dois processos: um entende a voz, outro traduz. Assim o texto da conversa não espera a voz. */
  liga() { if (this.usavel) for (const papel of ['ouvir', 'traduzir']) this.abre(papel); }
  abre(papel) {
    if (this.w[papel]) return; const nucleos = Math.floor(os.availableParallelism() / 2);
    const w = this.w[papel] = new Worker(new URL('./voz-worker.js', import.meta.url), { workerData: { papel, modelos: MOD, threads: Math.max(2, Math.min(6, nucleos - 1)) } });
    w.on('message', (m) => { if (m.pronto) { w.pronto = true; return; } const q = this.p.get(m.n); if (m.parte) { q?.aos?.(m.parte, !!m.fim); return; } this.p.delete(m.n); if (m.erro) console.error('[voz]', m.erro); q?.ok(m.erro ? null : m); });
    w.on('error', (e) => { console.error('[voz] desligada:', e.message); this.usavel = false; });
    w.on('exit', () => { delete this.w[papel]; for (const [n, q] of this.p) if (q.papel === papel) { this.p.delete(n); q.ok(null); } });
    w.unref();
  }
  pede(papel, m, aos) {
    this.liga(); const w = this.w[papel], n = ++this.n; if (!w || [...this.p.values()].filter((q) => q.papel === papel).length >= FILA) return { n, p: Promise.resolve(null) };
    return { n, p: new Promise((ok) => { this.p.set(n, { ok, aos, papel }); w.postMessage({ n, ...m }); }) };
  }
  /** Entende um trecho de fala. `cancela()` desiste se a pessoa continuou falando. */
  ouve(pcm, de) { const { n, p } = this.pede('ouvir', { pcm, de }); return { texto: p.then((r) => r?.texto || ''), cancela: () => this.w.ouvir?.postMessage({ cancela: n }) }; }
  /** `aos(parte, fim)` recebe a tradução enquanto ela sai; `fim` marca a completa. */
  traduz(texto, de, para, aos) { return this.pede('traduzir', { texto, de, para }, aos).p.then((r) => r?.tr || null); }
}

/** Uma pessoa falando: recebe quadros de 40 ms (µ-law, 16 kHz). Numa pausa curta já começa a entender (`tenta`); se a pausa continua, entrega a frase (`pronta`). */
export class Fala {
  constructor(tenta, pronta) { this.tenta = tenta; this.pronta = pronta; this.zera(); }
  zera() { this.b = []; this.voz = 0; this.mudo = 0; this.t1 = null; }
  quadro(buf) {
    clearTimeout(this.t); let e = 0; for (let i = 0; i < buf.length; i++) e += DEC[buf[i]] ** 2; this.b.push(Buffer.from(buf));
    if (Math.sqrt(e / buf.length) > ALTO) { this.voz++; this.mudo = 0; if (this.t1) { this.t1.cancela(); this.t1 = null; } } else this.mudo++;
    if (!this.voz) { if (this.b.length > 4) this.b.shift(); return; }
    const n = this.b.length * 640;
    if (this.mudo >= FECHA || n >= MAX || (this.mudo >= TENTA && n > LONGA)) return this.fecha();
    if (this.mudo === TENTA) { const pcm = this.pcm(); if (pcm) this.t1 = this.tenta(pcm); }
    this.t = setTimeout(() => this.fecha(), 300);
  }
  pcm() {
    if (this.voz < 5) return null; // barulho curto
    const all = Buffer.concat(this.b), pcm = new Float32Array(all.length); let pico = 0; for (let i = 0; i < all.length; i++) pico = Math.max(pico, Math.abs(pcm[i] = DEC[all[i]]));
    const g = Math.min(6, .8 / pico); for (let i = 0; i < pcm.length; i++) pcm[i] *= g; return pcm;
  }
  fecha() { clearTimeout(this.t); let t = this.t1; if (!t) { const pcm = this.pcm(); t = pcm && this.tenta(pcm); } this.zera(); if (t) this.pronta(t); }
  para() { clearTimeout(this.t); this.t1?.cancela(); this.zera(); }
}

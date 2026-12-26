// Conversa por voz da sala. O áudio passa pelo servidor do jogo, então funciona em qualquer rede.
import { unlock } from './audio.js';
export class Voice {
  constructor(send, onSpeak) { this.tx = send; this.onSpeak = onSpeak; this.pl = new Map(); this.mute = new Set(); this.on = false; }
  async ctx() { const c = unlock(); this.mod ??= c.audioWorklet.addModule('/js/voice-worklet.js'); await this.mod; return c; }
  async start() {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('O navegador só libera o microfone em endereços https:// ou em localhost.');
    let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { throw new Error(e.name === 'NotFoundError' ? 'Nenhum microfone encontrado neste aparelho.' : 'O microfone está bloqueado. Libere-o no cadeado ao lado do endereço e tente de novo.'); }
    const c = await this.ctx(); this.s = s; this.src = c.createMediaStreamSource(s); this.cap = new AudioWorkletNode(c, 'cap', { numberOfOutputs: 0 }); this.cap.port.onmessage = ({ data }) => { this.tx(data); this.onSpeak('me'); }; this.src.connect(this.cap); this.on = true; this.pausado = false;
  }
  stop() { this.on = false; this.src?.disconnect(); this.cap?.port.close(); this.s?.getTracks().forEach((t) => t.stop()); this.s = this.src = this.cap = null; }
  async recv(buf) {
    const id = new DataView(buf).getUint16(0, true); if (this.mute.has(id)) return; this.onSpeak(id); const data = new Uint8Array(buf, 2).slice();
    if (!this.pl.has(id)) this.pl.set(id, this.ctx().then((c) => { const n = new AudioWorkletNode(c, 'play', { numberOfInputs: 0, outputChannelCount: [1] }), g = c.createGain(); g.gain.value = 1.5; n.connect(g).connect(c.destination); n.vol = g.gain; return n; }));
    (await this.pl.get(id)).port.postMessage(data, [data.buffer]);
  }
  /** Deixa a voz original ao fundo quando a tradução dela está sendo lida. */
  async volume(id, v) { const n = await this.pl.get(id); if (n) n.vol.value = v; }
  /** Pausa a captura enquanto o aparelho lê uma tradução, para o microfone não mandá-la de volta. */
  pausa(p) { if (this.cap && p !== this.pausado) { this.pausado = p; this.cap.port.postMessage(!p); } }
  async clear() { this.stop(); for (const p of this.pl.values()) (await p).disconnect(); this.pl.clear(); }
}

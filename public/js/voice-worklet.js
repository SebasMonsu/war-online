// Captura (16 kHz, µ-law, só quando há fala) e reprodução com pequena reserva contra falhas.
const enc = (x) => { let s = Math.max(-1, Math.min(1, x)) * 32635; const g = s < 0 ? 0x80 : 0; s = Math.abs(s) + 132; let e = 7; for (let m = 0x4000; !(s & m) && e > 0; m >>= 1) e--; return ~(g | (e << 4) | ((s >> (e + 3)) & 15)) & 255; };
const DEC = Float32Array.from({ length: 256 }, (_, i) => { const u = ~i & 255, e = (u >> 4) & 7, s = (((u & 15) << 3) + 132 << e) - 132; return (u & 0x80 ? -s : s) / 32768; });
class Cap extends AudioWorkletProcessor {
  constructor() { super(); this.on = true; this.r = sampleRate / 16000; this.ph = 0; this.sum = 0; this.c = 0; this.b = new Uint8Array(640); this.i = 0; this.e = 0; this.hang = 0; this.pre = null; this.port.onmessage = (m) => { this.on = m.data; }; }
  process([inp]) {
    const x = inp[0]; if (!x) return true;
    for (const v of x) { this.sum += v; this.c++; if (++this.ph >= this.r) { this.ph -= this.r; const s = this.sum / this.c; this.sum = this.c = 0; this.e += s * s; this.b[this.i++] = enc(s); if (this.i === 640) this.send(); } }
    return true;
  }
  send() { const rms = Math.sqrt(this.e / 640), f = this.b; this.b = new Uint8Array(640); this.i = 0; this.e = 0; if (rms > .009) this.hang = 12; else if (this.hang) this.hang--; if (!this.on) { this.pre = null; return; } if (this.hang) { if (this.pre) { this.port.postMessage(this.pre, [this.pre.buffer]); this.pre = null; } this.port.postMessage(f, [f.buffer]); } else this.pre = f; }
}
class Play extends AudioWorkletProcessor {
  constructor() { super(); this.q = new Float32Array(32768); this.w = 0; this.r = 0; this.st = 16000 / sampleRate; this.go = false; this.port.onmessage = ({ data }) => { if (this.w - this.r > 12800) { this.r = this.w - 2400; } for (let i = 0; i < data.length; i++) this.q[this.w++ & 32767] = DEC[data[i]]; }; }
  process(_, [o]) {
    const x = o[0], have = this.w - this.r; if (!this.go && have > 1900) this.go = true; if (!this.go) { if (have > 0 && ++this.idle > 60) this.go = true; return true; } this.idle = 0;
    for (let i = 0; i < x.length; i++) { if (this.w - this.r < 2) { this.go = false; this.r = this.w; break; } const k = Math.floor(this.r), f = this.r - k, a = this.q[k & 32767]; x[i] = a + (this.q[(k + 1) & 32767] - a) * f; this.r += this.st; }
    return true;
  }
}
registerProcessor('cap', Cap); registerProcessor('play', Play);

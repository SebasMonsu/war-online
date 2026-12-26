// Efeitos sonoros gerados na hora e narração em português.
import { tr } from './idioma.js';
let C, out, noise, on = true, talk = true, last = {};
export function unlock() { if (!C) { C = new AudioContext(); const c = C.createDynamicsCompressor(); out = C.createGain(); out.gain.value = .55; out.connect(c).connect(C.destination); noise = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (C.state === 'suspended') C.resume(); return C; }
export const setSound = (v) => { on = v; }; export const setTalk = (v) => { talk = v; if (!v) speechSynthesis?.cancel(); };
const ready = (k, gap) => { if (!on || !C || C.state !== 'running' || document.hidden) return false; const t = C.currentTime; if (last[k] && t - last[k] < gap) return false; last[k] = t; return true; };
const env = (g, t, a, d, v) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
function hiss(t, d, v, type, f0, f1, q = .7) { const s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); env(g, t, .004, d, v); s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + d + .1); }
function tone(t, d, v, type, f0, f1 = f0, a = .005) { const o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); env(g, t, a, d, v); o.connect(g).connect(out); o.start(t); o.stop(t + a + d + .1); }
export function boom(s = 1) { if (!ready('b', .05)) return; const t = C.currentTime; hiss(t, 1.3 * s, .95, 'lowpass', 1900, 55); hiss(t, .1, .55, 'highpass', 900, 2600); tone(t, .7 * s, .85, 'sine', 125, 26); }
/** Aço contra aço: parciais desafinados com ataque seco. */
export function clang() { if (!ready('s', .07)) return; const t = C.currentTime, p = .85 + Math.random() * .4; for (const [f, v, d] of [[2150, .13, .5], [3270, .1, .38], [4710, .07, .26], [6330, .05, .16]]) tone(t, d, v, 'sine', f * p, f * p * .985, .001); hiss(t, .035, .4, 'highpass', 3800, 6000); }
export function swish() { if (ready('w', .09)) hiss(C.currentTime, .15, .12, 'bandpass', 700, 2500, 1.4); }
export function slash() { if (!ready('x', .08)) return; const t = C.currentTime; hiss(t, .16, .4, 'bandpass', 3400, 700, .9); tone(t + .03, .16, .4, 'sine', 160, 60); clang(); }
export function dice() { if (!ready('d', .1)) return; const t = C.currentTime; for (let i = 0; i < 9; i++) hiss(t + i * .042 + Math.random() * .02, .025, .22, 'bandpass', 2600 + Math.random() * 2200, 1900, 5); }
export function march() { if (!ready('p', .3)) return; const t = C.currentTime; for (let i = 0; i < 6; i++) hiss(t + i * .13, .06, .22, 'lowpass', 520, 130); }
export function plop() { if (!ready('l', .04)) return; const t = C.currentTime + .28; tone(t, .09, .3, 'sine', 210, 90); hiss(t, .05, .2, 'lowpass', 1500, 400); }
/** Mar ao fundo, bem baixo: ondas que vão e voltam, e uma gaivota de vez em quando. */
let mares = null;
export function ambiente(v) {
  if (!C || !noise) return; if (!mares && v) { const s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(), o = C.createOscillator(), og = C.createGain(), m = C.createGain(); s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = 520; g.gain.value = .05; o.frequency.value = .11; og.gain.value = .03; o.connect(og).connect(g.gain); m.gain.value = 0; s.connect(f).connect(g).connect(m).connect(out); s.start(); o.start(); mares = m; }
  mares?.gain.setTargetAtTime(v ? 1 : 0, C.currentTime, .8);
}
export function gaivota() { if (!ready('g', 6)) return; const t = C.currentTime, p = .9 + Math.random() * .25; for (let i = 0; i < 3; i++) tone(t + i * .24, .17, .018, 'triangle', 1500 * p, 980 * p, .03); }
setInterval(() => { const v = on && !document.hidden && document.body.classList.contains('game'); ambiente(v); if (v && Math.random() < .12) gaivota(); }, 2000);
export function mar() { if (ready('m', 1)) hiss(C.currentTime, 1.6, .16, 'lowpass', 900, 260); }
export function click() { if (ready('c', .03)) hiss(C.currentTime, .02, .2, 'bandpass', 2300, 1500, 3); }
const horn = (t, f, d, v = .1) => { for (const k of [1, 1.004, 2]) tone(t, d, k === 2 ? v * .35 : v, 'sawtooth', f * k, f * k, .03); };
export function myTurn() { if (!ready('t', 1)) return; const t = C.currentTime; horn(t, 392, .18); horn(t + .2, 523, .18); horn(t + .4, 659, .55); }
export function conquer() { if (!ready('q', .4)) return; const t = C.currentTime + .15; horn(t, 330, .13, .08); horn(t + .14, 440, .4, .09); }
export function win() { if (!ready('v', 2)) return; const t = C.currentTime; [[392, 0], [392, .18], [392, .36], [523, .54], [659, .9], [587, 1.2], [659, 1.4], [784, 1.6]].forEach(([f, d], i) => horn(t + d, f, i > 6 ? 1.4 : .3, .1)); }
export function tick() { if (ready('k', .3)) tone(C.currentTime, .05, .12, 'square', 880); }
let voice, lang = 'pt-BR'; const pick = () => { const v = speechSynthesis.getVoices(), n = (x) => x.lang.replace('_', '-').toLowerCase(); voice = v.find((x) => n(x) === lang.toLowerCase()) || v.find((x) => n(x).startsWith(lang.slice(0, 2))); };
export function setLang(l) { lang = l; if ('speechSynthesis' in window) pick(); }
if ('speechSynthesis' in window) { pick(); speechSynthesis.onvoiceschanged = pick; }
export function say(text) { if (!talk || !on || !('speechSynthesis' in window) || document.hidden) return; if (!lendo) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(tr(text)); u.lang = lang; if (voice) u.voice = voice; u.rate = 1.08; u.volume = .9; speechSynthesis.speak(u); }
let lendo = 0, limite = 0;
/** Lê uma tradução na fila, sem cortar a anterior. */
export function ler(text) { if (!('speechSynthesis' in window) || lendo > 2) return; const u = new SpeechSynthesisUtterance(text); u.lang = lang; if (voice) u.voice = voice; u.rate = 1.12; lendo++; limite = Date.now() + 4000 + text.length * 110; u.onend = u.onerror = () => { lendo = Math.max(0, lendo - 1); }; speechSynthesis.speak(u); }
export const estaLendo = () => { if (lendo && Date.now() > limite) lendo = 0; return lendo > 0; };

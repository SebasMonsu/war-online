// Encenação dos combates: corrida até a fronteira, duelo de espadas, barcos a vela e baixas.
import * as THREE from 'three';
import { battleMs, PACE } from '/shared/map.js';
import { buildFigure, pose, HIT, METAL } from './figures.js';
import { TOP, SIZE } from './board.js';
import * as snd from './audio.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const mats = new Map(), SC = SIZE * 1.12, REACH = 1.55 * SC;
const tecido = (c) => { const k = new THREE.Color(c); return k.multiplyScalar(.45 + .3 * (k.r * .3 + k.g * .59 + k.b * .11)); }; // pano: mais escuro que a cor da interface
const mat = (c, own) => { const k = c + (own ? 'x' : ''); if (!mats.has(k)) { const m = new THREE.MeshStandardMaterial({ color: own ? tecido(c) : c, roughness: !own && METAL.has(c) ? .34 : .72, metalness: !own && METAL.has(c) ? .8 : 0, side: own ? THREE.DoubleSide : THREE.FrontSide }); if (own) { m.emissive.set(c); m.emissiveIntensity = .1 * (1 - .8 * (m.color.r * .3 + m.color.g * .59 + m.color.b * .11)); } mats.set(k, m); } return mats.get(k); };

class Actor {
  constructor(B, hex) { this.B = B; this.f = buildFigure((c) => (c === null ? mat(hex, true) : mat(c))); this.o = this.f.root; this.o.scale.setScalar(SC); B.s.add(this.o); this.st = 'idle'; this.t = Math.random() * 3; this.guard = 0; this.up = (dt) => this.update(dt); B.ups.add(this.up); }
  place(p) { this.o.position.copy(p); return this; }
  face(p) { this.o.rotation.y = Math.atan2(p.x - this.o.position.x, p.z - this.o.position.z); return this; }
  run(p, ms, then = 'idle') { this.st = 'run'; this.face(p); this.a = this.o.position.clone(); this.b = p.clone(); this.k = 0; this.d = ms / 1000; this.then = then; return this; }
  duel(foe) { this.foe = foe; if (this.st === 'run' || this.st === 'dead') return; if (this.st !== 'fight') { this.st = 'fight'; this.u = Math.random() * .4; } this.face(foe.o.position); }
  /** Golpe final: ataca já e chama `hit` quando a espada chega. */
  strike(foe, hit) { this.st = 'fight'; this.face(foe.o.position); this.u = .3; this.kill = hit; }
  die(from) { if (this.st === 'dead') return; this.st = 'dead'; this.t = 0; this.v = this.o.position.clone().sub(from).setY(0).normalize().multiplyScalar(1.5); this.face(from); }
  chest() { return this.o.position.clone().setY(this.o.position.y + 1.15 * SC); }
  update(dt) {
    this.t += dt; const o = this.o;
    if (this.st === 'run') { this.k += dt / this.d; o.position.lerpVectors(this.a, this.b, Math.min(1, this.k)); pose(this.f, 'run', this.t); if (Math.random() < dt * 12) this.B.fx.dust(o.position); if (this.k >= 1) { this.st = this.then; if (this.foe && !this.foe.gone && this.then === 'fight') { this.u = 0; this.face(this.foe.o.position); } } } else if (this.st === 'fight') {
      const b = this.u; this.u += dt / .92; this.guard = Math.max(0, this.guard - dt * 3.4);
      if (b < HIT && this.u >= HIT) {
        const k = this.kill; this.kill = null;
        if (k) k(); else if (this.foe && !this.foe.gone && this.foe.st === 'fight') { this.foe.guard = 1; this.B.fx.clash(this.chest().lerp(this.foe.chest(), .55)); snd.clang(); }
      } else if (b < .4 && this.u >= .4) snd.swish();
      if (this.u >= 1) this.u = Math.random() * .16; pose(this.f, 'fight', this.u, this.guard);
    } else if (this.st === 'cheer') pose(this.f, 'cheer', this.t); else if (this.st === 'dead') { // cai de costas e some
      const k = Math.min(1, this.t / .5); pose(this.f, 'fight', .2, 0); o.position.addScaledVector(this.v, dt * (1 - k)); o.rotation.set(0, o.rotation.y, 0); o.rotateX(-1.45 * k * k); o.position.y = TOP + .12 * k - Math.max(0, this.t - 1.3) * .9;
      if (k >= 1 && !this.down) { this.down = true; for (let i = 0; i < 5; i++) this.B.fx.dust(o.position, 1.4); } if (this.t > 2.1) this.remove();
    } else pose(this.f, 'idle');
  }
  remove() { if (this.gone) return; this.B.ups.delete(this.up); this.B.s.remove(this.o); this.gone = true; this.o.traverse((m) => m.geometry?.dispose()); }
}
/** Barco de madeira com vela na cor do jogador. */
function boat(B, hex) {
  const g = new THREE.Group(), add = (geo, c, own) => { const m = new THREE.Mesh(geo, mat(c, own)); m.castShadow = true; g.add(m); return m; }, bx = (w, h, d, x, y, z, c, own) => add(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c, own);
  const W = 0x7a4a24, D = 0x54301a; bx(1.7, .3, 4, 0, .1, 0, D); bx(.16, .6, 4, -.9, .42, 0, W); bx(.16, .6, 4, .9, .42, 0, W);
  for (const s of [-1, 1]) { const m = add(new THREE.CylinderGeometry(.95, .5, .75, 3).translate(0, 0, 0), W); m.position.set(0, .36, s * 2.15); m.rotation.y = s > 0 ? 0 : Math.PI; const q = bx(.16, 1.3, .16, 0, 1, s * 2.75, D); q.rotation.x = 0; }
  bx(.12, 3.6, .12, 0, 1.9, -.2, D); bx(2.7, .1, .1, 0, 3.45, -.15, D); const v = add(new THREE.CylinderGeometry(1.6, 1.6, 2.5, 10, 1, true, -.85, 1.7).translate(0, 0, -1.2), hex, true); v.material = v.material.clone(); v.material.side = THREE.DoubleSide; v.position.set(0, 2.15, .05); B.s.add(g); return g;
}

export async function playBattle(B, e, hexA, hexD, ui, fast, skip) {
  let na = e.a0, nd = e.d0; const tot = battleMs(e.rounds.length, fast), t0 = performance.now(), K = fast ? PACE.fast : 1, per = PACE.round(e.rounds.length) * K;
  if (skip) { for (const r of e.rounds) { na -= r.la; nd -= r.ld; } B.setCount(e.from, na); if (nd > 0) B.setCount(e.to, nd); return; }
  const A = B.at(e.from), D = B.at(e.to), wrap = B.isWrap(e.from, e.to), key = [e.from, e.to].sort().join('-'); let rt = B.route[key];
  if (rt && key.startsWith(e.to + '-')) rt = [rt[1], rt[0]];
  if (wrap) rt = e.from === 'alasca' ? [B.wrapA, B.wrapV] : [B.wrapV, B.wrapA];
  const sea = !!rt, v = (p, y = TOP) => new THREE.Vector3(p[0], y, p[1]), run = (PACE.run - 60) * K;
  const sail = sea && (wrap ? new THREE.Vector3(e.from === 'alasca' ? -1 : 1, 0, 0) : v(rt[1]).sub(v(rt[0])).setY(0).normalize());
  // a luta acontece logo depois da fronteira (ou da praia) do território atacado
  const start = sea ? (wrap ? A.clone() : v(rt[1])) : A, dir = sea ? (D.distanceTo(v(rt[1])) > .8 ? D.clone().sub(v(rt[1])).setY(0).normalize() : sail.clone()) : D.clone().sub(A).setY(0).normalize();
  const edge = sea ? v(rt[1]) : B.edge(e.to, start, D), L = edge.distanceTo(D), hold = edge.clone().addScaledVector(dir, Math.min(REACH * .75, Math.max(.3, L))), front = hold.clone().addScaledVector(dir, -REACH);
  const perp = new THREE.Vector3(-dir.z, 0, dir.x), spot = (c, i, w = 1.25 * SC) => c.clone().addScaledVector(perp, [0, -1, 1][i] * w);
  wrap || A.distanceTo(D) > 20 ? B.focus(front, hold) : B.focus(A, D); B.highlight({ [e.from]: [hexA, .5, 0], [e.to]: ['#ff5a30', .6, 1] });
  ui.start(e, na, nd); snd.march();
  let at = [], df = [], bt = null, wake = null; const live = (l) => l.filter((a) => a.st !== 'dead' && !a.gone && !a.hit);
  const away = () => { B.away = { [e.from]: live(at).length, [e.to]: live(df).length }; B.dirty = true; }; // quem luta sai da fila do território
  for (let i = 0; i < Math.min(3, nd); i++) df.push(new Actor(B, hexD).place(B.at(e.to)).run(spot(hold, i), run * .5, 'idle'));
  if (sea) {
    bt = boat(B, hexA); const s = v(rt[0], 0), g = v(rt[1], 0).addScaledVector(sail, -2.4), W = 80; bt.rotation.y = Math.atan2(sail.x, sail.z); let k = 0;
    const path = (u) => { if (!wrap) return s.clone().addScaledVector(sail, 1).lerp(g, u); const out = sail.x < 0 ? -W : W; return u < .5 ? s.clone().lerp(new THREE.Vector3(out, 0, s.z), u * 2) : new THREE.Vector3(-out, 0, g.z).lerp(g, u * 2 - 1); };
    const ride = () => { for (const a of at) if (a.boat) { a.o.position.copy(bt.position).addScaledVector(sail, a.oz); a.o.position.y += .25; a.o.rotation.y = bt.rotation.y; } };
    wake = (dt, T) => { k = Math.min(1, k + dt / (run * .78 / 1000)); bt.position.copy(path(1 - (1 - k) ** 2)); bt.position.y = .1 + Math.sin(T * 3.1) * .07; bt.rotation.z = Math.sin(T * 2.3) * .05; ride(); if (k < 1 && Math.random() < dt * 40) B.fx.smoke.add({ x: bt.position.x + rnd(-.8, .8), y: .2, z: bt.position.z + rnd(-.8, .8), vy: .4, life: .8, s0: .4, s1: 1.4, a: .5, c0: [.8, .9, .92] }); };
    for (let i = 0; i < Math.min(3, na - 1); i++) { const a = new Actor(B, hexA); a.boat = true; a.oz = [1.2, 0, -1.2][i]; at.push(a); } B.ups.add(wake); wake(0, 0); away();
    await sleep(run * .8); at.forEach((a, i) => { a.boat = false; a.o.position.y = TOP; a.run(spot(front, i), run * .2, 'idle'); }); await sleep(run * .2 + 60);
  } else { for (let i = 0; i < Math.min(3, na - 1); i++) at.push(new Actor(B, hexA).place(A).run(spot(front, i), run, 'idle')); away(); await sleep(run + 60); }
  const pair = () => { const a = live(at), d = live(df); if (!a.length || !d.length) return; a.forEach((x, i) => x.duel(d[i % d.length])); d.forEach((x, i) => x.duel(a[i % a.length])); };
  for (const r of e.rounds) {
    ui.round(r, per * .5); snd.dice(); pair(); const again = setInterval(pair, 200);
    await sleep(per * .58); clearInterval(again);
    const hit = (l, m, k) => { for (let i = 0; i < k; i++) { const x = live(l).at(-1), w = live(m); if (!x) return; x.hit = true; const by = w[i % (w.length || 1)] || m[i % m.length]; const go = () => { B.fx.clash(x.chest(), 1.6); snd.slash(); x.die(by.o.position); }; setTimeout(() => (by.st === 'dead' || by.gone ? go() : by.strike(x, go)), i * 190 * K); } };
    hit(df, at, r.ld); hit(at, df, r.la);
    na -= r.la; nd -= r.ld; await sleep(per * .2); at = at.filter((a) => !a.hit); df = df.filter((a) => !a.hit); away(); B.setCount(e.from, na); if (nd > 0) B.setCount(e.to, nd); ui.count(na, nd);
    while (df.length < Math.min(3, nd)) { const i = df.length; df.push(new Actor(B, hexD).place(spot(hold, i).addScaledVector(dir, 2.6)).run(spot(hold, i), per * .2, 'idle')); }
    while (at.length < Math.min(3, na - 1)) { const i = at.length; at.push(new Actor(B, hexA).place(spot(front, i).addScaledVector(dir, sea ? -.8 : -2.6)).run(spot(front, i), per * .2, 'idle')); }
    away(); at.forEach((a, i) => a.st !== 'run' && a.o.position.distanceTo(spot(front, i)) > .3 && a.run(spot(front, i), per * .18, 'idle')); df.forEach((a, i) => a.st !== 'run' && a.o.position.distanceTo(spot(hold, i)) > .3 && a.run(spot(hold, i), per * .18, 'idle'));
    await sleep(per * .22);
  }
  ui.result(e);
  if (e.won) { // o primeiro entra no território; os outros comemoram e esperam a ordem de ocupar
    B.setOwner(e.to, hexA, true); B.setCount(e.to, 1); B.setCount(e.from, na - 1); B.away = { [e.from]: Math.max(0, at.length - 1), [e.to]: 1 }; B.dirty = true; snd.conquer();
    at.forEach((a, i) => (i ? (a.st = 'cheer') : a.run(D, 650 * K, 'cheer')));
  } else { df.forEach((a) => { a.st = 'cheer'; }); at.forEach((a, i) => { if (!sea) a.run(spot(A, i, .8), 900 * K, 'idle'); }); }
  await sleep(Math.max(150, tot - (performance.now() - t0) - 60));
  for (const a of [...at, ...df]) a.remove();
  if (bt) { B.ups.delete(wake); B.s.remove(bt); }
  B.away = {}; B.dirty = true; ui.end(e); B.highlight({});
}
/** Barco mercante dos enfeites: igual ao de guerra, com vela clara. */
export const naveNeutra = (B) => boat(B, '#e6dcc3');
/** Viagem longa: a tropa anda até a praia, embarca, contorna a terra e desembarca. */
async function viagem(B, e, hex) {
  const A = B.at(e.from), D = B.at(e.to), r = B.vida?.mar?.entre(A, D), n = Math.min(3, e.n), l = []; B.setCount(e.from, B.n[e.from] - e.n); snd.march(); B.arrow(); B.focus(A, D); // mostra a viagem inteira
  const anda = async (de, ate, ms) => { l.forEach((a, i) => { const o = new THREE.Vector3((i - 1) * .9, 0, 0); a.place(de.clone().add(o)).run(ate.clone().add(o), ms); }); await sleep(ms); };
  for (let i = 0; i < n; i++) l.push(new Actor(B, hex));
  if (!r || r.len < 1) await anda(A, D, 3400); // não há mar no caminho: vai por terra
  else {
    const p0 = r.em(0), p1 = r.em(r.len), P = (p) => new THREE.Vector3(p.x, TOP, p.z); await anda(A, P(p0), 650);
    const bt = boat(B, hex); let k = 0; snd.mar?.(); const nav = (dt, T) => { k = Math.min(1, k + dt / 2.1); const p = r.em(r.len * (k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2)); bt.position.set(p.x, .1 + Math.sin(T * 3.1) * .07, p.z); bt.rotation.set(0, p.r, Math.sin(T * 2.3) * .05); l.forEach((a, i) => { a.st = 'idle'; a.o.position.set(p.x + Math.sin(p.r) * (1 - i) * 1.1, .35, p.z + Math.cos(p.r) * (1 - i) * 1.1); a.o.rotation.y = p.r; }); if (Math.random() < dt * 40) B.fx.smoke.add({ x: p.x + rnd(-.7, .7), y: .2, z: p.z + rnd(-.7, .7), vy: .3, life: .9, s0: .4, s1: 1.4, a: .45, c0: [.8, .9, .92] }); };
    B.ups.add(nav); nav(0, 0); await sleep(2130); B.ups.delete(nav); B.s.remove(bt); await anda(P(p1), D, 650);
  }
  l.forEach((a) => a.remove()); B.setCount(e.to, B.n[e.to] + e.n); B.back();
}
/** Tropas caminhando de um território a outro. */
export async function playMarch(B, e, hex, skip) {
  const put = () => { B.setCount(e.from, B.n[e.from] - e.n); B.setCount(e.to, B.n[e.to] + e.n); };
  if (skip || B.isWrap(e.from, e.to)) return put();
  if (e.longe) return viagem(B, e, hex);
  const A = B.at(e.from), D = B.at(e.to), l = []; B.setCount(e.from, B.n[e.from] - e.n); snd.march();
  for (let i = 0; i < Math.min(12, e.n); i++) { const o = new THREE.Vector3((i % 3 - 1) * 1.1, 0, (i / 3 | 0) * 1.1); l.push(new Actor(B, hex).place(A.clone().add(o)).run(D.clone().add(o), 1000)); }
  await sleep(1020); l.forEach((a) => a.remove()); B.setCount(e.to, B.n[e.to] + e.n);
}

// Vida no tabuleiro: árvores, nuvens com sombra, barcos, gaviotas e espuma nas praias. Só enfeite: nada aqui muda o jogo.
import * as THREE from 'three';
import { treno, RAMPA } from './egito.js';

const NX = 200, rnd = (a, b) => a + Math.random() * (b - a);
/** Números sempre iguais para o mesmo mapa, para as árvores não mudarem de lugar. */
const dado = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Onde há terra e onde há mar, com caminho de barco entre dois pontos. */
export class Mar {
  constructor(map, foto) {
    this.w = map.w; this.h = map.h; const W = 1024, H = Math.round(W * map.h / map.w), c = this.tela = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineWidth = 1;
    for (const id in map.terr) for (const p of map.terr[id].polys) { x.beginPath(); for (const r of p) { for (let i = 0; i < r.length; i += 2) x[i ? 'lineTo' : 'moveTo']((r[i] / map.w + .5) * W, (r[i + 1] / map.h + .5) * H); x.closePath(); } x.fill('evenodd'); x.stroke(); }
    if (foto) { // há terra fora dos territórios (o deserto em volta do Egito): só é mar o que é azul no desenho
      const t = document.createElement('canvas'); t.width = W; t.height = H; const y = t.getContext('2d', { willReadFrequently: true }); y.drawImage(foto, 0, 0, W, H); const a = y.getImageData(0, 0, W, H), m = x.getImageData(0, 0, W, H); for (let i = 0; i < a.data.length; i += 4) if (a.data[i + 2] < a.data[i] + 12) m.data[i] = m.data[i + 1] = m.data[i + 2] = 255; x.putImageData(m, 0, 0);
    }
    const d = x.getImageData(0, 0, W, H).data; this.ny = Math.round(NX * map.h / map.w); this.g = new Uint8Array(NX * this.ny);
    for (let j = 0; j < this.ny; j++) for (let i = 0; i < NX; i++) { let t = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const px = Math.floor((i + .5 + a * .5) / NX * W), py = Math.floor((j + .5 + b * .5) / this.ny * H); if (px >= 0 && py >= 0 && px < W && py < H && d[(py * W + px) * 4] > 90) t = 1; } this.g[j * NX + i] = t; }
    this.area(); // só vale o mar grande: lago não leva a lugar nenhum
  }
  area() { const n = this.g.length, m = this.reg = new Int32Array(n); let id = 0, best = 0, bs = 0; for (let s = 0; s < n; s++) { if (this.g[s] || m[s]) continue; const q = [s]; m[s] = ++id; for (let k = 0; k < q.length; k++) for (const v of this.viz(q[k])) if (!this.g[v] && !m[v]) { m[v] = id; q.push(v); } if (q.length > bs) { bs = q.length; best = id; } } this.big = best; this.agua = []; for (let s = 0; s < n; s++) if (m[s] === best) this.agua.push(s); }
  viz(c) { const x = c % NX, y = (c / NX) | 0, o = []; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && x + a >= 0 && x + a < NX && y + b >= 0 && y + b < this.ny) { if (a && b && (this.g[y * NX + x + a] || this.g[(y + b) * NX + x])) continue; o.push((y + b) * NX + x + a); } return o; }
  ponto(c) { return [((c % NX + .5) / NX - .5) * this.w, ((((c / NX) | 0) + .5) / this.ny - .5) * this.h]; }
  perto(x, z) { let b = -1, m = 1e9; for (const c of this.agua) { const [a, d] = this.ponto(c), k = (a - x) ** 2 + (d - z) ** 2; if (k < m) { m = k; b = c; } } return m < 200 ? b : -1; }
  /** Caminho pelo mar entre duas casas da grade, já suavizado; null se não houver. */
  rota(a, b) {
    if (a < 0 || b < 0) return null; const n = this.g.length, D = new Float32Array(n).fill(1e9), de = new Int32Array(n).fill(-1), Q = [[]]; D[a] = 0; Q[0].push(a);
    for (let k = 0; k < Q.length; k++) for (const c of Q[k] || []) { if (D[c] < k - .5 && Math.round(D[c]) !== k) continue; if (c === b) { k = 1e9; break; } for (const v of this.viz(c)) { if (this.reg[v] !== this.big) continue; const e = D[c] + (v % NX !== c % NX && ((v / NX) | 0) !== ((c / NX) | 0) ? 1.414 : 1); if (e < D[v] - 1e-4) { D[v] = e; de[v] = c; (Q[Math.round(e)] ??= []).push(v); } } }
    if (de[b] < 0 && a !== b) return null; const p = []; for (let c = b; c >= 0; c = de[c]) p.push(this.ponto(c)); p.reverse();
    let s = p; for (let k = 0; k < 3; k++) s = s.map((q, i) => (i && i < s.length - 1 ? [(s[i - 1][0] + q[0] * 2 + s[i + 1][0]) / 4, (s[i - 1][1] + q[1] * 2 + s[i + 1][1]) / 4] : q));
    return new Curva(s);
  }
  entre(A, B) { return this.rota(this.perto(A.x, A.z), this.perto(B.x, B.z)); }
}
class Curva {
  constructor(p) { this.p = p; this.l = [0]; for (let i = 1; i < p.length; i++) this.l.push(this.l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); this.len = this.l.at(-1); }
  /** Ponto a `s` unidades do começo e a direção ali. */
  em(s) { s = Math.max(0, Math.min(this.len, s)); let i = 1; while (i < this.l.length - 1 && this.l[i] < s) i++; const a = this.p[i - 1], b = this.p[i] || a, k = (s - this.l[i - 1]) / ((this.l[i] - this.l[i - 1]) || 1), f = this.p[Math.min(this.p.length - 1, i + 2)], t = this.p[Math.max(0, i - 3)]; return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, r: Math.atan2(f[0] - t[0], f[1] - t[1]) }; }
}

const pinta = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; };
const junta = (l) => { const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const t = l.reduce((s, x) => s + x.attributes[k].array.length, 0), a = new Float32Array(t); let o = 0; for (const x of l) { a.set(x.attributes[k].array, o); o += x.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(a, 3)); } l.forEach((x) => x.dispose()); return g; };
const ARV = {
  pinho: () => junta([pinta(new THREE.CylinderGeometry(.05, .07, .3, 5).translate(0, .15, 0), '#4b3220'), pinta(new THREE.ConeGeometry(.36, .55, 7).translate(0, .5, 0), '#24452a'), pinta(new THREE.ConeGeometry(.27, .5, 7).translate(0, .8, 0), '#2c5231'), pinta(new THREE.ConeGeometry(.17, .4, 7).translate(0, 1.08, 0), '#386039')]),
  copa: () => junta([pinta(new THREE.CylinderGeometry(.05, .08, .4, 5).translate(0, .2, 0), '#523822'), pinta(new THREE.IcosahedronGeometry(.34, 1).scale(1, .85, 1).translate(0, .62, 0), '#3f6a2c'), pinta(new THREE.IcosahedronGeometry(.23, 1).translate(.2, .52, .1), '#4d7a34'), pinta(new THREE.IcosahedronGeometry(.2, 1).translate(-.17, .75, -.06), '#588540')]),
  palma: () => junta([pinta(new THREE.CylinderGeometry(.035, .06, .85, 5).translate(0, .42, 0), '#7a5a35'), ...Array.from({ length: 7 }, (_, i) => pinta(new THREE.ConeGeometry(.085, .6, 3).scale(1, 1, .35).rotateX(Math.PI / 2 + .45).translate(0, .8, .25).rotateY(i * Math.PI * 2 / 7), i % 2 ? '#4f7f33' : '#5f8f3c'))]),
};

export class Vida {
  constructor(B) { this.B = B; this.t = 0; this.barco = null; B.ups.add((dt) => this.anda(dt)); this.fixos(); }
  fixos() {
    const S = this.B.s, c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
    for (let i = 0; i < 70; i++) { const a = rnd(0, 6.3), d = Math.sqrt(Math.random()), px = 128 + Math.cos(a) * d * 84, py = 64 + Math.sin(a) * d * 32, r = rnd(12, 30) * (1.1 - d * .55), g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 128); }
    const tx = new THREE.CanvasTexture(c), pg = new THREE.PlaneGeometry(1, .5).rotateX(-Math.PI / 2), mk = (cor, o) => { const m = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: tx, color: cor, transparent: true, opacity: 0, depthWrite: false, fog: false })); m.renderOrder = o; S.add(m); return m; };
    this.nuvens = Array.from({ length: 9 }, (_, i) => ({ n: mk(0xf4f1ea, 7), s: mk(0x05080c, 2), x: -80 + i * 19 + rnd(-6, 6), z: rnd(-32, 32), w: rnd(17, 30), v: rnd(.45, .8), y: rnd(9, 13) }));
    // gaivotas: duas asas que batem
    const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.12, 0, 0, .14, .62, .02, .02], 3)); wing.computeVertexNormals();
    const bm = new THREE.MeshBasicMaterial({ color: 0xf2efe6, side: THREE.DoubleSide }); this.asas = new THREE.InstancedMesh(wing, bm, 3 * 7 * 2); this.asas.frustumCulled = false; S.add(this.asas);
    this.bandos = Array.from({ length: 3 }, () => ({ x: rnd(-60, 60), z: rnd(-28, 28), r: rnd(0, 6.3), av: Array.from({ length: 7 }, () => [rnd(-2.6, 2.6), rnd(-.6, .6), rnd(-2.6, 2.6), rnd(0, 6.3)]) }));
    this.M = new THREE.Matrix4(); this.N = new THREE.Matrix4(); this.E = new THREE.Euler(); this.Q = new THREE.Quaternion(); this.P = new THREE.Vector3(); this.U = new THREE.Vector3(1, 1, 1);
  }
  /** Monta o que depende do mapa: espuma, árvores e rotas dos barcos. */
  mapa(ter) {
    const B = this.B; this.limpa(); this.mar = new Mar(B.map, B.mapa === 'egito' ? ter.image : null);
    const c = document.createElement('canvas'); c.width = 1024; c.height = this.mar.tela.height; const x = c.getContext('2d'); x.filter = 'blur(7px)'; x.drawImage(this.mar.tela, 0, 0); this.costa?.dispose(); this.costa = new THREE.CanvasTexture(c); B.costa.value = this.costa;
    this.planta(ter); this.navios = Array.from({ length: 6 }, () => { const g = this.barco(); g.scale.setScalar(.42); return { g, c: null, s: 0, v: rnd(1.1, 1.8), w: 0 }; });
    this.barcas = (B.map.nilo || []).flatMap((l, k) => { const c = new Curva(l); return Array.from({ length: k ? 1 : 4 }, (_, i) => { const g = this.barca(); g.scale.setScalar(.62); g.castShadow = true; B.s.add(g); return { g, c, s: c.len * (i + .5) / (k ? 1 : 4), d: i % 2 ? -1 : 1, v: rnd(.45, .8) }; }); }); // sobem e descem o Nilo
    this.obras = (B.map.monumentos || []).filter((m) => RAMPA[m[0]]).flatMap(([t, x, z, r]) => [0, .5].map((s) => { const g = treno(); g.scale.setScalar(r); B.s.add(g); const [a, b, c, d, e, f] = RAMPA[t]; g.rotation.set(-Math.atan2(f - c, b - e), Math.PI, 0, 'YXZ'); return { g, s, r, a: [x + a * r, .8 + c * r, z + b * r], b: [x + d * r, .8 + f * r, z + e * r] }; }));
    this.liga(this.on !== false);
  }
  limpa() { for (const m of this.arv || []) { this.B.s.remove(m); m.geometry.dispose(); m.material.dispose(); } for (const n of this.navios || []) { this.B.s.remove(n.g); n.g.traverse((m) => m.geometry?.dispose()); } for (const n of this.barcas || []) { this.B.s.remove(n.g); n.g.geometry.dispose(); } for (const n of this.obras || []) { this.B.s.remove(n.g); n.g.geometry.dispose(); n.g.material.dispose(); } this.obras = []; this.arv = []; this.navios = []; this.barcas = []; }
  planta(ter) {
    const B = this.B, { w, h, terr } = B.map, img = ter.image, c = document.createElement('canvas'); c.width = 800; c.height = Math.round(800 * h / w); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height).data, R = dado(77), L = { pinho: [], copa: [], palma: [] }, egito = B.mapa === 'egito';
    for (const id of B.ids) {
      const T = terr[id], [ax, az] = T.anchor, f = T.polys.flatMap((p) => p[0]), xs = f.filter((_, i) => !(i % 2)), zs = f.filter((_, i) => i % 2), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), max = Math.min(egito ? 16 : 38, (x1 - x0) * (z1 - z0) * (egito ? .14 : .22)); let n = 0;
      for (let k = 0; k < max * 16 && n < max; k++) {
        const px = x0 + R() * (x1 - x0), pz = z0 + R() * (z1 - z0); if (Math.hypot(px - ax, (pz - az + .3) * 1.1) < 2.5 || !B.inside(id, px, pz) || !B.inside(id, px + .35, pz) || !B.inside(id, px - .35, pz) || !B.inside(id, px, pz + .35) || (B.map.monumentos || []).some((m) => Math.hypot(px - m[1], pz - m[2]) < m[3] + .75)) continue; // longe da tropa e do número
        const i = (Math.min(c.height - 1, Math.floor((pz / h + .5) * c.height)) * c.width + Math.floor((px / w + .5) * c.width)) * 4, r = d[i], g = d[i + 1], b = d[i + 2], verde = g - Math.max(r * .93, b); if (verde < (egito ? 1 + R() * 10 : 7 + R() * 15) || r + g + b > 540) continue;
        const lat = Math.abs(pz + 4) / (h / 2), tipo = egito ? 'palma' : pz < -h * .2 ? (R() < .85 ? 'pinho' : 'copa') : lat < .42 ? (R() < .4 ? 'palma' : 'copa') : 'copa';
        const q = 1 + Math.floor(R() * 3); for (let j = 0; j < q; j++) { const ox = px + (R() - .5) * .9 * (j ? 1 : 0), oz = pz + (R() - .5) * .9 * (j ? 1 : 0); if (j && !B.inside(id, ox, oz)) continue; L[tipo].push([ox, oz, .5 + R() * .35, R() * 6.3]); } n++;
      }
    }
    for (const t in L) { if (!L[t].length) continue; const m = new THREE.InstancedMesh(ARV[t](), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, flatShading: true }), L[t].length), k = new THREE.Color(); L[t].forEach(([px, pz, s, r], i) => { m.setMatrixAt(i, this.M.compose(this.P.set(px, .8, pz), this.Q.setFromEuler(this.E.set(0, r, 0)), this.U.setScalar(s))); m.setColorAt(i, k.setScalar(.8 + (i * 7 % 10) / 22)); }); this.U.setScalar(1); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; B.s.add(m); this.arv.push(m); }
    this.total = Object.fromEntries(Object.entries(L).map(([k, v]) => [k, v.length]));
  }
  liga(v) { this.on = v; for (const m of [...(this.arv || []), this.asas, ...this.nuvens.flatMap((n) => [n.n, n.s]), ...(this.navios || []).map((n) => n.g), ...(this.barcas || []).map((n) => n.g), ...(this.obras || []).map((n) => n.g)]) m.visible = v; }
  anda(dt) {
    if (!this.on || !this.mar) return; this.t += dt; const T = this.t, B = this.B, dist = B.cam.position.distanceTo(B.ctl.target), longe = THREE.MathUtils.smoothstep(dist, 48, 95) * (document.body.classList.contains('batalha') ? .15 : 1);
    this.lg = (this.lg ?? longe) + (longe - (this.lg ?? longe)) * Math.min(1, dt * 2.5);
    for (const n of this.nuvens) { n.x += n.v * dt; if (n.x > 98) { n.x = -98; n.z = rnd(-32, 32); } const b = THREE.MathUtils.smoothstep(98 - Math.abs(n.x), 6, 30); n.n.position.set(n.x, n.y, n.z); n.n.scale.set(n.w, 1, n.w); n.n.material.opacity = .42 * b * this.lg; n.s.position.set(n.x + 5, 1.02, n.z + 4.5); n.s.scale.set(n.w * .95, 1, n.w * .95); n.s.material.opacity = .34 * b * (.35 + .65 * this.lg); } // de perto a nuvem some e fica só a sombra
    let i = 0; for (const f of this.bandos) { f.r += Math.sin(T * .3 + f.av[0][3]) * dt * .35; if (Math.hypot(f.x / 76, f.z / 34) > 1) f.r += dt * 1.1; f.x += Math.sin(f.r) * dt * 3.2; f.z += Math.cos(f.r) * dt * 3.2; for (const a of f.av) { const bate = Math.sin(T * 9 + a[3]) * .55 * (Math.sin(T * .7 + a[3]) > -.3 ? 1 : .15) + .12; this.N.compose(this.P.set(f.x + a[0] + Math.sin(T + a[3]) * .3, 6.4 + a[1], f.z + a[2]), this.Q.setFromEuler(this.E.set(0, f.r, 0)), this.U.setScalar(.8)); for (const s of [1, -1]) { this.M.makeRotationZ(bate * s); if (s < 0) this.M.scale(this.P.set(-1, 1, 1)); this.asas.setMatrixAt(i++, this.M.premultiply(this.N)); } } } this.asas.instanceMatrix.needsUpdate = true; this.U.setScalar(1);
    for (const n of this.obras) { n.s = (n.s + dt / 16) % 1; const k = n.s; n.g.position.set(n.a[0] + (n.b[0] - n.a[0]) * k, n.a[1] + (n.b[1] - n.a[1]) * k + Math.abs(Math.sin(T * 6)) * .006, n.a[2] + (n.b[2] - n.a[2]) * k); n.g.scale.setScalar(n.r * Math.min(1, k * 12, (1 - k) * 12)); }
    for (const n of this.barcas) { n.s += n.v * n.d * dt; if (n.s > n.c.len - 1.2) n.d = -1; if (n.s < 1.2) n.d = 1; const p = n.c.em(n.s), a = p.r + (n.d < 0 ? Math.PI : 0); let r = a - (n.r ?? a); r = Math.atan2(Math.sin(r), Math.cos(r)); n.r = (n.r ?? a) + r * Math.min(1, dt * 1.5); n.g.position.set(p.x, .78 + Math.sin(T * 1.8 + n.v * 20) * .02, p.z); n.g.rotation.set(0, n.r, Math.sin(T * 1.3 + n.v * 9) * .04); }
    for (const n of this.navios) {
      if (!n.c || n.s >= n.c.len) { n.w -= dt; if (n.w > 0) continue; const A = this.mar.agua, a = n.fim ?? A[Math.random() * A.length | 0]; let b = -1; for (let k = 0; k < 12 && b < 0; k++) { const q = A[Math.random() * A.length | 0], [x, z] = this.mar.ponto(q), [u, v] = this.mar.ponto(a), d = Math.hypot(x - u, z - v); if (d > 12 && d < 45) b = q; } n.w = rnd(.5, 3); n.c = this.mar.rota(a, b); n.fim = n.c ? b : undefined; n.s = 0; if (!n.c) continue; }
      n.s += n.v * dt; const p = n.c.em(n.s), g = n.g; g.position.set(p.x, .02 + Math.sin(T * 2 + n.v * 9) * .04, p.z); let r = p.r - (n.r ?? p.r); r = Math.atan2(Math.sin(r), Math.cos(r)); n.r = (n.r ?? p.r) + r * Math.min(1, dt * 1.6); g.rotation.set(0, n.r, Math.sin(T * 1.6 + n.v * 5) * .06);
      if (Math.random() < dt * 5 * B.fx.density) B.fx.smoke.add({ x: p.x - Math.sin(n.r) * .8, y: .12, z: p.z - Math.cos(n.r) * .8, life: 1.6, s0: .18, s1: .9, a: .28, c0: [.75, .85, .88] });
    }
  }
}

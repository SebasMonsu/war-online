// Soldado de palito com espada, escudo e elmo. Todos têm o mesmo tamanho: 1 boneco = 1 exército.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const STEEL = 0xaab2ba, BLADE = 0xe4eaf0, LEATHER = 0x5a3820, BRASS = 0xc79a45;

function stick(a, b, r) {
  const d = b.clone().sub(a), g = new THREE.CapsuleGeometry(r, d.length(), 2, 6);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
  return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
}
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

let ficha = false;
/** Escolhe como os exércitos aparecem: personagens ou fichas redondas. */
export const usaFicha = (v) => { ficha = v; };
/** Ficha redonda com as mesmas juntas do soldado, para os combates funcionarem igual. */
function buildChip(mat) {
  const g = (p, y) => { const x = new THREE.Group(); x.position.y = y; p.add(x); return x; }, root = new THREE.Group(), body = g(root, .84), leg = () => { const hip = g(body, 0); return { hip, knee: g(hip, 0) }; };
  const add = (geo, c = null) => { const m = new THREE.Mesh(geo.translate(0, -.84, 0), mat(c)); m.castShadow = true; m.userData.c = c; body.add(m); };
  add(new THREE.CylinderGeometry(.5, .52, .24, 28).translate(0, .13, 0)); add(new THREE.CylinderGeometry(.4, .4, .02, 28).translate(0, .255, 0), 0xf3ead2); add(new THREE.CylinderGeometry(.32, .33, .05, 28).translate(0, .27, 0));
  return { root, body, head: g(body, 0), legs: [leg(), leg()], armR: g(body, 0), armL: g(body, 0), sword: g(body, 0), ficha: true };
}
/** Monta a figura. `mat(cor|null)` devolve o material; null = cor do jogador. */
export function buildFigure(mat) {
  if (ficha) return buildChip(mat);
  const root = new THREE.Group(), r = .1;
  const add = (p, geo, c = null) => { const m = new THREE.Mesh(geo, mat(c)); m.castShadow = true; m.userData.c = c; p.add(m); return m; };
  const grp = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const body = grp(root, 0, .84, 0);
  add(body, stick(V(0, 0, 0), V(0, .52, 0), r * 1.05));
  add(body, new THREE.CylinderGeometry(.135, .135, .07, 9).translate(0, .06, 0), LEATHER);
  const head = grp(body, 0, .84, 0);
  add(head, new THREE.SphereGeometry(.27, 11, 8));
  add(head, new THREE.SphereGeometry(.305, 11, 4, 0, Math.PI * 2, 0, Math.PI * .5).translate(0, .03, 0), STEEL);
  add(head, new THREE.CylinderGeometry(.32, .32, .06, 11).translate(0, .04, 0), BRASS);
  add(head, box(.07, .2, .05, 0, -.06, .29), STEEL);
  add(head, box(.06, .17, .42, 0, .36, -.03));
  const legs = [-1, 1].map((s) => {
    const hip = grp(body, s * .05, 0, 0); add(hip, stick(V(0, 0, 0), V(s * .06, -.4, 0), r));
    const knee = grp(hip, s * .06, -.4, 0); add(knee, stick(V(0, 0, 0), V(s * .02, -.38, 0), r));
    add(knee, box(.13, .09, .25, s * .02, -.4, .05), LEATHER);
    return { hip, knee };
  });
  const armR = grp(body, -.05, .46, 0);
  add(armR, stick(V(0, 0, 0), V(-.22, -.18, .1), r * .9)); add(armR, stick(V(-.22, -.18, .1), V(-.2, -.1, .42), r * .9));
  const sword = grp(armR, -.2, -.1, .44);
  add(sword, box(.06, .26, .06, 0, -.02, 0), LEATHER); add(sword, new THREE.SphereGeometry(.055, 6, 4).translate(0, -.17, 0), BRASS);
  add(sword, box(.34, .07, .08, 0, .13, 0), BRASS);
  add(sword, box(.1, .86, .035, 0, .58, 0), BLADE); add(sword, new THREE.ConeGeometry(.07, .2, 4).rotateY(Math.PI / 4).scale(1, 1, .3).translate(0, 1.1, 0), BLADE);
  const armL = grp(body, .05, .46, 0);
  add(armL, stick(V(0, 0, 0), V(.22, -.2, .1), r * .9)); add(armL, stick(V(.22, -.2, .1), V(.14, -.14, .38), r * .9));
  add(armL, new THREE.CylinderGeometry(.33, .33, .05, 14).rotateX(Math.PI / 2).translate(.16, -.14, .46));
  add(armL, new THREE.TorusGeometry(.33, .035, 4, 14).translate(.16, -.14, .48), STEEL); add(armL, new THREE.SphereGeometry(.09, 7, 4).translate(.16, -.14, .48), BRASS);
  return { root, body, head, legs, armR, armL, sword };
}
const mix = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
/** `t` é o tempo da corrida ou, na luta, o ponto do golpe (0 a 1; a espada bate em HIT). */
export const HIT = .56;
export function pose(f, k, t = 0, guard = 0) {
  if (f.ficha) { // a ficha pula e bate na outra
    const hit = k !== 'fight' ? 0 : t < .4 ? 0 : t < HIT ? ((t - .4) / (HIT - .4)) ** 2 : 1 - (t - HIT) / (1 - HIT), up = k === 'fight' ? Math.sin(Math.min(1, t / HIT) * Math.PI) * .7 : k === 'run' ? Math.abs(Math.sin(t * 9)) * .35 : k === 'cheer' ? Math.abs(Math.sin(t * 7)) * .5 : 0;
    f.body.position.set(0, .84 + up, hit * .8 - guard * .15); f.body.rotation.x = k === 'fight' ? hit * .35 : 0; return;
  }
  const [L, R] = f.legs; L.hip.rotation.z = R.hip.rotation.z = 0; f.armR.rotation.set(0, 0, 0); f.armL.rotation.set(0, 0, 0); f.body.rotation.set(0, 0, 0);
  if (k === 'run') {
    const s = Math.sin(t * 13), c = Math.cos(t * 13);
    L.hip.rotation.x = -s * .85; R.hip.rotation.x = s * .85; L.knee.rotation.x = .35 + Math.max(0, c); R.knee.rotation.x = .35 + Math.max(0, -c);
    f.body.rotation.x = .2; f.body.position.y = .82 + Math.abs(c) * .07; f.armR.rotation.x = -.55 + s * .2; f.armL.rotation.x = -.1 - s * .25; f.sword.rotation.x = .1;
  } else if (k === 'fight') {
    const up = t < .4 ? t / .4 : 1, hit = t < .4 ? 0 : t < HIT ? ((t - .4) / (HIT - .4)) ** 2 : t < .68 ? 1 : 1 - (t - .68) / .32;
    f.armR.rotation.x = mix(mix(-.2, -1.75, up), .45, hit); f.armR.rotation.z = mix(0, -.35, up) * (1 - hit); f.sword.rotation.x = mix(mix(.4, -.55, up), 1.25, hit);
    f.armL.rotation.x = mix(0, -.55, guard); f.armL.rotation.y = mix(.15, -.35, guard);
    f.body.rotation.x = mix(0, .28, hit) - guard * .1; f.body.rotation.y = mix(mix(0, -.35, up), .3, hit); f.body.position.y = .78 - hit * .05;
    L.hip.rotation.x = -.35 - hit * .3; R.hip.rotation.x = .4 + hit * .2; L.knee.rotation.x = .4 + hit * .3; R.knee.rotation.x = .15;
  } else if (k === 'cheer') {
    f.body.position.y = .84 + Math.abs(Math.sin(t * 7)) * .22; L.hip.rotation.x = R.hip.rotation.x = L.knee.rotation.x = R.knee.rotation.x = 0; L.hip.rotation.z = -.15; R.hip.rotation.z = .15;
    f.armR.rotation.x = -2 + Math.sin(t * 9) * .2; f.sword.rotation.x = .9; f.armL.rotation.x = -.7;
  } else { // descansar
    L.hip.rotation.x = R.hip.rotation.x = L.knee.rotation.x = R.knee.rotation.x = 0; L.hip.rotation.z = -.1; R.hip.rotation.z = .1;
    f.body.position.y = .84; f.armR.rotation.x = -.25; f.sword.rotation.x = .3; f.armL.rotation.x = .12;
  }
}
/** Junta tudo numa malha só, com as cores fixas nos vértices, para desenhar centenas de uma vez. */
export function mergedFigure() {
  const m = new THREE.MeshBasicMaterial(), f = buildFigure(() => m); pose(f, 'idle');
  if (!f.ficha) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.46, .52, .1, 14).translate(0, .05, 0), m), t = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .02, 14).translate(0, .105, 0), m); b.userData.c = 0x15161a; t.userData.c = 0x2b2d31; f.root.add(b, t); f.body.position.y += .1; } // base de peça de tabuleiro
  f.root.updateMatrixWorld(true);
  const out = [];
  f.root.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.clone().applyMatrix4(o.matrixWorld), n = g.attributes.position.count, col = new Float32Array(n * 3), c = new THREE.Color(o.userData.c ?? 0xffffff), own = new Float32Array(n).fill(o.userData.c === null ? 1 : 0);
    for (let i = 0; i < n; i++) c.toArray(col, i * 3);
    g.setAttribute('fixo', new THREE.BufferAttribute(col, 3)); g.setAttribute('dono', new THREE.BufferAttribute(own, 1)); g.deleteAttribute('uv'); out.push(g);
  });
  return mergeGeometries(out);
}

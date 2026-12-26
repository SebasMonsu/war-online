// Soldado de palito com espada, escudo e elmo. Todos têm o mesmo tamanho: 1 boneco = 1 exército.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const STEEL = 0xaab2ba, BLADE = 0xe4eaf0, LEATHER = 0x5a3820, BRASS = 0xc79a45, OURO = 0xe2b03c, LAPIS = 0x24508c, LINHO = 0xf0e7d2, BRONZE = 0xd9a15a, MALHA = 0x6d747b, BOTA = 0x2e1d12, PELE = 0x8a5632, ROSTO = 0xc98f68;
/** Metal de verdade: aço, latão e ouro refletem a luz; pano, couro e pele não. */
export const METAL = new Set([STEEL, BLADE, BRASS, OURO, BRONZE, MALHA]);

const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

let ficha = false;
let antigo = false;
/** No mapa do Egito Antigo os soldados usam nemes, saiote, escudo de couro e khopesh. */
export const usaAntigo = (v) => { antigo = v; };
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
  const root = new THREE.Group();
  const add = (p, geo, c = null) => { const m = new THREE.Mesh(geo, mat(c)); m.castShadow = true; m.userData.c = c; p.add(m); return m; };
  const grp = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  /** Membro que afina de `a` para `b`. */
  const membro = (a, b, ra, rb, n = 7) => { const d = b.clone().sub(a); return new THREE.CylinderGeometry(rb, ra, d.length(), n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); };
  const bola = (r, x, y, z, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b).translate(x, y, z);
  const torno = (pts, n = 10) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n).scale(1, 1, .68);
  const pele = antigo ? PELE : ROSTO, malha = antigo ? PELE : MALHA;
  const body = grp(root, 0, .84, 0);
  // tronco com cintura, peito e ombros
  add(body, torno([[.135, -.04], [.15, .02], [.128, .14], [.175, .33], [.2, .44], [.15, .52], [.06, .56]]), antigo ? PELE : null);
  add(body, membro(V(0, .52, 0), V(0, .64, .01), .062, .056), malha);
  for (const s of [-1, 1]) add(body, bola(antigo ? .07 : .092, s * .195, .465, 0), antigo ? PELE : STEEL);
  if (antigo) {
    add(body, torno([[.225, -.27], [.17, -.1], [.152, .05]]), LINHO); add(body, box(.13, .32, .03, 0, -.11, .135)); // saiote de linho com a faixa da cor do jogador
    add(body, torno([[.158, .01], [.16, .06], [.14, .075]]), OURO);
    add(body, torno([[.21, .4], [.205, .455], [.07, .57]], 12), OURO); add(body, torno([[.19, .455], [.178, .49], [.075, .575]], 12), LAPIS); // colar largo
  } else {
    add(body, torno([[.24, -.3], [.18, -.1], [.15, .05]])); add(body, torno([[.155, .05], [.158, .1], [.14, .115]]), LEATHER); add(body, box(.06, .06, .03, 0, .08, .105), BRASS);
    add(body, torno([[.17, .46], [.13, .54], [.07, .6]]), MALHA); // gola de malha de ferro
    add(body, new THREE.CylinderGeometry(.17, .33, .86, 9, 2, true, Math.PI * .62, Math.PI * .76).scale(1, 1, .8).translate(0, .06, -.02)); // capa
  }
  const head = grp(body, 0, .84, 0);
  add(head, new THREE.SphereGeometry(.118, 10, 8).scale(.92, 1.14, 1).translate(0, -.1, .01), pele); add(head, box(.025, .05, .04, 0, -.115, .125), pele);
  if (antigo) { // nemes: pano listrado que cai nos ombros
    add(head, new THREE.SphereGeometry(.15, 11, 6, 0, Math.PI * 2, 0, Math.PI * .5).translate(0, -.07, -.02)); add(head, new THREE.CylinderGeometry(.153, .153, .03, 12).translate(0, -.06, -.02), OURO); add(head, new THREE.ConeGeometry(.018, .08, 5).translate(0, -.02, .14), OURO);
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) add(head, box(.055 + k * .004, .052, .13 - k * .012, s * (.133 + k * .006), -.1 - k * .052, -.02), k % 2 ? OURO : null);
    add(head, box(.2, .2, .04, 0, -.14, -.14)); for (const s of [-1, 1]) add(head, box(.03, .012, .01, s * .045, -.085, .118), 0x14100c);
  } else {
    add(head, new THREE.SphereGeometry(.142, 11, 6, 0, Math.PI * 2, 0, Math.PI * .5).scale(1, 1.15, 1.08).translate(0, -.075, 0), STEEL); add(head, new THREE.CylinderGeometry(.148, .155, .035, 12).scale(1, 1, 1.08).translate(0, -.075, 0), BRASS);
    add(head, box(.026, .12, .02, 0, -.12, .152), STEEL); for (const s of [-1, 1]) add(head, box(.03, .12, .1, s * .125, -.14, .02), STEEL); // nasal e protetores do rosto
    add(head, new THREE.CylinderGeometry(.118, .15, .16, 10, 1, true, Math.PI * .3, Math.PI * 1.4).translate(0, -.17, -.01), MALHA);
    add(head, new THREE.SphereGeometry(.1, 7, 5).scale(.36, 1, 1.55).translate(0, .12, -.05)); // penacho
  }
  const legs = [-1, 1].map((s) => {
    const hip = grp(body, s * .085, 0, 0); add(hip, membro(V(0, .02, 0), V(s * .01, -.4, .01), .088, .06), malha);
    const knee = grp(hip, s * .01, -.4, .01); add(knee, bola(.064, 0, 0, .012, 7, 5), antigo ? PELE : STEEL); add(knee, membro(V(0, 0, 0), V(0, -.36, -.01), .062, .042), antigo ? PELE : LEATHER);
    add(knee, box(.085, .055, .21, 0, -.395, .045), antigo ? 0xb98a50 : BOTA); if (!antigo) add(knee, new THREE.CylinderGeometry(.068, .062, .05, 8).translate(0, -.11, 0), BOTA);
    return { hip, knee };
  });
  const braco = (p, e, m) => { add(p, membro(V(0, 0, 0), e, .062, .05), malha); add(p, membro(e, m, .052, .038), antigo ? PELE : STEEL); add(p, bola(.045, m.x, m.y, m.z, 7, 5), antigo ? PELE : BOTA); if (antigo) add(p, membro(e.clone().lerp(m, .6), e.clone().lerp(m, .8), .052, .05), OURO); };
  const armR = grp(body, -.2, .46, 0); braco(armR, V(-.07, -.21, .07), V(-.05, -.1, .4));
  const sword = grp(armR, -.05, -.1, .42);
  add(sword, new THREE.CylinderGeometry(.02, .022, .2, 7).translate(0, -.02, 0), LEATHER); add(sword, bola(.036, 0, -.135, 0, 7, 5), BRASS);
  if (antigo) { add(sword, box(.04, .34, .03, 0, .25, 0), BRONZE); add(sword, new THREE.TorusGeometry(.26, .036, 4, 14, Math.PI * .95).rotateZ(-Math.PI / 2).rotateY(-Math.PI / 2).scale(.5, 1.1, 1).translate(0, .69, 0), BRONZE); } // khopesh: a espada curva dos faraós
  else { add(sword, box(.24, .035, .045, 0, .09, 0), BRASS); add(sword, new THREE.CylinderGeometry(.024, .044, .84, 4).rotateY(Math.PI / 4).scale(1.35, 1, .42).translate(0, .52, 0), BLADE); add(sword, new THREE.ConeGeometry(.024, .12, 4).rotateY(Math.PI / 4).scale(1.35, 1, .42).translate(0, 1, 0), BLADE); }
  const armL = grp(body, .2, .46, 0); braco(armL, V(.06, -.22, .07), V(.0, -.15, .35));
  const placa = (pts, d) => { const f = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); return new THREE.ExtrudeGeometry(f, { depth: d, bevelEnabled: false, curveSegments: 1 }); };
  if (antigo) { // escudo alto com o topo redondo
    const arco = (w, h) => [[-w, -h], [w, -h], ...Array.from({ length: 9 }, (_, k) => [w * Math.cos(k * Math.PI / 8), h * .55 + w * Math.sin(k * Math.PI / 8)])];
    add(armL, placa(arco(.225, .3), .025).translate(.02, -.13, .385), OURO); add(armL, placa(arco(.195, .27), .02).translate(.02, -.13, .402)); add(armL, new THREE.CylinderGeometry(.075, .075, .03, 12).rotateX(Math.PI / 2).translate(.02, .02, .425), OURO); add(armL, new THREE.CylinderGeometry(.045, .045, .04, 10).rotateX(Math.PI / 2).translate(.02, .02, .425), LAPIS);
  } else { // escudo de cavaleiro
    const esc = (k) => [[-.23, .24], [.23, .24], [.23, 0], [.17, -.19], [0, -.38], [-.17, -.19], [-.23, 0]].map(([x, y]) => [x * k, y * k - (1 - k) * .04]);
    add(armL, placa(esc(1), .03).translate(.02, -.08, .385), STEEL); add(armL, placa(esc(.88), .02).translate(.02, -.08, .402)); add(armL, box(.045, .5, .012, .02, -.12, .424), OURO); add(armL, box(.38, .045, .012, .02, .0, .424), OURO); add(armL, bola(.045, .02, .0, .425, 8, 5), BRASS);
  }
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
    g.setAttribute('fixo', new THREE.BufferAttribute(col, 3)); g.setAttribute('dono', new THREE.BufferAttribute(own, 1)); g.deleteAttribute('uv'); if (!g.index) g.setIndex([...Array(n).keys()]); out.push(g);
  });
  return mergeGeometries(out);
}

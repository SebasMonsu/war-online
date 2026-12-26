// Enfeites do Egito Antigo: pirâmides, esfinge, templo, colossos, santuários, obelisco e barcas de junco. Só enfeite: nada aqui muda o jogo.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PEDRA = '#d2ab6c', CLARA = '#e6cb93', SOMBRA = '#a67f4a', OURO = '#f0c04a', AZUL = '#2f6fa0', VERM = '#a8442c', ESCURO = '#4a3420';
let semente = 7; const R = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
/** Cada bloco com um tom um pouco diferente, como pedra de verdade. */
const cor = (g, c, v = .1) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c).multiplyScalar(1 - v / 2 + R() * v); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const bloco = (w, h, d, x, y, z, c = PEDRA, v) => cor(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), c, v);
/** Tronco de pirâmide: base w×d, topo encolhido por k. */
const tronco = (w, h, d, k, x, y, z, c = PEDRA) => { const g = new THREE.BoxGeometry(w, h, d), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return cor(g.translate(x, y + h / 2, z), c); };
const coluna = (x, z, h, r) => [cor(new THREE.CylinderGeometry(r * .82, r, h, 10).translate(x, h / 2, z), CLARA), cor(new THREE.CylinderGeometry(r * 1.35, r * .8, h * .16, 10).translate(x, h * 1.05, z), VERM), cor(new THREE.CylinderGeometry(r * .95, r * .95, h * .05, 10).translate(x, h * .8, z), AZUL)];
const bola = (r, x, y, z, c, sx = 1, sy = 1, sz = 1) => cor(new THREE.SphereGeometry(r, 10, 8).scale(sx, sy, sz).translate(x, y, z), c);

// cada peça cabe num círculo de raio 1, de frente para +z
const PECA = {
  piramide() { const o = [bloco(1.62, .02, 1.62, 0, 0, 0, SOMBRA)], n = 16, l = 1.42, h = .92; for (let i = 0; i < n; i++) { const k = 1 - i / n; if (i >= n - 3) continue; o.push(bloco(l * k, h / n, l * k, 0, i * h / n, 0, i % 2 ? PEDRA : '#c79f60', .12)); } o.push(cor(new THREE.ConeGeometry(l * 3 / n * .72, h * 3.1 / n, 4).rotateY(Math.PI / 4).translate(0, h * (n - 3) / n + h * 1.55 / n, 0), '#f3e3ba')); return o; },
  degraus() { const o = [bloco(1.7, .02, 1.5, 0, 0, 0, SOMBRA)]; for (let i = 0; i < 6; i++) o.push(tronco(1.36 - i * .2, .15, 1.12 - i * .165, .93, 0, i * .15, 0, i % 2 ? '#c99f62' : PEDRA)); return o; },
  esfinge() { return [bloco(1.05, .07, 1.7, 0, 0, 0, SOMBRA), cor(new THREE.CapsuleGeometry(.27, .75, 4, 10).rotateX(Math.PI / 2).scale(1, .95, 1).translate(0, .33, -.2), PEDRA), bola(.27, -.17, .27, -.62, PEDRA, .8, 1, 1.1), bola(.27, .17, .27, -.62, PEDRA, .8, 1, 1.1), bloco(.15, .14, .72, -.2, .07, .52), bloco(.15, .14, .72, .2, .07, .52), bola(.24, 0, .5, .2, PEDRA, 1, 1.25, .8), tronco(.52, .42, .3, .62, 0, .66, .22, CLARA), bola(.15, 0, .86, .34, '#c99a5c', 1, 1.2, 1), bloco(.05, .13, .05, 0, .62, .46, SOMBRA), bloco(.42, .03, .27, 0, .98, .25, AZUL)]; },
  templo() { const o = [bloco(1.7, .04, 1.95, 0, 0, 0, SOMBRA)]; for (const s of [-1, 1]) { o.push(tronco(.66, .82, .28, .84, s * .46, .04, .5, PEDRA), bloco(.6, .05, .29, s * .46, .85, .5, VERM), bloco(.03, 1.1, .03, s * .3, .04, .68, ESCURO), bloco(.17, .07, .01, s * .3 + s * .08, 1.05, .68, s > 0 ? VERM : AZUL), tronco(.11, .72, .11, .62, s * .22, .04, .86, '#c98f6a'), cor(new THREE.ConeGeometry(.05, .1, 4).rotateY(Math.PI / 4).translate(s * .22, .81, .86), OURO), bloco(.07, .5, 1.35, s * .74, .04, -.25, PEDRA)); for (let i = 0; i < 4; i++) o.push(...coluna(s * .33, .15 - i * .3, .5, .075)); } o.push(bloco(.3, .5, .2, 0, .04, .5, SOMBRA), bloco(.34, .06, .24, 0, .54, .5, OURO), bloco(1.5, .07, .95, 0, .58, -.42, CLARA), bloco(1.5, .58, .07, 0, .04, -.9)); return o; },
  santuario() { const o = [bloco(1.5, .08, 1.3, 0, 0, 0, SOMBRA), bloco(1.25, .1, 1, 0, .62, 0, CLARA), bloco(1.32, .05, 1.07, 0, .71, 0, VERM), bloco(.8, .55, .6, 0, .08, -.12, PEDRA), bloco(.26, .42, .02, 0, .08, .19, ESCURO)]; for (const x of [-.52, -.18, .18, .52]) o.push(...coluna(x, .42, .5, .065)); for (const x of [-.52, .52]) o.push(...coluna(x, 0, .5, .065), ...coluna(x, -.42, .5, .065)); return o; },
  colosso() { const o = [tronco(1.75, 1.1, .5, .88, 0, 0, -.35, PEDRA), bloco(1.6, .06, .5, 0, 1.08, -.35, CLARA), bloco(1.75, .08, .5, 0, 0, .1, SOMBRA), bloco(.22, .46, .02, 0, .08, -.08, ESCURO)]; for (const x of [-.62, -.3, .3, .62]) o.push(bloco(.22, .28, .26, x, .08, .04, PEDRA), bloco(.08, .28, .1, x - .055, .08, .2), bloco(.08, .28, .1, x + .055, .08, .2), bloco(.2, .06, .26, x, .34, .1), tronco(.24, .3, .17, .8, x, .38, -.02, '#c99f62'), tronco(.2, .16, .15, .7, x, .67, -.01, CLARA), bola(.065, x, .76, .04, '#c99a5c'), cor(new THREE.CylinderGeometry(.045, .06, .17, 8).translate(x, .93, -.01), CLARA)); return o; },
  obelisco() { return [bloco(.8, .12, .8, 0, 0, 0, SOMBRA), bloco(.55, .12, .55, 0, .12, 0), tronco(.38, 2.5, .38, .6, 0, .24, 0, '#c98f6a'), cor(new THREE.ConeGeometry(.17, .28, 4).rotateY(Math.PI / 4).translate(0, 2.88, 0), OURO)]; },
};
const PELE = '#8f5a34', LINHO = '#efe6cf', MADEIRA = '#7a5630';
/** Trabalhador de saiote branco; `d` é para onde ele se inclina ao puxar. */
const gente = (x, y, z, d = 0, a = 0) => [cor(new THREE.CapsuleGeometry(.016, .05, 2, 5).rotateX(a).rotateY(d).translate(x, y + .085, z), PELE), cor(new THREE.ConeGeometry(.026, .045, 6).translate(x, y + .045, z), LINHO), cor(new THREE.SphereGeometry(.019, 6, 5).translate(x + Math.sin(d) * a * .05, y + .145, z + Math.cos(d) * a * .05), PELE), bloco(.012, .04, .012, x - .01, y, z, PELE), bloco(.012, .04, .012, x + .01, y, z, PELE)];
/** Rampa de terra: sobe de y0 a y1 entre dois pontos. */
const rampa = (x0, z0, y0, x1, z1, y1, w) => { const l = Math.hypot(x1 - x0, z1 - z0), g = new THREE.BoxGeometry(w, 1, l), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getZ(i) / l + .5; p.setY(i, p.getY(i) > 0 ? y0 + (y1 - y0) * t : 0); if (p.getY(i) <= 0) p.setX(i, p.getX(i) * 1.35); } g.computeVertexNormals(); return cor(g.rotateY(Math.atan2(x1 - x0, z1 - z0)).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), '#b58a52'); };
const obra = (camadas, comRampa) => { // pirâmide pela metade: camadas prontas, topo aberto com blocos soltos, rampa, andaimes, pedreira e gente trabalhando
  const l = 1.3, n = 15, h = .9, o = [bloco(1.75, .02, 1.75, 0, 0, 0, '#b99258')], topo = camadas * h / n, lt = l * (1 - camadas / n);
  for (let i = 0; i < camadas; i++) o.push(bloco(l * (1 - i / n), h / n, l * (1 - i / n), 0, i * h / n, 0, i % 2 ? '#d9b578' : '#c79f60', .14));
  const m = 6, s = lt / m; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) if ((i * 5 + j * 3) % 7 < 4 && j < m - 1) o.push(bloco(s * .9, h / n * .95, s * .9, -lt / 2 + (i + .5) * s, topo, -lt / 2 + (j + .5) * s, '#e3c48c', .2)); // camada que está sendo posta
  if (comRampa) { o.push(rampa(.1, 1.75, 0, .1, lt / 2 + .05, topo, .26)); for (let k = 0; k < 3; k++) { const t = .2 + k * .3, z = 1.75 + (lt / 2 + .05 - 1.75) * t, y = topo * t; o.push(...gente(.02, y, z - .16, Math.PI, .5), ...gente(.17, y, z - .16, Math.PI, .5), ...gente(.02, y, z - .27, Math.PI, .5), ...gente(.17, y, z - .27, Math.PI, .5)); } }
  for (const x of [-1, 1]) { const q = x * (l / 2 + .06); for (let k = 0; k < 4; k++) o.push(bloco(.02, .42, .02, q, 0, -.36 + k * .22, MADEIRA)); for (const y of [.14, .3, .41]) o.push(bloco(.06, .015, .74, q, y, -.03, MADEIRA)); o.push(...gente(q, .155, -.2), ...gente(q, .315, .12)); } // andaimes
  for (let k = 0; k < 9; k++) o.push(bloco(.1, .075, .1, -.78 + (k % 3) * .13, (k / 6 | 0) * .075, .86 + ((k / 3 | 0) % 2) * .13, '#e3c48c', .2)); // blocos esperando
  for (const [x, z] of [[-.4, .85], [-.32, 1.02], [.5, .9], [.62, 1.02], [.74, .84], [.42, 1.15], [-.6, 1.2]]) o.push(...gente(x, 0, z));
  for (const [x, z] of [[-lt / 3, 0], [lt / 4, -lt / 5], [0, lt / 3]]) o.push(...gente(x, topo + h / n * .4, z)); return o; };
Object.assign(PECA, {
  obra: () => obra(9, true), obra2: () => obra(4, true),
  zigurate() { const o = [bloco(1.8, .03, 1.5, 0, 0, 0, '#9a7446')]; for (const [i, c] of ['#b0804e', '#c08d57', '#cf9f68'].entries()) o.push(tronco(1.45 - i * .42, .26, 1.1 - i * .32, .95, 0, i * .26, -.1, c)); o.push(bloco(.34, .2, .26, 0, .78, -.1, AZUL), bloco(.12, .13, .01, 0, .78, .035, ESCURO)); for (let k = 0; k < 9; k++) o.push(bloco(.2, .052 * (9 - k) + .03, .07, 0, 0, .46 + k * .06, k % 2 ? '#c99a62' : '#b98a54')); return o; },
  pedras() { const o = [cor(new THREE.CylinderGeometry(.95, 1, .03, 24).translate(0, .015, 0), '#6f8a4c')], n = 12, C = '#9aa09c'; for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n, g = (w, h, d, y) => cor(new THREE.BoxGeometry(w, h, d).rotateY(-a).translate(Math.cos(a) * .72, y, Math.sin(a) * .72), C, .25); o.push(g(.12, .5, .2, .27)); if (i % 4 !== 3) { const b = a + Math.PI / n; o.push(cor(new THREE.BoxGeometry(.13, .09, .42).rotateY(-b).translate(Math.cos(b) * .7, .57, Math.sin(b) * .7), C, .2)); } } for (const a of [.3, 1.9, 3.5, 5.1]) o.push(cor(new THREE.BoxGeometry(.13, .62, .18).rotateY(-a).translate(Math.cos(a) * .34, .33, Math.sin(a) * .34), C, .25)); return o; },
});
/** Trenó com um bloco de pedra, puxado rampa acima: sobe, some no topo e recomeça. */
export function treno() { const o = [bloco(.16, .02, .2, 0, 0, 0, MADEIRA), bloco(.12, .09, .13, 0, .02, 0, '#ecd09a')]; for (const x of [-.05, .05]) for (const z of [.2, .31, .42]) o.push(...gente(x, 0, z, 0, .5)); o.push(bloco(.008, .008, .36, 0, .07, .26, '#c9b17c')); const m = new THREE.Mesh(mergeGeometries(o), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, flatShading: true })); m.castShadow = true; return m; }
/** Rampa da obra em medidas de raio 1: [x, z, y] do começo e do fim. */
export const RAMPA = { obra: [.1, 1.7, 0, .1, .32, .54], obra2: [.1, 1.7, 0, .1, .54, .24] };
/** Todos os monumentos do mapa numa malha só. `l`: [tipo, x, z, raio]. */
export function monumentos(l, y) {
  semente = 7; const g = mergeGeometries(l.flatMap(([t, x, z, r]) => PECA[t]().map((p) => p.scale(r, r, r).translate(x, y, z))));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, flatShading: true })); m.castShadow = m.receiveShadow = true; return m;
}
/** Barca de junco do Nilo, com vela quadrada. A proa aponta para +z. */
export function barca() {
  const casco = new THREE.SphereGeometry(.5, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(.62, .5, 1.7), p = casco.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + .3 + Math.abs(p.getZ(i)) ** 3 * .75);
  casco.computeVertexNormals(); const o = [cor(casco, '#b98d48'), cor(new THREE.CylinderGeometry(.24, .24, .04, 12).scale(1, 1, 2.6).translate(0, .24, 0), '#8a6433'), bloco(.32, .24, .42, 0, .26, -.36, '#d8b878'), bloco(.38, .04, .48, 0, .5, -.36, AZUL), cor(new THREE.CylinderGeometry(.025, .035, 1.5, 6).translate(0, 1, .12), ESCURO), cor(new THREE.CylinderGeometry(.02, .02, 1.2, 5).rotateZ(Math.PI / 2).translate(0, 1.68, .15), ESCURO), bloco(1.1, .95, .02, 0, .72, .17, '#efe2c2', 0), bloco(1.1, .12, .022, 0, 1.12, .17, VERM, 0)];
  for (const s of [-1, 1]) o.push(cor(new THREE.ConeGeometry(.07, .34, 6).rotateX(s * -.35).translate(0, .82, s * .87), AZUL)); return new THREE.Mesh(mergeGeometries(o), barca.m ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }));
}

// Gera public/assets/map.json e as texturas do tabuleiro a partir do Natural Earth (domínio público).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import * as topo from 'topojson-client';
import pcMod from 'polygon-clipping';
import polylabelMod from 'polylabel';
import { createCanvas } from '@napi-rs/canvas';
import { TERR, IDS, LINKS } from '../game/map.js';
const pc = pcMod.default ?? pcMod, polylabel = polylabelMod.default ?? polylabelMod;
const require = createRequire(import.meta.url);
const world = require('world-atlas/countries-50m.json');
const out = new URL('../public/assets/', import.meta.url);

// ---------- projeção: Europa ampliada para caberem os bonecos ----------
const lerpTable = (stops, a, b, step) => {
  const dens = (v) => { for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) { const [x0, y0] = stops[i - 1], [x1, y1] = stops[i]; let t = (v - x0) / (x1 - x0); t = t * t * (3 - 2 * t); return y0 + (y1 - y0) * t; } return stops.at(-1)[1]; };
  const tab = [0]; for (let v = a; v < b; v += step) tab.push(tab.at(-1) + dens(v + step / 2) * step);
  return { a, b, step, tab, total: tab.at(-1) };
};
const at = (T, v) => { const f = (Math.min(Math.max(v, T.a), T.b) - T.a) / T.step, i = Math.min(Math.floor(f), T.tab.length - 2); return T.tab[i] + (T.tab[i + 1] - T.tab[i]) * (f - i); };
const inv = (T, s) => { let lo = 0, hi = T.tab.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; T.tab[m] <= s ? (lo = m) : (hi = m); } return T.a + (lo + (s - T.tab[lo]) / (T.tab[hi] - T.tab[lo] || 1)) * T.step; };
const LON0 = -172, LON1 = 193, LAT0 = -58, LAT1 = 82;
const X = lerpTable([[LON0, .8], [-140, 1], [-60, 1.05], [-45, .85], [-30, .6], [-14, 1.5], [0, 1.75], [30, 1.6], [48, 1.1], [95, 1], [155, 1], [165, .8], [LON1, .75]], LON0, LON1, .25);
const Y = lerpTable([[LAT0, .8], [-40, 1.05], [0, 1.25], [30, 1.35], [40, 1.9], [55, 2.3], [63, 1.8], [72, 1.1], [LAT1, .7]], LAT0, LAT1, .25);
const BW = 160, K = BW / X.total, BH = Y.total * K;
const px = ([lon, lat]) => [at(X, lon) * K - BW / 2, BH / 2 - at(Y, lat) * K]; // x, z
console.log('tabuleiro', BW, 'x', BH.toFixed(1));

// ---------- países -> territórios ----------
const C = {
  groenlandia: 'Greenland', mexico: 'Mexico|Guatemala|Belize|Honduras|El Salvador|Nicaragua|Costa Rica|Panama|Cuba|Jamaica|Haiti|Dominican Rep.|Puerto Rico|Bahamas',
  venezuela: 'Venezuela|Colombia|Guyana|Suriname|Trinidad and Tobago', peru: 'Peru|Bolivia|Ecuador|Chile', brasil: 'Brazil', argentina: 'Argentina|Uruguay|Paraguay',
  islandia: 'Iceland', inglaterra: 'United Kingdom|Ireland|Isle of Man', suecia: 'Sweden|Norway|Finland|Åland',
  alemanha: 'Germany|Netherlands|Belgium|Luxembourg|Austria|Switzerland|Liechtenstein|Czechia|Denmark',
  franca: 'France|Spain|Portugal|Andorra|Italy|San Marino|Vatican|Monaco|Malta',
  polonia: 'Poland|Slovakia|Hungary|Romania|Bulgaria|Moldova|Serbia|Kosovo|Montenegro|Macedonia|Albania|Greece|Bosnia and Herz.|Croatia|Slovenia',
  moscou: 'Ukraine|Belarus|Lithuania|Latvia|Estonia',
  argelia: "Algeria|Morocco|W. Sahara|Tunisia|Mauritania|Mali|Niger|Nigeria|Senegal|Gambia|Guinea|Guinea-Bissau|Sierra Leone|Liberia|Côte d'Ivoire|Ghana|Togo|Benin|Burkina Faso",
  egito: 'Egypt|Libya', sudao: 'Sudan|S. Sudan|Chad|Ethiopia|Eritrea|Djibouti|Somalia|Somaliland|Kenya|Uganda|Tanzania',
  congo: 'Dem. Rep. Congo|Congo|Gabon|Cameroon|Central African Rep.|Eq. Guinea|Rwanda|Burundi',
  africa_sul: 'South Africa|Namibia|Botswana|Zimbabwe|Mozambique|Zambia|Malawi|Angola|Lesotho|eSwatini', madagascar: 'Madagascar',
  oriente_medio: 'Turkey|Syria|Lebanon|Israel|Palestine|Jordan|Iraq|Iran|Kuwait|Saudi Arabia|Yemen|Oman|United Arab Emirates|Qatar|Bahrain|Georgia|Armenia|Azerbaijan|Cyprus|N. Cyprus',
  aral: 'Kazakhstan|Uzbekistan|Turkmenistan|Kyrgyzstan|Tajikistan|Afghanistan', mongolia: 'Mongolia', china: 'China|North Korea|South Korea|Taiwan|Hong Kong|Macao',
  india: 'India|Pakistan|Nepal|Bhutan|Bangladesh|Sri Lanka|Siachen Glacier', japao: 'Japan', vietna: 'Vietnam|Laos|Cambodia|Thailand|Myanmar',
  borneo: 'Brunei|Philippines', nova_guine: 'Papua New Guinea|Solomon Is.|Timor-Leste', australia: 'Australia|New Zealand|New Caledonia', malvinas: 'Falkland Is.',
};
// cortes irregulares para dividir países grandes
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const rough = (pts, d = 4) => { for (let k = 0; k < d; k++) { const r = [pts[0]]; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const o = (hash(x0 + x1, y0 + y1) - .5) * .32; r.push([(x0 + x1) / 2 - (y1 - y0) * o * .7, (y0 + y1) / 2 + (x1 - x0) * o * .7], pts[i]); } pts = r; } return pts; };
const poly = (...lines) => { const r = lines.flat(); return [[...r, r[0]]]; };
const rev = (l) => [...l].reverse();
const L = { // linhas compartilhadas entre vizinhos
  can60: [[-145, 60], [-120, 60], [-102, 60], [-94, 60], [-80, 62.6], [-60, 61.5]],
  vanOtt: rough([[-102, 60], [-101, 54], [-101.5, 48.8]]), ottLab: rough([[-80, 62.6], [-79.4, 51], [-79.5, 46.5], [-76.5, 44], [-75, 43]]),
  eua: rough([[-100, 50], [-101, 43], [-100, 37], [-102, 31], [-100, 28.5], [-98, 24]]),
  ural: rough([[69, 80], [66, 68], [60, 62], [59, 56], [60, 50]]), omDud: rough([[82, 80], [82, 70], [86, 62], [88, 55], [90, 48]]),
  dudSib: rough([[113, 80], [111, 72], [106, 65], [105, 58.5]]), dudTch: rough([[105, 58.5], [101, 55], [99, 49]]),
  sibTch: rough([[105, 58.5], [116, 60], [125, 58], [135, 57]]), sibVla: rough([[143, 80], [141, 70], [139, 63], [135, 57]]), tchVla: rough([[135, 57], [131, 53], [130, 47]]),
};
const SPLIT = {
  'United States of America': [['alasca', poly([[-180, 75], [-130, 75], [-130, 50], [-180, 50]])], ['california', poly([[-128, 50]], L.eua, [[-128, 24]])], ['nova_york', poly(L.eua, [[-60, 24], [-60, 50]])]],
  Canada: [['mackenzie', poly(L.can60, [[-50, 61], [-50, 82], [-145, 82]])],
    ['vancouver', poly([[-145, 60], [-120, 60]], L.vanOtt, [[-145, 47]])],
    ['ottawa', poly(rev(L.vanOtt), [[-94, 60]], L.ottLab, [[-101.5, 41]])],
    ['labrador', poly(L.ottLab, [[-50, 40], [-50, 61], [-60, 61.5]])]],
  Russia: [['moscou', poly([[10, 78]], [[69, 78]], L.ural.filter((p) => p[1] < 78), [[60, 38], [10, 38]])],
    ['omsk', poly(L.ural, L.omDud.slice().reverse())], ['dudinka', poly(L.omDud, rev(L.dudTch), rev(L.dudSib))],
    ['siberia', poly(L.dudSib, L.sibTch, rev(L.sibVla))], ['tchita', poly(rev(L.dudTch).slice(0, 0), L.dudTch, rev(L.tchVla), rev(L.sibTch))],
    ['vladivostok', poly(L.sibVla, L.tchVla, [[130, 40], [200, 40], [200, 80]])]],
  Indonesia: [['sumatra', poly([[90, 10], [106, 10], [108, 2], [108, -4], [116.4, -6], [116.4, -14], [90, -14]])], ['borneo', poly([[106, 10], [108, 2], [108, -4], [116.4, -6], [116.4, -14], [120, -14], [125.6, -7], [125.6, 10]])], ['nova_guine', poly([[125.6, 10], [125.6, -7], [120, -14], [150, -14], [150, 10]])]],
  Malaysia: [['vietna', poly([[90, 10], [106, 10], [106, 0], [90, 0]])], ['borneo', poly([[106, 10], [130, 10], [130, 0], [106, 0]])]],
};
const byName = {}; for (const [t, s] of Object.entries(C)) for (const n of s.split('|')) byName[n] = t;
const parts = Object.fromEntries([...IDS, 'malvinas'].map((i) => [i, []]));
const seen = new Set();
for (const f of topo.feature(world, world.objects.countries).features) {
  const n = f.properties.name; seen.add(n);
  let polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  if (n === 'Russia') polys = polys.map((p) => p.map((r) => r.map(([a, b]) => [a < -100 ? a + 360 : a, b])));
  else polys = polys.map((p) => { const w = p[0].reduce((s, c) => s + c[0], 0) / p[0].length; return w < -169.5 ? p.map((r) => r.map(([a, b]) => [a + 360, b])) : p; });
  if (n === 'France') { for (const p of polys) { const [a, b] = p[0][0]; if (a < -50 && b < 8 && b > 0) parts.venezuela.push([p]); else if (a > -12 && a < 12 && b > 40) parts.franca.push([p]); } continue; }
  if (SPLIT[n]) { for (const [t, clip] of SPLIT[n]) { const r = pc.intersection(polys, clip); if (!r.length) console.warn('corte vazio', n, t); parts[t].push(r); } continue; }
  if (byName[n]) {
    if (n === 'Norway') polys = polys.filter((p) => p[0][0][1] < 73 && p[0][0][1] > 50);
    if (['Spain', 'Portugal'].includes(n)) polys = polys.filter((p) => p[0][0][0] > -12);
    if (n === 'Ecuador' || n === 'Chile') polys = polys.filter((p) => p[0][0][0] > -85);
    if (n === 'Netherlands') polys = polys.filter((p) => p[0][0][1] > 40);
    parts[byName[n]].push(polys);
  }
}
for (const n in byName) if (!seen.has(n)) console.warn('país não encontrado:', n);

const area = (r) => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]); return s / 2; };
const dp = (pts, tol) => { if (pts.length < 4) return pts; const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const st = [[0, pts.length - 1]]; while (st.length) { const [a, b] = st.pop(); let m = 0, k = -1; const [x0, y0] = pts[a], dx = pts[b][0] - x0, dy = pts[b][1] - y0, l2 = dx * dx + dy * dy; for (let i = a + 1; i < b; i++) { let t = l2 ? ((pts[i][0] - x0) * dx + (pts[i][1] - y0) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t)); const d = Math.hypot(pts[i][0] - x0 - t * dx, pts[i][1] - y0 - t * dy); if (d > m) { m = d; k = i; } } if (m > tol) { keep[k] = 1; st.push([a, k], [k, b]); } } return pts.filter((_, i) => keep[i]); };
const snap = (g) => g.map((p) => p.map((r) => r.map(([a, b]) => [Math.round(a * 1e4) / 1e4, Math.round(b * 1e4) / 1e4])));
const terr = {};
const ANCHOR = { labrador: [-71, 52], moscou: [40, 55], vladivostok: [150, 63.5], mexico: [-102, 23], peru: [-69, -17], argentina: [-65, -34], suecia: [16, 63], franca: [2.5, 46.5], polonia: [22, 47.5], alemanha: [10.5, 50.8], inglaterra: [-1.5, 52.7], japao: [138.5, 36.3], vietna: [102, 17], borneo: [114, .5], sumatra: [102, -.5], nova_guine: [141.5, -5.3], china: [106, 33], alasca: [-152, 64.5], sudao: [31, 9], mackenzie: [-112, 64.5], oriente_medio: [45, 28], nova_york: [-86, 38], india: [78, 22], australia: [134, -25], argelia: [2, 26], groenlandia: [-42, 71] };
for (const id in parts) {
  const u = pc.union(...parts[id].map(snap).filter((g) => g.length));
  let polys = u.map((p) => p.map((r) => r.map(px)));
  if (id === 'malvinas') { const c = px([-59.3, -51.75]); polys = polys.map((p) => p.map((r) => r.map(([x, z]) => [c[0] + 1.6 + (x - c[0]) * 2.6, c[1] - .6 + (z - c[1]) * 2.6]))); }
  polys = polys.map((p) => p.filter((r, i) => !i || Math.abs(area(r)) > .15).map((r) => dp(r, .035))).filter((p) => p[0].length > 3 && Math.abs(area(p[0])) > (id === 'malvinas' ? .02 : .06));
  polys.sort((a, b) => Math.abs(area(b[0])) - Math.abs(area(a[0])));
  terr[id] = { polys };
}
const inRing = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const inT = (x, y, t) => t.polys.some((p) => inRing(x, y, p[0]) && !p.slice(1).some((h) => inRing(x, y, h)));
const edgeD = (x, y, t) => { let m = 1e9; for (const p of t.polys) for (const r of p) for (let i = 1; i < r.length; i++) { const [a, b] = r[i - 1], dx = r[i][0] - a, dy = r[i][1] - b, l = dx * dx + dy * dy; let s = l ? ((x - a) * dx + (y - b) * dy) / l : 0; s = Math.max(0, Math.min(1, s)); m = Math.min(m, Math.hypot(x - a - s * dx, y - b - s * dy)); } return m; };
for (const id in terr) {
  const t = terr[id];
  let a = ANCHOR[id] && px(ANCHOR[id]);
  if (!a || !inT(...a, t)) { if (a) console.warn('âncora fora:', id); a = [...polylabel(t.polys[0], .1)].slice(0, 2); }
  t.anchor = a;
  // vagas para os bonecos: grade hexagonal em volta da âncora
  let sp = 2.1;
  for (; sp > .45; sp -= .05) {
    const c = []; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const x = a[0] + (i + (j & 1) / 2) * sp, z = a[1] + j * sp * .86; if (Math.hypot(x - a[0], z - a[1]) < 7 && inT(x, z, t) && edgeD(x, z, t) > .3) c.push([x, z]); }
    c.sort((p, q) => Math.hypot(p[0] - a[0], p[1] - a[1]) - Math.hypot(q[0] - a[0], q[1] - a[1]));
    if (c.length >= 14 || sp <= .5) { t.slots = c.slice(0, 22); t.sp = +sp.toFixed(2); break; }
  }
  if (id !== 'malvinas' && sp < 1) console.log('apertado:', id, sp.toFixed(2), t.slots.length);
}
// contato por terra (para saber onde precisa de barco) e conferência das ligações
const cells = {}; for (const id in terr) for (const p of terr[id].polys) for (let i = 1; i < p[0].length; i++) { const [x0, z0] = p[0][i - 1], [x1, z1] = p[0][i], n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .15) || 1; for (let k = 0; k <= n; k++) { const x = Math.round((x0 + (x1 - x0) * k / n) / .2), z = Math.round((z0 + (z1 - z0) * k / n) / .2); (cells[x + ',' + z] ??= {})[id] = (cells[x + ',' + z][id] || 0) + 1; } }
const touch = {}; for (const c in cells) { const ks = Object.keys(cells[c]).sort(); for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) (touch[ks[i] + '-' + ks[j]] ??= []).push(c.split(',').map((v) => v * .2)); }
const linkSet = new Set(LINKS.map((l) => [...l].sort().join('-')));
for (const k in touch) if (!linkSet.has(k)) console.log('encostam SEM ligação:', k, touch[k].length);
const land = [], sea = []; for (const l of linkSet) (touch[l]?.length > 2 ? land : sea).push(l);
console.log('por mar:', sea.join(' '));
// pontos de travessia: par de pontos de costa mais próximos
const pts = {}; for (const id in terr) pts[id] = terr[id].polys.filter((p, i) => !i || Math.abs(area(p[0])) > 1.2).flatMap((p) => p[0]);
const routes = {}; for (const l of sea) { const [a, b] = l.split('-'); if (l === 'alasca-vladivostok') continue; let m = 1e9, best; const w = (p, t) => .35 * Math.hypot(p[0] - t.anchor[0], p[1] - t.anchor[1]); for (const p of pts[a]) for (const q of pts[b]) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]) + w(p, terr[a]) * .5 + w(q, terr[b]) * .5; if (d < m) { m = d; best = [p, q]; } } routes[l] = best; }
routes['japao-vladivostok'] = [px([137.2, 37.6]), px([138.4, 46.6])]; // pelo Mar do Japão, até o continente
const r2 = (v) => Array.isArray(v) ? v.map(r2) : Math.round(v * 100) / 100;
const json = { w: BW, h: r2(BH), terr: {}, sea: routes, continents: {} };
for (const id in terr) json.terr[id] = { anchor: r2(terr[id].anchor), slots: r2(terr[id].slots), sp: terr[id].sp, polys: terr[id].polys.map((p) => p.map((r) => r2(r).flat())) };
fs.writeFileSync(new URL('map.json', out), JSON.stringify(json));
console.log('map.json', (fs.statSync(new URL('map.json', out)).size / 1024).toFixed(0), 'KB');

// ---------- texturas ----------
const W = 4096, H = Math.round(W * BH / BW), S = W / BW;
const path = (ctx, t) => { ctx.beginPath(); for (const p of t.polys) for (const r of p) { r.forEach(([x, z], i) => ctx[i ? 'lineTo' : 'moveTo']((x + BW / 2) * S, (z + BH / 2) * S)); ctx.closePath(); } };
const mk = () => { const c = createCanvas(W, H); return [c, c.getContext('2d')]; };
const [mc, m] = mk(); m.fillStyle = '#000'; m.fillRect(0, 0, W, H); m.fillStyle = '#fff'; for (const id in terr) { path(m, terr[id]); m.fill('evenodd'); }
const mask = m.getImageData(0, 0, W, H).data;
const [sc, s] = mk(); s.fillStyle = '#000'; s.fillRect(0, 0, W, H); for (const [b, al] of [[70, .5], [26, .5], [9, .6]]) { s.filter = `blur(${b}px)`; s.globalAlpha = al; s.globalCompositeOperation = 'lighter'; s.drawImage(mc, 0, 0); } s.filter = 'none';
const shal = s.getImageData(0, 0, W, H).data;
// brilho da borda por território (usado para a cor do dono)
const [ec, e] = mk(); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
for (const id in terr) { e.save(); path(e, terr[id]); e.clip('evenodd'); e.strokeStyle = '#fff'; e.lineJoin = 'round'; for (const [w, al] of [[46, .10], [36, .13], [27, .16], [18, .22], [10, .4]]) { e.globalAlpha = al; e.lineWidth = w; path(e, terr[id]); e.stroke(); } e.restore(); }
const e2 = createCanvas(W / 2, H / 2 | 0); e2.getContext('2d').drawImage(ec, 0, 0, W / 2, H / 2 | 0);
fs.writeFileSync(new URL('edge.jpg', out), e2.toBuffer('image/jpeg', 85));

const G = new Float32Array(65536).map((_, i) => hash(i % 256, (i / 256) | 0));
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const g = (a, b) => G[((b & 255) << 8) | (a & 255)]; const a = g(xi, yi), b = g(xi + 1, yi), c = g(xi, yi + 1), d = g(xi + 1, yi + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
const fbm = (x, y, o) => { let v = 0, a = .5; for (let i = 0; i < o; i++) { v += a * vn(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return v; };
const ridged = (x, y, o) => { let v = 0, a = .55; for (let i = 0; i < o; i++) { v += a * (1 - Math.abs(2 * vn(x, y) - 1)); x = x * 2.1 + 5; y = y * 2.1 + 31; a *= .5; } return v; };
const RID = [[[[-150, 63], [-140, 61], [-128, 56], [-118, 51], [-112, 44], [-106, 38], [-105, 32]], 5, 1], [[[-122, 48], [-120, 40], [-117, 34]], 2.5, .7], [[[-106, 28], [-100, 20], [-92, 15]], 3, .7], [[[-73, 8], [-77, 0], [-78, -8], [-70, -15], [-67, -22], [-70, -32], [-71, -40], [-73, -50]], 3, 1.15], [[[-84, 34], [-78, 39], [-72, 44]], 2, .4], [[[6, 60], [13, 65], [20, 69]], 2.4, .7], [[[6, 45], [10, 46.7], [15, 47]], 1.4, 1], [[[-1, 42.7], [2, 42.5]], .8, .7], [[[20, 49], [25, 47], [25, 45.5], [22, 45]], 1.1, .6], [[[42, 43], [48, 41.5]], 1.4, .9], [[[60, 66], [59, 58], [58, 52]], 1.8, .6], [[[-8, 31], [0, 34], [8, 35]], 1.8, .7], [[[38, 14], [39, 8], [36, 2], [37, -3], [34, -10]], 3, .7], [[[44, 38], [48, 33], [55, 29]], 2.5, .75], [[[68, 34], [74, 36], [80, 32], [88, 29], [96, 29]], 3.5, 1.3], [[[80, 35], [90, 34], [98, 33]], 6, .9], [[[70, 40], [80, 42], [88, 43]], 2.4, .85], [[[86, 50], [95, 51], [105, 51]], 3, .7], [[[112, 55], [122, 57], [132, 55]], 3.5, .55], [[[128, 68], [138, 64], [148, 62], [160, 66]], 4, .6], [[[136, -4], [141, -5], [147, -8]], 1.4, .9], [[[145, -17], [150, -28], [148, -37]], 1.7, .5], [[[27, -30], [30, -28]], 2, .6], [[[137, 36], [140, 38]], 1.1, .7], [[[-40, 75], [-42, 65]], 9, .6], [[[-45, -20], [-42, -17]], 3, .3], [[[158, 53], [161, 57]], 1.4, .8], [[[98, 1], [102, -3]], 1, .6], [[[168, -45], [171, -43]], 1.2, .8]];
const DES = [[5, 24, 26, 9], [25, 23, 14, 8], [46, 23, 10, 9], [58, 32, 9, 6], [62, 42, 12, 5], [103, 42, 11, 4], [85, 39, 8, 4], [131, -25, 13, 7], [-112, 36, 7, 5], [-104, 28, 5, 4], [-69, -23, 3, 6], [-68, -43, 4, 7], [18, -23, 6, 6], [72, 27, 5, 4], [47, 8, 5, 5]];
const JUN = [[-62, -5, 14, 9], [20, 0, 12, 7], [113, 0, 24, 9], [100, 16, 9, 9], [-86, 14, 8, 6], [-8, 6, 9, 3], [145, -6, 10, 5], [49, -16, 2, 6]];
const segD = (x, y, l) => { let m = 1e9; for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], dx = l[i][0] - a, dy = l[i][1] - b; let t = ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy); t = Math.max(0, Math.min(1, t)); m = Math.min(m, Math.hypot(x - a - t * dx, y - b - t * dy)); } return m; };
const lons = Float32Array.from({ length: W }, (_, i) => inv(X, (i + .5) / S / K)), lats = Float32Array.from({ length: H }, (_, j) => inv(Y, (BH - (j + .5) / S) / K));
// campos lentos em baixa resolução
const Q = 8, qw = Math.ceil(W / Q) + 2, qh = Math.ceil(H / Q) + 2, rq = new Float32Array(qw * qh), dq = rq.slice(), jq = rq.slice();
const gs = (lo, la, A) => { let v = 0; for (const [a, b, w, h] of A) v = Math.max(v, Math.exp(-(((lo - a) / w) ** 2 + ((la - b) / h) ** 2) * 1.1)); return v; };
for (let j = 0; j < qh; j++) for (let i = 0; i < qw; i++) { const lo = lons[Math.min(W - 1, i * Q)], la = lats[Math.min(H - 1, j * Q)], k = j * qw + i; let r = 0; for (const [l, w, h] of RID) { const d = segD(lo, la, l) / w; if (d < 3) r = Math.max(r, h * Math.exp(-d * d)); } rq[k] = r; dq[k] = gs(lo, la, DES); jq[k] = gs(lo, la, JUN); }
const bl = (q, x, y) => { const fx = x / Q, fy = y / Q, i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, k = j * qw + i; return (q[k] * (1 - u) + q[k + 1] * u) * (1 - v) + (q[k + qw] * (1 - u) + q[k + qw + 1] * u) * v; };
const hgt = new Float32Array(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y * W + x; if (!mask[k * 4]) continue; const r = bl(rq, x, y); hgt[k] = .32 * fbm(x / 90, y / 90, 5) + r * ridged(x / 62, y / 62, 5) * .95; }
const mix = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
const ss = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const img = m.createImageData(W, H), D = img.data;
const inIce = (lo, la) => ss(66, 76, la) * (lo > -75 && lo < -15 ? 1 : .55) + (lo > -56 && lo < -18 ? ss(60, 64, la) : 0);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const k = y * W + x, lo = lons[x], la = lats[y]; let c;
  if (mask[k * 4]) {
    const n = fbm(x / 34 + 50, y / 34, 4), n2 = vn(x / 3.2, y / 3.2), h = hgt[k], al = Math.abs(la) + (n - .5) * 14;
    c = mix([112, 128, 62], [84, 112, 58], n * 1.6 - .3);
    c = mix(c, [150, 142, 84], ss(.45, .75, fbm(x / 150 + 9, y / 150, 3)) * .8);
    c = mix(c, [52, 92, 44], bl(jq, x, y) * 1.25 - .15 + (n - .5) * .4);
    c = mix(c, [54, 80, 54], ss(46, 56, al) * (la > 0 ? .95 : .3));
    c = mix(c, [134, 132, 108], ss(63, 71, al) * .9);
    c = mix(c, [206, 172, 112], ss(.28, .72, bl(dq, x, y) + (n - .5) * .5));
    c = mix(c, [122, 102, 78], ss(.42, .7, h) * .75);
    c = mix(c, [240, 244, 248], Math.max(inIce(lo, la) + (n - .5) * .35, ss(.74 - Math.abs(la) * .0035, .98 - Math.abs(la) * .004, h)));
    const hx = (hgt[k + 1] || h) - (hgt[k - 1] || h), hy = (hgt[k + W] || h) - (hgt[k - W] || h);
    const sh = Math.max(.45, Math.min(1.5, 1 - (-hx - hy) * -11 * .9)) * (.93 + n2 * .14);
    c = [c[0] * sh, c[1] * sh, c[2] * sh];
  } else {
    const v = shal[k * 4] / 255, n = fbm(x / 130, y / 130, 4);
    c = mix([9, 38, 56], [15, 60, 80], n * 1.5 - .25); c = mix(c, [32, 112, 122], ss(.12, .62, v)); c = mix(c, [104, 178, 168], ss(.62, 1.05, v) * .7);
  }
  D[k * 4] = c[0]; D[k * 4 + 1] = c[1]; D[k * 4 + 2] = c[2]; D[k * 4 + 3] = 255;
}
const [tc, t] = mk(); t.putImageData(img, 0, 0);
t.lineJoin = 'round'; for (const id in terr) { path(t, terr[id]); t.strokeStyle = 'rgba(18,16,12,.75)'; t.lineWidth = 4.5; t.stroke(); }
fs.writeFileSync(new URL('world.jpg', out), tc.toBuffer('image/jpeg', 86));
// prévia para conferência
const pv = createCanvas(1800, Math.round(1800 * BH / BW)), p = pv.getContext('2d'); p.drawImage(tc, 0, 0, pv.width, pv.height);
const q = 1800 / BW, P = ([x, z]) => [(x + BW / 2) * q, (z + BH / 2) * q];
const cc = { an: '#e0b030', as: '#40b050', eu: '#4070e0', af: '#c06030', asia: '#50a0a0', oc: '#a050c0' };
for (const id in terr) { p.save(); p.scale(1800 / W, 1800 / W); path(p, terr[id]); p.fillStyle = (TERR[id] ? cc[TERR[id].cont] : '#fff') + '66'; p.fill('evenodd'); p.restore(); p.fillStyle = '#fff'; for (const s of terr[id].slots) { const [x, y] = P(s); p.fillRect(x - 1.5, y - 1.5, 3, 3); } p.font = 'bold 13px Arial'; p.fillText(id, P(terr[id].anchor)[0] - 20, P(terr[id].anchor)[1] - 12); }
p.strokeStyle = '#fff'; p.setLineDash([5, 4]); for (const l in routes) { p.beginPath(); p.moveTo(...P(routes[l][0])); p.lineTo(...P(routes[l][1])); p.stroke(); }
fs.writeFileSync(process.argv[2] || new URL('../data/previa-mapa.png', import.meta.url), pv.toBuffer('image/png'));

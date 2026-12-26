// Gera o tabuleiro do Egito Antigo (public/assets/egito.json, egito.jpg e egito-borda.jpg) a partir do Natural Earth (domínio público).
// Os 42 territórios são as regiões em volta de lugares reais; as divisas entre eles são do jogo, não oficiais.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import * as topo from 'topojson-client';
import pcMod from 'polygon-clipping';
import polylabelMod from 'polylabel';
import { createCanvas } from '@napi-rs/canvas';
const pc = pcMod.default ?? pcMod, polylabel = polylabelMod.default ?? polylabelMod;
const world = createRequire(import.meta.url)('world-atlas/countries-50m.json'), out = new URL('../public/assets/', import.meta.url);
const BW = 160, BH = 77.05; // mesmo tamanho do mapa-múndi: mesa, câmera e luz não mudam

// ---------- projeção: delta do Nilo ampliado ----------
const table = (stops, size) => { const a = stops[0][0], b = stops.at(-1)[0], N = 2000, h = (b - a) / N, t = [0]; const d = (v) => { for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) { const [x0, y0] = stops[i - 1], [x1, y1] = stops[i]; let k = (v - x0) / (x1 - x0); k = k * k * (3 - 2 * k); return y0 + (y1 - y0) * k; } return stops.at(-1)[1]; }; for (let i = 0; i < N; i++) t.push(t.at(-1) + d(a + (i + .5) * h) * h); const s = size / t.at(-1);
  return { to: (v) => { const f = Math.max(0, Math.min(N - 1e-6, (v - a) / h)), i = f | 0; return (t[i] + (t[i + 1] - t[i]) * (f - i)) * s; }, inv: (q) => { q /= s; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; t[m] <= q ? (lo = m) : (hi = m); } return a + (lo + (q - t[lo]) / (t[hi] - t[lo])) * h; } }; };
const X = table([[21.6, .5], [24.6, .8], [28, 1], [29.4, 1.6], [31, 2.1], [32.6, 1.9], [34.6, 1.5], [36.8, .9], [39.5, .5]], BW), Y = table([[21.2, .7], [22.5, 1], [26, 1.05], [29, 1.25], [30.2, 2.2], [31.6, 2.4], [32.2, 1], [32.9, .7]], BH);
const px = ([lo, la]) => [X.to(lo) - BW / 2, BH / 2 - Y.to(la)];

// ---------- lugares ----------
const S = { alexandria: [29.75, 31], damanhur: [30.3, 30.6], roseta: [30.62, 31.25], tanta: [31, 30.72], mansura: [31.4, 31.1], damieta: [31.9, 31.3], zagazig: [31.75, 30.55], porto_said: [32.2, 30.95],
  gize: [30.5, 29.95], cairo: [31.6, 29.95], faium: [30.2, 29.15], beni_suef: [31.35, 28.95], minia: [30.75, 28.05], assiut: [31.2, 27.05],
  sohag: [31.5, 26.2], qena: [32.7, 26.45], luxor: [32.5, 25.45], edfu: [32.95, 24.75], assua: [32.75, 23.75], abu_simbel: [32, 22.6],
  marsa_matruh: [26.8, 30.9], el_alamein: [28.6, 30.6], siwa: [25.6, 29.4], qattara: [27.6, 29.6], bahariya: [28.8, 28.35], grande_areal: [25.9, 27.4], farafra: [27.9, 27], dakhla: [28.8, 25.4], kharga: [30.6, 25.1], gilf_kebir: [26.1, 24], toshka: [29.7, 23.1],
  ain_sokhna: [32.1, 29.3], ras_gharib: [32.6, 28.2], hurghada: [33.3, 27.15], quseir: [33.7, 25.95], marsa_alam: [34.3, 24.8], berenice: [34.8, 23.3],
  el_arish: [33.75, 30.85], suez: [33, 30.05], nekhel: [34.1, 29.95], santa_catarina: [33.75, 28.95], sharm: [34.1, 28.2] };
const REG = { delta: 'alexandria damanhur roseta tanta mansura damieta zagazig porto_said', medio: 'gize cairo faium beni_suef minia assiut', alto: 'sohag qena luxor edfu assua abu_simbel', oeste: 'marsa_matruh el_alamein siwa qattara bahariya grande_areal farafra dakhla kharga gilf_kebir toshka', vermelho: 'ain_sokhna ras_gharib hurghada quseir marsa_alam berenice', sinai: 'el_arish suez nekhel santa_catarina sharm' };
const IDS = Object.keys(S), P = Object.fromEntries(IDS.map((i) => [i, px(S[i])]));
const SEA = [['sharm', 'hurghada', [34.05, 27.85], [33.72, 27.3]], ['marsa_matruh', 'alexandria', null]].slice(0, 1); // balsa Sharm–Hurghada

// ---------- divisas ----------
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const q4 = (p) => p.map((v) => Math.round(v * 1e3) / 1e3);
const rough = (a, b) => { const f = a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]); if (f) [a, b] = [b, a]; let pts = [a, b]; for (let k = 0; k < 4; k++) { const r = [pts[0]]; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], o = (hash(x0 + x1, y0 + y1) - .5) * .15; r.push(q4([(x0 + x1) / 2 - (y1 - y0) * o, (y0 + y1) / 2 + (x1 - x0) * o]), pts[i]); } pts = r; } return f ? pts.reverse() : pts; };
const cell = (id) => { let c = [[-90, -50], [90, -50], [90, 50], [-90, 50]]; const [ax, ay] = P[id]; for (const o of IDS) { if (o === id) continue; const [bx, by] = P[o], nx = bx - ax, ny = by - ay, m = (bx * bx + by * by - ax * ax - ay * ay) / 2, f = (p) => p[0] * nx + p[1] * ny - m, r = []; for (let i = 0; i < c.length; i++) { const p = c[i], q = c[(i + 1) % c.length], u = f(p), v = f(q); if (u <= 0) r.push(p); if (u < 0 !== v < 0 && u !== v) { const t = u / (u - v); r.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } c = r; } c = c.map(q4); const o = []; c.forEach((p, i) => o.push(...rough(p, c[(i + 1) % c.length]).slice(0, -1))); return [[...o, o[0]]]; };
const feats = topo.feature(world, world.objects.countries).features, geo = (n) => { const g = feats.find((f) => f.properties.name === n).geometry; return (g.type === 'Polygon' ? [g.coordinates] : g.coordinates); };
const dense = (r) => { const o = []; for (let i = 1; i < r.length; i++) { const [a, b] = r[i - 1], [c, d] = r[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / .25)); for (let k = 0; k < n; k++) o.push([a + (c - a) * k / n, b + (d - b) * k / n]); } o.push(r.at(-1)); return o; };
const proj = (ps) => ps.map((p) => p.map((r) => dense(r).map((c) => q4(px(c)))));
const EG = proj(geo('Egypt'));
const area = (r) => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]); return s / 2; };
const terr = {};
for (const id of IDS) { const polys = pc.intersection(EG, [cell(id)]).map((p) => p.filter((r, i) => !i || Math.abs(area(r)) > .15)).filter((p) => Math.abs(area(p[0])) > .25).sort((a, b) => Math.abs(area(b[0])) - Math.abs(area(a[0]))); terr[id] = { polys }; }
const inRing = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const inT = (x, y, t) => t.polys.some((p) => inRing(x, y, p[0]) && !p.slice(1).some((h) => inRing(x, y, h)));
for (const id of IDS) { const t = terr[id], a = [...polylabel(t.polys[0], .1)]; t.anchor = a.slice(0, 2); t.r = Math.min(...t.polys[0].flatMap((r) => r.map(([x, y]) => Math.hypot(x - a[0], y - a[1])))); }
console.log('mais apertados:', IDS.map((i) => [i, +terr[i].r.toFixed(1)]).sort((a, b) => a[1] - b[1]).slice(0, 10).join(' | '));

// ---------- ligações: quem encosta de verdade ----------
const ds = 0.25, own = new Map(), g = (x, y) => own.get(x + ',' + y); const nx = Math.ceil(BW / ds), ny = Math.ceil(BH / ds);
for (const id of IDS) { const b = terr[id].polys.flatMap((p) => p[0]), x0 = Math.min(...b.map((p) => p[0])), x1 = Math.max(...b.map((p) => p[0])), y0 = Math.min(...b.map((p) => p[1])), y1 = Math.max(...b.map((p) => p[1])); for (let i = Math.floor(x0 / ds); i <= x1 / ds; i++) for (let j = Math.floor(y0 / ds); j <= y1 / ds; j++) if (inT(i * ds, j * ds, terr[id])) own.set(i + ',' + j, id); }
const touch = {}; for (const [k, a] of own) { const [i, j] = k.split(',').map(Number); for (const [u, v] of [[1, 0], [0, 1]]) { const b = g(i + u, j + v); if (b && b !== a) { const l = [a, b].sort().join('-'); touch[l] = (touch[l] || 0) + ds; } } }
const LINKS = Object.entries(touch).filter(([k, n]) => n >= 3.4 || k === 'cairo-gize').map(([k]) => k); for (const [a, b] of SEA) LINKS.push([a, b].sort().join('-'));
const deg = {}; for (const l of LINKS) for (const t of l.split('-')) deg[t] = (deg[t] || 0) + 1;
console.log('ligações', LINKS.length, '| cortadas:', Object.entries(touch).filter(([, n]) => n < 3.4).map(([k, n]) => k + ':' + n).join(' '), '| graus', JSON.stringify(deg));
console.log('LINKS\n' + LINKS.sort().join(' '));
const r2 = (v) => Array.isArray(v) ? v.map(r2) : Math.round(v * 100) / 100;
const sea = {}; for (const [a, b, p, q] of SEA) sea[[a, b].sort().join('-')] = a < b ? [px(p), px(q)] : [px(q), px(p)];
const json = { w: BW, h: BH, terr: {}, sea: Object.fromEntries(Object.entries(sea).map(([k, v]) => [k, r2(v)])) }; for (const id of IDS) json.terr[id] = { anchor: r2(terr[id].anchor), polys: terr[id].polys.map((p) => p.map((r) => r2(r).flat())) };
const NILO_G = [[[31.25, 21.2], [31.3, 22], [31.7, 22.45], [32.4, 22.8], [32.85, 23.4], [32.9, 24.1], [32.93, 24.6], [32.85, 25], [32.55, 25.3], [32.65, 25.75], [32.75, 26.15], [32.3, 26.05], [31.9, 26.25], [31.7, 26.55], [31.2, 27.15], [30.9, 27.6], [30.75, 28.1], [30.85, 28.6], [31.1, 29.05], [31.25, 29.6], [31.22, 30.05], [31.12, 30.2]], [[31.12, 30.2], [30.85, 30.45], [30.78, 30.8], [30.6, 31.1], [30.38, 31.5]], [[31.12, 30.2], [31.25, 30.45], [31.25, 30.85], [31.55, 31.1], [31.83, 31.52]]];
{ // curva do Nilo (a mesma da pintura) e monumentos, cada um no lugar livre mais perto do verdadeiro
  const suave = (l) => { const o = [l[0]]; for (let i = 1; i < l.length - 1; i++) { const a = o.at(-1), b = l[i], c = i === l.length - 2 ? l[i + 1] : [(l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2]; for (let k = 1; k <= 5; k++) { const t = k / 5, u = 1 - t; o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]); } } return o; };
  json.nilo = NILO_G.map((l) => r2(suave(l.map(px)).filter(([x, z]) => IDS.some((i) => inT(x, z, terr[i])))));
  const rio = json.nilo.flat(), segs = (t) => t.polys.flatMap((p) => p).flatMap((r) => r.slice(1).map((q, i) => [r[i], q])), dl = (x, y, [[a, b], [c, d]]) => { const dx = c - a, dy = d - b, k = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a - k * dx, y - b - k * dy); };
  json.monumentos = []; for (const [tipo, id, lugar, raio] of [['piramide', 'gize', [30.2, 29.95], 2], ['piramide', 'gize', [30.45, 29.8], 1.6], ['piramide', 'gize', [30.6, 29.7], 1], ['esfinge', 'gize', [30.8, 30], 1.15], ['degraus', 'cairo', [31.5, 29.75], 1.5], ['templo', 'luxor', [32.9, 25.6], 2.1], ['colosso', 'abu_simbel', [31.8, 22.5], 1.9], ['santuario', 'assua', [33, 24], 1.3], ['santuario', 'siwa', [25.6, 29.2], 1.3], ['obelisco', 'cairo', [31.9, 30.2], .6]]) {
    const t = terr[id], [ax, ay] = t.anchor, [mx, my] = px(lugar), sg = segs(t); let best = null, bs = 1e9;
    for (let x = ax - 14; x < ax + 14; x += .25) for (let y = ay - 14; y < ay + 14; y += .25) { if (!inT(x, y, t)) continue; const f = Math.min(...sg.map((q) => dl(x, y, q))), da = Math.hypot(x - ax, y - ay), dr = Math.min(...rio.map((q) => Math.hypot(q[0] - x, q[1] - y))), dm = Math.min(99, ...json.monumentos.map((q) => Math.hypot(q[1] - x, q[2] - y) - q[3])); if (f < raio * .8 || da < raio + 1.7 || dr < raio + .5 || dm < raio * .85) continue; const s = Math.hypot(x - mx, y - my); if (s < bs) { bs = s; best = [x, y]; } }
    if (best) json.monumentos.push([tipo, r2(best[0]), r2(best[1]), raio]); else console.log('SEM LUGAR', tipo, id, raio); } console.log('monumentos', JSON.stringify(json.monumentos)); }
fs.writeFileSync(new URL('egito.json', out), JSON.stringify(json));

// ---------- texturas ----------
const W = 4096, H = Math.round(W * BH / BW), Z = W / BW;
const mk = () => { const c = createCanvas(W, H); return [c, c.getContext('2d')]; };
const trace = (c, polys) => { c.beginPath(); for (const p of polys) for (const r of p) { r.forEach(([x, z], i) => c[i ? 'lineTo' : 'moveTo']((x + BW / 2) * Z, (z + BH / 2) * Z)); c.closePath(); } };
const near = ['Libya', 'Sudan', 'Israel', 'Palestine', 'Jordan', 'Saudi Arabia', 'Cyprus', 'Chad', 'Lebanon', 'Syria', 'Eritrea'].flatMap((n) => { try { return proj(geo(n)); } catch { console.warn('sem', n); return []; } });
const [mc, m] = mk(); m.fillStyle = '#000'; m.fillRect(0, 0, W, H); m.fillStyle = '#f00'; trace(m, near); m.fill('evenodd'); m.fillStyle = '#fff'; for (const p of EG) { trace(m, [p]); m.fill('evenodd'); }
const mask = m.getImageData(0, 0, W, H).data; // branco = Egito, vermelho = vizinhos
const [bc, b] = mk(); b.fillStyle = '#000'; b.fillRect(0, 0, W, H); for (const [r, a] of [[60, .5], [22, .5], [8, .6]]) { b.filter = `blur(${r}px)`; b.globalAlpha = a; b.globalCompositeOperation = 'lighter'; b.drawImage(mc, 0, 0); } const shal = b.getImageData(0, 0, W, H).data;
const NILO = NILO_G.map((l) => l.map(px).map(([x, z]) => [(x + BW / 2) * Z, (z + BH / 2) * Z]));
const curve = (c, l) => { c.beginPath(); c.moveTo(...l[0]); for (let i = 1; i < l.length - 1; i++) c.quadraticCurveTo(...l[i], (l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2); c.lineTo(...l.at(-1)); c.stroke(); };
const [vc, v] = mk(); v.fillStyle = '#000'; v.fillRect(0, 0, W, H); v.strokeStyle = v.fillStyle = '#fff'; v.lineCap = v.lineJoin = 'round'; v.filter = 'blur(12px)'; v.lineWidth = 70; for (const l of NILO) curve(v, l);
v.filter = 'blur(26px)'; v.beginPath(); [[31.12, 30.05], [30.1, 30.75], [29.95, 31.2], [30.4, 31.55], [31.1, 31.65], [31.9, 31.55], [32.2, 31.2], [31.95, 30.6]].map(px).forEach(([x, z], i) => v[i ? 'lineTo' : 'moveTo']((x + BW / 2) * Z, (z + BH / 2) * Z)); v.fill(); { const [x, z] = px([30.6, 29.35]); v.beginPath(); v.arc((x + BW / 2) * Z, (z + BH / 2) * Z, 80, 0, 7); v.fill(); } for (const o of [[25.5, 29.2], [28.9, 28.35], [28, 27.05], [29, 25.5], [30.55, 25.4]]) { const [x, z] = px(o); v.beginPath(); v.arc((x + BW / 2) * Z, (z + BH / 2) * Z, 26, 0, 7); v.fill(); }
const verde = v.getImageData(0, 0, W, H).data;
const [kc, kx] = mk(); kx.fillStyle = '#000'; kx.fillRect(0, 0, W, H); kx.strokeStyle = '#fff'; kx.lineCap = kx.lineJoin = 'round'; kx.filter = 'blur(20px)'; kx.lineWidth = 170; curve(kx, NILO[0]); const vale = kx.getImageData(0, 0, W, H).data; // vale cavado entre penhascos
const G = new Float32Array(65536).map((_, i) => hash(i % 256, (i / 256) | 0)), vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const k = (a, c) => G[((c & 255) << 8) | (a & 255)], a = k(xi, yi), c = k(xi + 1, yi), d = k(xi, yi + 1), e = k(xi + 1, yi + 1); return a + (c - a) * fx + (d - a) * fy + (a - c - d + e) * fx * fy; };
const fbm = (x, y, o) => { let r = 0, a = .5; for (let i = 0; i < o; i++) { r += a * vn(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return r; }, ridged = (x, y, o) => { let r = 0, a = .55; for (let i = 0; i < o; i++) { r += a * (1 - Math.abs(2 * vn(x, y) - 1)); x = x * 2.1 + 5; y = y * 2.1 + 31; a *= .5; } return r; };
const ss = (a, c, t) => { t = Math.max(0, Math.min(1, (t - a) / (c - a))); return t * t * (3 - 2 * t); }, mix = (a, c, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t]; };
const lo = Float32Array.from({ length: W }, (_, i) => X.inv((i + .5) / Z)), la = Float32Array.from({ length: H }, (_, j) => Y.inv(BH - (j + .5) / Z));
const sd = (x, y, l) => { let r = 9; for (let i = 1; i < l.length; i++) { const [a, c] = l[i - 1], dx = l[i][0] - a, dy = l[i][1] - c, t = Math.max(0, Math.min(1, ((x - a) * dx + (y - c) * dy) / (dx * dx + dy * dy))); r = Math.min(r, Math.hypot(x - a - t * dx, y - c - t * dy)); } return r; };
const MONT = [[[[32.4, 29], [33, 27.6], [33.6, 26.3], [34.2, 25], [34.9, 23.6], [35.6, 22.4]], .55, 1], [[[33.8, 28.2], [33.9, 29]], .4, 1.1], [[[25.5, 23.6], [26, 23.1]], .6, .75]];
const hg = new Float32Array(W * H), duna = new Float32Array(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y * W + x; if (!mask[k * 4]) continue; let r = 0; if (lo[x] > 30.6 || (la[y] < 25.3 && lo[x] < 27.8)) for (const [l, w, h] of MONT) { const d = sd(lo[x], la[y], l) / w; if (d < 2.5) r = Math.max(r, h * Math.exp(-d * d)); }
  const dn = Math.exp(-(((lo[x] - 25.9) / 1.5) ** 2 + ((la[y] - 27.2) / 2.2) ** 2)); duna[k] = dn;
  const larg = fbm(x / 210 + 3, y / 210, 3), f = (x * .92 + y * .38 + 150 * fbm(x / 230, y / 230, 3)) / 40, u = f - Math.floor(f), crista = (u < .72 ? u / .72 : (1 - u) / .28) ** 1.35, forca = Math.max(dn * .62, ss(.5, .7, larg) * .16) * (1 - ss(.02, .3, r)) * (lo[x] < 31.5 ? 1 : .35); // dunas: subida suave, descida em pé
  const pen = ss(.1, .95, 1 - vale[k * 4] / 255 + (fbm(x / 26, y / 26, 4) - .5) * .5);
  hg[k] = .26 * fbm(x / 110, y / 110, 6) + r * (ridged(x / 85, y / 85, 6) * .95 + .2 * fbm(x / 18, y / 18, 3)) + forca * crista * .2 + pen * .16 * ss(31, 27, la[y]) + .02 * vn(x / 5, y / 5); }
const img = m.createImageData(W, H), D = img.data;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y * W + x; let c;
  if (mask[k * 4]) { const n = fbm(x / 34 + 50, y / 34, 4), h = hg[k], eg = mask[k * 4 + 1] > 128; c = mix([198, 160, 98], [226, 192, 130], n * 1.5 - .2); c = mix(c, [178, 128, 78], ss(.45, .75, fbm(x / 150 + 9, y / 150, 3)) * .6); c = mix(c, [232, 200, 138], duna[k] * .7);
    const qa = Math.exp(-(((lo[x] - 27.4) / 1) ** 2 + ((la[y] - 29.7) / .5) ** 2)); c = mix(c, [176, 150, 112], qa * .6); c = mix(c, mix([150, 104, 70], [116, 82, 64], fbm(x / 40, y / 40, 3) * 1.4 - .2), ss(.5, .85, h) * .8);
    const gv = ss(.3, .55, verde[k * 4] / 255 + (n - .5) * .5) * (eg ? 1 : 0);
    if (gv > 0) { // lavouras em talhões: trigo, linho, terra molhada
      const wx = x + 22 * fbm(x / 60, y / 60, 2), wy = y + 22 * fbm(x / 60 + 9, y / 60, 2), gx = (wx * .86 + wy * .5) / 17, gy = (wy * .86 - wx * .5) / 11, q = hash(Math.floor(gx), Math.floor(gy)), bx = Math.min(gx - Math.floor(gx), 1 - gx + Math.floor(gx)) * 17, by = Math.min(gy - Math.floor(gy), 1 - gy + Math.floor(gy)) * 11;
      let v2 = q < .5 ? mix([58, 92, 38], [84, 118, 46], q * 2) : q < .76 ? mix([104, 128, 54], [128, 138, 62], (q - .5) * 4) : q < .9 ? [168, 148, 72] : [98, 76, 48]; v2 = mix(v2, [44, 66, 32], 1 - ss(.2, 1.7, Math.min(bx, by))); c = mix(c, v2, gv); }
    if (!eg) c = mix(c, [120, 100, 74], .42);
    const e = (o) => (hg[k + o] || h) - (hg[k - o] || h), gr = (e(1) + e(W)) * -11 + (e(4) + e(4 * W)) * -2.6, sh = Math.max(.42, Math.min(1.42, 1 + gr * (1 - gv * .75))) * (.95 + vn(x / 2.6, y / 2.6) * .1), fr = sh < 1 ? (1 - sh) * .5 : 0; c = [c[0] * sh, c[1] * (sh + fr * .06), c[2] * (sh + fr * .22)]; // sombra levemente fria
  } else { const s = shal[k * 4] / 255, n = fbm(x / 130, y / 130, 4); c = mix([9, 42, 64], [14, 66, 90], n * 1.5 - .25); c = mix(c, [28, 124, 136], ss(.12, .62, s)); c = mix(c, [110, 196, 184], ss(.62, 1.05, s) * .7); }
  D[k * 4] = c[0]; D[k * 4 + 1] = c[1]; D[k * 4 + 2] = c[2]; D[k * 4 + 3] = 255; }
const [tc, t] = mk(); t.putImageData(img, 0, 0); t.save(); trace(t, EG); t.clip('evenodd'); t.lineCap = t.lineJoin = 'round'; for (const [w, c] of [[30, 'rgba(38,58,30,.55)'], [23, '#2c5f5c'], [18, '#22637d'], [9, '#2f7a94']]) { t.strokeStyle = c; t.lineWidth = w; for (const l of NILO) curve(t, l); } { const [x, z] = px([30.6, 29.47]); t.fillStyle = '#22637d'; t.beginPath(); t.ellipse((x + BW / 2) * Z, (z + BH / 2) * Z, 40, 12, 0, 0, 7); t.fill(); } t.restore();
t.lineJoin = 'round'; for (const id of IDS) { trace(t, terr[id].polys); t.strokeStyle = 'rgba(46,28,14,.72)'; t.lineWidth = 5; t.stroke(); }
fs.writeFileSync(new URL('egito.jpg', out), tc.toBuffer('image/jpeg', 84));
const [ec, e] = mk(); e.fillStyle = '#000'; e.fillRect(0, 0, W, H); for (const id of IDS) { e.save(); trace(e, terr[id].polys); e.clip('evenodd'); e.strokeStyle = '#fff'; e.lineJoin = 'round'; for (const [w, a] of [[46, .1], [36, .13], [27, .16], [18, .22], [10, .4]]) { e.globalAlpha = a; e.lineWidth = w; trace(e, terr[id].polys); e.stroke(); } e.restore(); }
const e2 = createCanvas(W / 2, H / 2 | 0); e2.getContext('2d').drawImage(ec, 0, 0, W / 2, H / 2 | 0); fs.writeFileSync(new URL('egito-borda.jpg', out), e2.toBuffer('image/jpeg', 85));
// prévia para conferência
const pv = createCanvas(1600, Math.round(1600 * BH / BW)), p = pv.getContext('2d'), q = 1600 / BW, at = ([x, z]) => [(x + BW / 2) * q, (z + BH / 2) * q]; p.drawImage(tc, 0, 0, pv.width, pv.height);
const cc = { delta: '#40b050', medio: '#e0b030', alto: '#c04040', oeste: '#c07030', vermelho: '#a050c0', sinai: '#4070e0' }; for (const r in REG) for (const id of REG[r].split(' ')) { p.save(); p.scale(1600 / W, 1600 / W); trace(p, terr[id].polys); p.fillStyle = cc[r] + '55'; p.fill('evenodd'); p.restore(); }
p.strokeStyle = '#fff'; for (const l of LINKS) { const [a, b2] = l.split('-'); p.beginPath(); p.moveTo(...at(terr[a].anchor)); p.lineTo(...at(terr[b2].anchor)); p.stroke(); } p.fillStyle = '#fff'; p.font = 'bold 13px Arial'; for (const id of IDS) { const [x, y] = at(terr[id].anchor); p.fillText(id, x - 20, y - 8); }
if (process.argv[2]) fs.writeFileSync(process.argv[2], pv.toBuffer('image/png'));

{ const mi = createCanvas(640, 308), x = mi.getContext('2d'); x.drawImage(tc, 0, 0, 640, 308); fs.writeFileSync(new URL('mini-egito.jpg', out), mi.toBuffer('image/jpeg', 84)); }

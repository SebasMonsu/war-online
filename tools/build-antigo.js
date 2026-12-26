// Gera o tabuleiro do Mundo Antigo (public/assets/antigo.*): Europa, África, Ásia e Austrália no tempo das pirâmides (por volta de 2550 a.C.), sem a América.
// Costas do Natural Earth (domínio público). As divisas são do jogo: cada território é a região em volta de um lugar da época.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import * as topo from 'topojson-client';
import pcMod from 'polygon-clipping';
import polylabelMod from 'polylabel';
import { createCanvas } from '@napi-rs/canvas';
const pc = pcMod.default ?? pcMod, polylabel = polylabelMod.default ?? polylabelMod;
const world = createRequire(import.meta.url)('world-atlas/land-50m.json'), out = new URL('../public/assets/', import.meta.url);
const BW = 160, BH = 77.05; // mesmo tamanho do mapa-múndi: mesa, câmera e luz não mudam

// ---------- projeção: delta do Nilo ampliado ----------
const table = (stops, size) => { const a = stops[0][0], b = stops.at(-1)[0], N = 2000, h = (b - a) / N, t = [0]; const d = (v) => { for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) { const [x0, y0] = stops[i - 1], [x1, y1] = stops[i]; let k = (v - x0) / (x1 - x0); k = k * k * (3 - 2 * k); return y0 + (y1 - y0) * k; } return stops.at(-1)[1]; }; for (let i = 0; i < N; i++) t.push(t.at(-1) + d(a + (i + .5) * h) * h); const s = size / t.at(-1);
  return { to: (v) => { const f = Math.max(0, Math.min(N - 1e-6, (v - a) / h)), i = f | 0; return (t[i] + (t[i + 1] - t[i]) * (f - i)) * s; }, inv: (q) => { q /= s; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; t[m] <= q ? (lo = m) : (hi = m); } return a + (lo + (q - t[lo]) / (t[hi] - t[lo])) * h; } }; };
const X = table([[-19, .7], [-6, 1.05], [14, 1.35], [23, 1.9], [28, 3.1], [35, 3], [40, 1.8], [48, 1.35], [68, 1], [110, .85], [128, .9], [138, 1.3], [146, .6], [179.9, .32]], BW), Y = table([[-41, .5], [-20, .62], [0, .75], [14, 1.05], [23, 2.4], [31, 3], [38, 1.9], [44, 1.7], [55, 1.45], [66, .8], [78, .4]], BH);
const px = ([lo, la]) => [X.to(lo) - BW / 2, BH / 2 - Y.to(la)];

// ---------- lugares ----------
const S = { albion: [-2.5, 53], escandinavia: [16, 62.5], galia: [1.5, 47.3], iberia: [-4.5, 40], germania: [12, 51.5], italia: [12.8, 43], egeu: [22.2, 41], estepes: [36, 51],
  libia: [17, 28.5], siwa: [25.3, 27.8], menfis: [31, 29.8], tebas: [32.2, 25.3], nubia: [31, 19.5], sinai: [35.2, 29.4],
  atlas: [-2, 33], saara: [5, 24.5], sahel: [2, 13], congo: [20, -1], punt: [43.5, 8.5], grandes_lagos: [35, -8], kalahari: [22, -24],
  anatolia: [33.5, 39.3], canaa: [38.3, 34.5], sumeria: [45, 32.5], arabia: [44.5, 23.5], magan: [54.5, 21.5], elam: [53, 32.5],
  harappa: [70.5, 28.5], deca: [77.5, 17], ganges: [85, 25.5], bactria: [66, 39], altai: [84, 49], urais: [60, 57],
  rio_amarelo: [110, 37], yangtze: [111, 27.5], mongolia_a: [104, 47], siberia_a: [115, 62], jomon: [138, 36.8], manchuria: [127, 47], mekong: [102, 17], insulindia: [111, -1.5], australia_a: [134, -24] };
const REG = { a_eu: 'albion escandinavia galia iberia germania italia egeu estepes', a_eg: 'libia siwa menfis tebas nubia sinai', a_af: 'atlas saara sahel congo punt grandes_lagos kalahari', a_op: 'anatolia canaa sumeria arabia magan elam', a_ac: 'harappa deca ganges bactria altai urais', a_eo: 'rio_amarelo yangtze mongolia_a siberia_a jomon manchuria mekong insulindia australia_a' };
const MAIS = { estepes: [[27.5, 56], [46, 51]], atlas: [[8.5, 35]], escandinavia: [[27, 65]], urais: [[49, 58], [66, 65]], saara: [[13, 23]], siberia_a: [[95, 63], [140, 64], [165, 65]], australia_a: [[120, -25], [145, -28], [142, -5]], sahel: [[15, 13]], congo: [[17, -9], [26, -5]], kalahari: [[31, -27]], grandes_lagos: [[46.5, -19], [36, -15]], mekong: [[96, 20], [102, 5]], insulindia: [[101, -1], [122, -2], [122, 12]], arabia: [[43, 18]], anatolia: [[42, 40]], deca: [[80.5, 7.5]], jomon: [[142, 43]], galia: [[7, 48]], altai: [[82, 58]], nubia: [[30, 14], [36, 18.5]], punt: [[48, 8.5], [39.5, 14]], tebas: [[35, 23.5]], albion: [[-3.5, 57], [-7.5, 53.2]] };
const IDS = Object.keys(S), P = Object.fromEntries(IDS.map((i) => [i, px(S[i])])); const SEM = IDS.flatMap((i) => [S[i], ...(MAIS[i] || [])].map((q, k) => [i + (k ? '.' + k : ''), px(q)]));
const SEA = [['albion', 'galia'], ['iberia', 'atlas'], ['egeu', 'anatolia'], ['egeu', 'menfis'], ['italia', 'libia'], ['punt', 'arabia'], ['magan', 'harappa'], ['jomon', 'manchuria'], ['jomon', 'rio_amarelo'], ['mekong', 'insulindia'], ['insulindia', 'australia_a'], ['albion', 'escandinavia'], ['nubia', 'arabia'], ['deca', 'insulindia']];

// ---------- divisas ----------
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const q4 = (p) => p.map((v) => Math.round(v * 1e3) / 1e3);
const rough = (a, b) => { const f = a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]); if (f) [a, b] = [b, a]; let pts = [a, b]; for (let k = 0; k < 4; k++) { const r = [pts[0]]; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], o = (hash(x0 + x1, y0 + y1) - .5) * .15; r.push(q4([(x0 + x1) / 2 - (y1 - y0) * o, (y0 + y1) / 2 + (x1 - x0) * o]), pts[i]); } pts = r; } return f ? pts.reverse() : pts; };
const LIM = [[-90, -50], [90, -50], [90, 50], [-90, 50]]; const cell = (id) => { let c = [[-90, -50], [90, -50], [90, 50], [-90, 50]]; const [ax, ay] = Object.fromEntries(SEM)[id]; for (const [o, [bx, by]] of SEM) { if (o === id) continue; const nx = bx - ax, ny = by - ay, m = (bx * bx + by * by - ax * ax - ay * ay) / 2, f = (p) => p[0] * nx + p[1] * ny - m, r = []; for (let i = 0; i < c.length; i++) { const p = c[i], q = c[(i + 1) % c.length], u = f(p), v = f(q); if (u <= 0) r.push(p); if (u < 0 !== v < 0 && u !== v) { const t = u / (u - v); r.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } c = r; } c = c.map(q4); const o = []; c.forEach((p, i) => o.push(...rough(p, c[(i + 1) % c.length]).slice(0, -1))); return [[...o, o[0]]]; };
const g0 = topo.feature(world, world.objects.land), tudo = (g0.features ?? [g0]).flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)).map((p) => p.map((r) => { let k = 0; return r.map(([x, y], i) => { if (i) { const d = x - r[i - 1][0]; if (d > 180) k -= 360; else if (d < -180) k += 360; } return [x + k, y]; }); })).filter((p) => p[0].every(([, y]) => y > -60)).map((p) => (Math.max(...p[0].map((q) => q[0])) < -100 ? p.map((r) => r.map(([x, y]) => [x + 360, y])) : p));
const JAN = [[[-19, -41], [179.8, -41], [179.8, 77.9], [-19, 77.9], [-19, -41]]], FORA = [[[-19.1, 62.5], [-12, 62.5], [-12, 78], [-19.1, 78], [-19.1, 62.5]]]; // Islândia fica de fora
const dense = (r) => { const o = []; for (let i = 1; i < r.length; i++) { const [a, b] = r[i - 1], [c, d] = r[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / .25)); for (let k = 0; k < n; k++) o.push([a + (c - a) * k / n, b + (d - b) * k / n]); } o.push(r.at(-1)); return o; };
const proj = (ps) => ps.map((p) => p.map((r) => dense(r).map((c) => q4(px(c)))));
const LAGO = [[46.6, 42], [47.5, 45.5], [51, 46.8], [53, 45], [51.5, 43], [53.8, 41], [53.8, 37.2], [50, 37.2], [48.9, 39.5], [46.6, 42]]; // mar Cáspio
const EG = proj(pc.difference(pc.intersection(tudo, JAN), FORA, [LAGO]).filter((p) => p[0].length > 5));
const area = (r) => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]); return s / 2; };
const terr = {};
for (const id of IDS) { const polys = pc.intersection(EG, pc.union(...SEM.filter(([k]) => k.split('.')[0] === id).map(([k]) => [cell(k)]))).map((p) => p.filter((r, i) => !i || Math.abs(area(r)) > .3)).filter((p) => Math.abs(area(p[0])) > .2).sort((a, b) => Math.abs(area(b[0])) - Math.abs(area(a[0]))); terr[id] = { polys }; }
const inRing = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const inT = (x, y, t) => t.polys.some((p) => inRing(x, y, p[0]) && !p.slice(1).some((h) => inRing(x, y, h)));
for (const id of IDS) { const t = terr[id], a = [...polylabel(t.polys[0], .1)]; t.anchor = a.slice(0, 2); t.r = Math.min(...t.polys[0].flatMap((r) => r.map(([x, y]) => Math.hypot(x - a[0], y - a[1])))); }
console.log('mais apertados:', IDS.map((i) => [i, +terr[i].r.toFixed(1)]).sort((a, b) => a[1] - b[1]).slice(0, 10).join(' | '));

// ---------- ligações: quem encosta de verdade ----------
const ds = 0.25, own = new Map(), g = (x, y) => own.get(x + ',' + y); const nx = Math.ceil(BW / ds), ny = Math.ceil(BH / ds);
for (const id of IDS) { const b = terr[id].polys.flatMap((p) => p[0]), x0 = Math.min(...b.map((p) => p[0])), x1 = Math.max(...b.map((p) => p[0])), y0 = Math.min(...b.map((p) => p[1])), y1 = Math.max(...b.map((p) => p[1])); for (let i = Math.floor(x0 / ds); i <= x1 / ds; i++) for (let j = Math.floor(y0 / ds); j <= y1 / ds; j++) if (inT(i * ds, j * ds, terr[id])) own.set(i + ',' + j, id); }
const touch = {}; for (const [k, a] of own) { const [i, j] = k.split(',').map(Number); for (const [u, v] of [[1, 0], [0, 1]]) { const b = g(i + u, j + v); if (b && b !== a) { const l = [a, b].sort().join('-'); touch[l] = (touch[l] || 0) + ds; } } }
const LINKS = Object.entries(touch).filter(([k, n]) => n >= 2 && !['jomon-siberia_a', 'arabia-tebas', 'arabia-grandes_lagos', 'kalahari-nubia'].includes(k)).map(([k]) => k); for (const [a, b] of SEA) { const k = [a, b].sort().join('-'); if (!LINKS.includes(k)) LINKS.push(k); }
const deg = {}; for (const l of LINKS) for (const t of l.split('-')) deg[t] = (deg[t] || 0) + 1;
console.log('ligações', LINKS.length, '| cortadas:', Object.entries(touch).filter(([, n]) => n < 2).map(([k, n]) => k + ':' + n).join(' '), '| graus', JSON.stringify(deg));
console.log('LINKS\n' + LINKS.sort().join(' '));
const r2 = (v) => Array.isArray(v) ? v.map(r2) : Math.round(v * 100) / 100;
const praia = (a, b) => { let m = 1e9, o = null; for (const p of terr[a].polys[0][0]) for (const q of terr[b].polys.slice(0, a === 'mekong' ? 3 : 1).flatMap((x) => x[0])) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]) + .35 * (Math.hypot(p[0] - terr[a].anchor[0], p[1] - terr[a].anchor[1]) + Math.hypot(q[0] - terr[b].anchor[0], q[1] - terr[b].anchor[1])); if (d < m) { m = d; o = [p, q]; } } return o; };
const sea = {}; for (const l of SEA) { const [a, b] = [...l].sort(); sea[a + '-' + b] = praia(a, b); }
const json = { w: BW, h: BH, terr: {}, sea: Object.fromEntries(Object.entries(sea).map(([k, v]) => [k, r2(v)])) }; for (const id of IDS) json.terr[id] = { anchor: r2(terr[id].anchor), polys: terr[id].polys.map((p) => p.map((r) => r2(r).flat())) };
const NILO_G = [[[31.25, 21.2], [31.3, 22], [31.7, 22.45], [32.4, 22.8], [32.85, 23.4], [32.9, 24.1], [32.93, 24.6], [32.85, 25], [32.55, 25.3], [32.65, 25.75], [32.75, 26.15], [32.3, 26.05], [31.9, 26.25], [31.7, 26.55], [31.2, 27.15], [30.9, 27.6], [30.75, 28.1], [30.85, 28.6], [31.1, 29.05], [31.25, 29.6], [31.22, 30.05], [31.12, 30.2]], [[31.12, 30.2], [30.85, 30.45], [30.78, 30.8], [30.6, 31.1], [30.38, 31.5]], [[31.12, 30.2], [31.25, 30.45], [31.25, 30.85], [31.55, 31.1], [31.83, 31.52]]];
{ // curva do Nilo (a mesma da pintura) e monumentos, cada um no lugar livre mais perto do verdadeiro
  const suave = (l) => { const o = [l[0]]; for (let i = 1; i < l.length - 1; i++) { const a = o.at(-1), b = l[i], c = i === l.length - 2 ? l[i + 1] : [(l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2]; for (let k = 1; k <= 5; k++) { const t = k / 5, u = 1 - t; o.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]); } } return o; };
  json.nilo = NILO_G.map((l) => r2(suave(l.map(px)).filter(([x, z]) => IDS.some((i) => inT(x, z, terr[i])))));
  json.nilo = json.nilo.slice(0, 1); const rio = json.nilo.flat(), segs = (t) => t.polys.flatMap((p) => p).flatMap((r) => r.slice(1).map((q, i) => [r[i], q])), dl = (x, y, [[a, b], [c, d]]) => { const dx = c - a, dy = d - b, k = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a - k * dx, y - b - k * dy); };
  json.monumentos = []; for (const [tipo, id, lugar, raio] of [['obra', 'menfis', [30.2, 29.6], 1.9], ['obra2', 'menfis', [29.5, 28.6], 1.2], ['degraus', 'menfis', [32, 28.6], 1], ['templo', 'tebas', [33.4, 25.3], 1.2], ['zigurate', 'sumeria', [46, 31.5], 1.4], ['pedras', 'albion', [-2, 51.5], .75]]) {
    const t = terr[id], [ax, ay] = t.anchor, [mx, my] = px(lugar), sg = segs(t); let best = null, bs = 1e9;
    for (let x = ax - 9; x < ax + 9; x += .25) for (let y = ay - 9; y < ay + 9; y += .25) { if (!inT(x, y, t)) continue; const f = Math.min(...sg.map((q) => dl(x, y, q))), da = Math.hypot(x - ax, y - ay), dr = Math.min(...rio.map((q) => Math.hypot(q[0] - x, q[1] - y))), dm = Math.min(99, ...json.monumentos.map((q) => Math.hypot(q[1] - x, q[2] - y) - q[3])); if (f < raio * (id === 'albion' ? .5 : .7) || da < raio + (id === 'albion' ? .75 : 1.15) || dr < raio + .5 || dm < raio * .85) continue; const s = Math.hypot(x - mx, y - my); if (s < bs) { bs = s; best = [x, y]; } }
    if (best) json.monumentos.push([tipo, r2(best[0]), r2(best[1]), raio]); else console.log('SEM LUGAR', tipo, id, raio); } console.log('monumentos', JSON.stringify(json.monumentos)); }
const FIM = {"siwa": "siwa_a", "congo": "congo_a"}, nf = (k) => FIM[k] ?? k; // nomes já usados nos outros mapas ganham “_a”
json.terr = Object.fromEntries(Object.entries(json.terr).map(([k, v]) => [nf(k), v])); json.sea = Object.fromEntries(Object.entries(json.sea).map(([k, v]) => { const [a, b] = k.split('-').map(nf); return a < b ? [a + '-' + b, v] : [b + '-' + a, [...v].reverse()]; }));
fs.writeFileSync(new URL('antigo.json', out), JSON.stringify(json));

// ---------- texturas ----------
const W = 4096, H = Math.round(W * BH / BW), Z = W / BW;
const mk = () => { const c = createCanvas(W, H); return [c, c.getContext('2d')]; };
const trace = (c, polys) => { c.beginPath(); for (const p of polys) for (const r of p) { r.forEach(([x, z], i) => c[i ? 'lineTo' : 'moveTo']((x + BW / 2) * Z, (z + BH / 2) * Z)); c.closePath(); } };
const near = [];
const [mc, m] = mk(); m.fillStyle = '#000'; m.fillRect(0, 0, W, H); m.fillStyle = '#f00'; trace(m, near); m.fill('evenodd'); m.fillStyle = '#fff'; for (const p of EG) { trace(m, [p]); m.fill('evenodd'); }
const mask = m.getImageData(0, 0, W, H).data; // branco = Egito, vermelho = vizinhos
const [bc, b] = mk(); b.fillStyle = '#000'; b.fillRect(0, 0, W, H); for (const [r, a] of [[60, .5], [22, .5], [8, .6]]) { b.filter = `blur(${r}px)`; b.globalAlpha = a; b.globalCompositeOperation = 'lighter'; b.drawImage(mc, 0, 0); } const shal = b.getImageData(0, 0, W, H).data;
const NILO = NILO_G.map((l) => l.map(px).map(([x, z]) => [(x + BW / 2) * Z, (z + BH / 2) * Z]));
const RIOS = [[[39, 37.5], [40.5, 35.2], [43, 33.5], [45, 32], [48, 30.2]], [[42, 37.3], [43.5, 35], [44.8, 33], [47.3, 31]], [[74, 34], [71.5, 30], [68.5, 27], [67.6, 24.2]], [[78, 29.5], [82, 25.8], [88, 24.5], [90, 22.8]], [[102, 36], [107, 39.8], [110.5, 38], [111, 35], [117, 37]], [[100, 28], [106, 29.6], [112, 30], [120.5, 31.8]]].map((l) => l.map(px).map(([x, z]) => [(x + BW / 2) * Z, (z + BH / 2) * Z]));
const curve = (c, l) => { c.beginPath(); c.moveTo(...l[0]); for (let i = 1; i < l.length - 1; i++) c.quadraticCurveTo(...l[i], (l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2); c.lineTo(...l.at(-1)); c.stroke(); };
const [vc, v] = mk(); v.fillStyle = '#000'; v.fillRect(0, 0, W, H); v.strokeStyle = v.fillStyle = '#fff'; v.lineCap = v.lineJoin = 'round'; v.filter = 'blur(12px)'; v.lineWidth = 70; for (const l of NILO) curve(v, l);
v.filter = 'blur(9px)'; { const [x, z] = px([31.2, 31]); v.beginPath(); v.ellipse((x + BW / 2) * Z, (z + BH / 2) * Z, 62, 42, 0, 0, 7); v.fill(); } v.lineWidth = 34; for (const l of RIOS) curve(v, l); // rios que alimentavam as primeiras cidades
const verde = v.getImageData(0, 0, W, H).data;
const [kc, kx] = mk(); kx.fillStyle = '#000'; kx.fillRect(0, 0, W, H); kx.strokeStyle = '#fff'; kx.lineCap = kx.lineJoin = 'round'; kx.filter = 'blur(20px)'; kx.lineWidth = 170;  const vale = kx.getImageData(0, 0, W, H).data; // vale cavado entre penhascos
const G = new Float32Array(65536).map((_, i) => hash(i % 256, (i / 256) | 0)), vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const k = (a, c) => G[((c & 255) << 8) | (a & 255)], a = k(xi, yi), c = k(xi + 1, yi), d = k(xi, yi + 1), e = k(xi + 1, yi + 1); return a + (c - a) * fx + (d - a) * fy + (a - c - d + e) * fx * fy; };
const fbm = (x, y, o) => { let r = 0, a = .5; for (let i = 0; i < o; i++) { r += a * vn(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return r; }, ridged = (x, y, o) => { let r = 0, a = .55; for (let i = 0; i < o; i++) { r += a * (1 - Math.abs(2 * vn(x, y) - 1)); x = x * 2.1 + 5; y = y * 2.1 + 31; a *= .5; } return r; };
const ss = (a, c, t) => { t = Math.max(0, Math.min(1, (t - a) / (c - a))); return t * t * (3 - 2 * t); }, mix = (a, c, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, a[2] + (c[2] - a[2]) * t]; };
const lo = Float32Array.from({ length: W }, (_, i) => X.inv((i + .5) / Z)), la = Float32Array.from({ length: H }, (_, j) => Y.inv(BH - (j + .5) / Z));
const sd = (x, y, l) => { let r = 9; for (let i = 1; i < l.length; i++) { const [a, c] = l[i - 1], dx = l[i][0] - a, dy = l[i][1] - c, t = Math.max(0, Math.min(1, ((x - a) * dx + (y - c) * dy) / (dx * dx + dy * dy))); r = Math.min(r, Math.hypot(x - a - t * dx, y - c - t * dy)); } return r; };
const MONT = [[[[-9, 31], [-4, 33], [6, 35.5]], 1, .8], [[[-1, 42.7], [2, 42.5]], .6, .7], [[[6, 44.5], [8, 46.3], [15, 47]], 1, 1.1], [[[19, 49], [25, 47.5], [26, 45.5], [22, 45]], .8, .7], [[[6.5, 60], [10, 63], [17, 67.5], [22, 69.5]], 1.3, .9], [[[38, 43.7], [44, 42.5], [48, 41]], .7, 1.1], [[[30, 37], [36, 37.8], [42, 38.6]], 1, .7], [[[44, 37.5], [48, 33.5], [53, 29.5]], 1.2, .9], [[[60, 67], [59, 60], [58.5, 53]], 1.2, .7], [[[36, 14], [39, 10], [38, 7]], 1.8, .8], [[[35, 0], [30, -2], [34, -9]], 1.2, .6], [[[42, 16], [44, 14], [40, 21]], .8, .7],
  [[[66, 34.5], [72, 36.5], [78, 33], [84, 28.8], [92, 28.3], [97, 28]], 1.7, 1.5], [[[72, 39.5], [79, 42], [88, 43.5]], 1.5, 1.2], [[[80, 35.5], [90, 35.5], [100, 33.5]], 3.2, .9], [[[85, 50], [92, 50.5], [100, 51.5]], 1.6, .9], [[[110, 55], [120, 57], [130, 59]], 2.5, .6], [[[128, 66], [138, 64], [150, 63], [162, 66]], 2.6, .75], [[[136, 35.5], [138.5, 36.5], [140.5, 39.5]], .6, .9], [[[100, 26], [101, 21], [104, 18]], 1.4, .6], [[[137, -4], [141, -5]], 1.1, .8], [[[147, -20], [151, -28], [147, -36]], 1.1, .5], [[[27, -30], [30, -27]], 1.2, .6]];
const hg = new Float32Array(W * H), duna = new Float32Array(W * H);
const G2 = (lx, ly, a, b, sa, sb) => Math.exp(-(((lx - a) / sa) ** 2 + ((ly - b) / sb) ** 2)), seco = new Float32Array(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y * W + x; if (!mask[k * 4]) continue; const lx = lo[x], ly = la[y]; let r = 0; for (const [l, w, h] of MONT) { if (Math.abs(lx - l[0][0]) > 40) continue; const d = sd(lx, ly, l) / w; if (d < 2.5) r = Math.max(r, h * Math.exp(-d * d)); }
  const br = (fbm(x / 60 + 3, y / 60, 4) - .47) * .8, S1 = ss(12.5, 19.5, ly + br * 11) * ss(35, 29.5, ly - br * 12) * ss(37.5, 35.5, lx), S2 = ss(34, 37, lx) * ss(60, 57, lx) * ss(13, 16, ly) * ss(36, 30.5, ly - br * 12), S3 = Math.max(G2(lx, ly, 57, 32, 6, 4), G2(lx, ly, 60, 41, 7, 4), G2(lx, ly, 71, 27, 3.5, 3) * .8), S4 = Math.max(G2(lx, ly, 84, 39.5, 8, 3), G2(lx, ly, 103, 42.5, 9, 3.4)), S5 = Math.max(G2(lx, ly, 21, -25, 6, 6) * .9, G2(lx, ly, 131, -25, 12, 6.5) * 1.15), S6 = G2(lx, ly, 48, 7, 4.5, 4) * .8;
  const sc = seco[k] = ss(.35, .7, Math.max(S1, S2, S3, S4, S5, S6) * 1.05 + br * .55), f = (x * .92 + y * .38 + 150 * fbm(x / 230, y / 230, 3)) / 26, u = f - Math.floor(f), crista = (u < .72 ? u / .72 : (1 - u) / .28) ** 1.35; duna[k] = Math.max(S1, S2) * ss(.48, .66, fbm(x / 160 + 3, y / 160, 3)) * (1 - ss(.02, .3, r));
  hg[k] = .22 * fbm(x / 70, y / 70, 6) + r * (ridged(x / 46, y / 46, 6) * .9 + .15 * fbm(x / 12, y / 12, 3)) + duna[k] * crista * .055 + .015 * vn(x / 5, y / 5); }
const img = m.createImageData(W, H), D = img.data;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y * W + x; let c;
  if (mask[k * 4]) { const n = fbm(x / 34 + 50, y / 34, 4), n2 = fbm(x / 120 + 9, y / 120, 4), h = hg[k], ly = la[y], lx = lo[x], sc = seco[k];
    const trop = ss(18, 5, Math.abs(ly + (n2 - .5) * 14)) , frio = ss(56, 66, ly + (n - .5) * 8), tund = ss(66, 71, ly + (n - .5) * 5), estepe = ss(44, 48, ly) * ss(54, 50, ly) * ss(26, 34, lx);
    c = mix([92, 118, 54], [128, 142, 72], n * 1.5 - .25); c = mix(c, mix([44, 86, 38], [70, 112, 48], n * 1.4 - .2), trop * .9); c = mix(c, [62, 92, 50], ss(.45, .62, n2) * .55 * (1 - trop)); c = mix(c, [154, 150, 88], estepe * .6); c = mix(c, mix([48, 76, 50], [66, 92, 58], n), frio * .85); c = mix(c, mix([128, 134, 112], [214, 220, 222], ss(.4, .65, n2)), tund * .85);
    c = mix(c, mix([196, 160, 100], [226, 194, 134], n * 1.5 - .2), sc); c = mix(c, [178, 128, 78], sc * ss(.5, .75, n2) * .5); const alt = ss(.42, .8, h); c = mix(c, mix([124, 104, 80], [98, 80, 66], n), alt * .6); c = mix(c, [240, 243, 246], ss(.85, 1.15, h + (ly > 27 ? .12 : -.25) + (ly > 55 ? .12 : 0)) * .92);
    const gv = ss(.25, .55, verde[k * 4] / 255 + (n - .5) * .5) * ss(.05, .5, sc + .25); if (gv > 0) c = mix(c, mix([58, 96, 40], [104, 132, 56], n * 1.4 - .2), gv);
    const e = (o) => (hg[k + o] || h) - (hg[k - o] || h), gr = (e(1) + e(W)) * -11 + (e(4) + e(4 * W)) * -2.6, sh = Math.max(.42, Math.min(1.42, 1 + gr * (1 - gv * .75))) * (.95 + vn(x / 2.6, y / 2.6) * .1), fr = sh < 1 ? (1 - sh) * .5 : 0; c = [c[0] * sh, c[1] * (sh + fr * .06), c[2] * (sh + fr * .22)];
  } else { const s = shal[k * 4] / 255, n = fbm(x / 130, y / 130, 4); c = mix([9, 42, 64], [14, 66, 90], n * 1.5 - .25); c = mix(c, [28, 124, 136], ss(.12, .62, s)); c = mix(c, [110, 196, 184], ss(.62, 1.05, s) * .7); }
  D[k * 4] = c[0]; D[k * 4 + 1] = c[1]; D[k * 4 + 2] = c[2]; D[k * 4 + 3] = 255; }
const [tc, t] = mk(); t.putImageData(img, 0, 0); t.save(); trace(t, EG); t.clip('evenodd'); t.lineCap = t.lineJoin = 'round'; for (const [w, c] of [[10, 'rgba(30,60,50,.5)'], [6, '#2a7090']]) { t.strokeStyle = c; t.lineWidth = w; for (const l of RIOS) curve(t, l); } for (const [w, c] of [[20, 'rgba(38,58,30,.55)'], [14, '#2c5f5c'], [11, '#22637d'], [5, '#2f7a94']]) { t.strokeStyle = c; t.lineWidth = w; for (const l of NILO) curve(t, l); } t.restore();
t.lineJoin = 'round'; for (const id of IDS) { trace(t, terr[id].polys); t.strokeStyle = 'rgba(46,28,14,.72)'; t.lineWidth = 5; t.stroke(); }
fs.writeFileSync(new URL('antigo.jpg', out), tc.toBuffer('image/jpeg', 84));
const [ec, e] = mk(); e.fillStyle = '#000'; e.fillRect(0, 0, W, H); for (const id of IDS) { e.save(); trace(e, terr[id].polys); e.clip('evenodd'); e.strokeStyle = '#fff'; e.lineJoin = 'round'; for (const [w, a] of [[46, .1], [36, .13], [27, .16], [18, .22], [10, .4]]) { e.globalAlpha = a; e.lineWidth = w; trace(e, terr[id].polys); e.stroke(); } e.restore(); }
const e2 = createCanvas(W / 2, H / 2 | 0); e2.getContext('2d').drawImage(ec, 0, 0, W / 2, H / 2 | 0); fs.writeFileSync(new URL('antigo-borda.jpg', out), e2.toBuffer('image/jpeg', 85));
// prévia para conferência
const pv = createCanvas(1600, Math.round(1600 * BH / BW)), p = pv.getContext('2d'), q = 1600 / BW, at = ([x, z]) => [(x + BW / 2) * q, (z + BH / 2) * q]; p.drawImage(tc, 0, 0, pv.width, pv.height);
const cc = { a_eu: '#4070e0', a_eg: '#e0b030', a_af: '#c07030', a_op: '#c04040', a_ac: '#a050c0', a_eo: '#40b050' }; for (const r in REG) for (const id of REG[r].split(' ')) { p.save(); p.scale(1600 / W, 1600 / W); trace(p, terr[id].polys); p.fillStyle = cc[r] + '55'; p.fill('evenodd'); p.restore(); }
p.strokeStyle = '#fff'; for (const l of LINKS) { const [a, b2] = l.split('-'); p.beginPath(); p.moveTo(...at(terr[a].anchor)); p.lineTo(...at(terr[b2].anchor)); p.stroke(); } p.fillStyle = '#fff'; p.font = 'bold 13px Arial'; for (const id of IDS) { const [x, y] = at(terr[id].anchor); p.fillText(id, x - 20, y - 8); }
if (process.argv[2]) fs.writeFileSync(process.argv[2], pv.toBuffer('image/png'));

{ const mi = createCanvas(640, 308), x = mi.getContext('2d'); x.drawImage(tc, 0, 0, 640, 308); fs.writeFileSync(new URL('mini-antigo.jpg', out), mi.toBuffer('image/jpeg', 84)); }

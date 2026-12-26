// Robô: devolve UMA ação por chamada para o jogador da vez. Níveis: fácil (joga pouco e ao acaso), médio e difícil (calcula as chances e ataca o caminho inteiro).
import { MALVINAS, NEIGH, TERR, CONTINENTS, contTerrs } from './map.js';
import { findTrade } from './engine.js';

/** Quanto interessa ao jogador i conquistar/segurar o território t. */
function want(g, i, t) {
  const o = g.objOf(i), c = TERR[t].cont, ts = contTerrs(c), have = ts.filter((x) => g.t[x].o === i).length;
  let v = (have / ts.length) * (4 + CONTINENTS[c].bonus / 2);
  const pressa = 1 + Math.min(4, Math.max(0, g.round - 15) / 12); // partida longa: cada vez mais atrás da própria missão
  if (o.k === 'cont' && o.c.includes(c)) v += 5 * pressa;
  else if (o.extra && have >= ts.length / 2) v += 2 * pressa;
  if (o.k === 'kill' && g.t[t].o === o.who) v += 6 * pressa;
  if (t === MALVINAS.ownerOf) v += 1.2; // vem com as Malvinas
  const own = g.t[t].o;
  if (own !== i) { if (g.owns(own, c)) v += 3; if (g.land(own).length <= 3) v += 3; }
  return v;
}
const foes = (g, i, t) => NEIGH[t].filter((x) => g.t[x].o !== i);

export const NIVEIS = ['facil', 'medio', 'dificil'];
export function botAction(g, mem = {}, nivel = 'medio') {
  return nivel === 'facil' ? facil(g, mem) : nivel === 'dificil' ? dificil(g, mem) : medio(g, mem);
}

/** Fácil: põe a tropa em qualquer fronteira e só ataca de vez em quando, com muita sobra. */
function facil(g, mem) {
  const i = g.turn;
  if (g.pending) return { a: 'occupy', n: 1 };
  if (g.phase === 'reinforce') {
    const tr = g.p[i].cards.length >= 5 && findTrade(g.p[i].cards); if (tr) return { a: 'trade', cards: tr };
    if (!g.left()) return { a: 'next' };
    const c = Object.keys(g.pool).find((k) => k !== 'any' && g.pool[k] > 0), ts = g.land(i).filter((t) => !c || TERR[t].cont === c), fr = ts.filter((t) => foes(g, i, t).length), l = fr.length ? fr : ts;
    return { a: 'place', t: l[g.rnd(l.length)], n: Math.min(c ? g.pool[c] : g.pool.any, 2) };
  }
  if (g.phase === 'attack' && (mem.n = (mem.n || 0) + 1) <= 2) {
    const l = []; for (const from of g.front ? [g.front] : g.land(i)) for (const to of foes(g, i, from)) if (g.t[from].n >= g.t[to].n + 3) l.push({ a: 'attack', from, to, blitz: true, stop: 3 });
    if (l.length) return l[g.rnd(l.length)];
  }
  if (g.phase === 'move' && !mem.m) { mem.m = 1; for (const from of g.land(i)) if (g.movable(from) && !foes(g, i, from).length) { const to = NEIGH[from].find((t) => g.t[t].o === i && foes(g, i, t).length); if (to) return { a: 'move', from, to, n: g.movable(from) }; } }
  return { a: 'next' };
}

// ---------- difícil ----------
/** Resultado médio de cada rodada de dados: [perdas do ataque, perdas da defesa], para a contra d dados. */
const RODADA = {}; for (let a = 1; a <= 3; a++) for (let d = 1; d <= 3; d++) {
  const L = {}, all = (n) => Array.from({ length: 6 ** n }, (_, k) => Array.from({ length: n }, (_, j) => 1 + Math.floor(k / 6 ** j) % 6).sort((x, y) => y - x)), A = all(a), D = all(d);
  for (const x of A) for (const y of D) { let la = 0; const m = Math.min(a, d); for (let k = 0; k < m; k++) if (x[k] <= y[k]) la++; L[la] = (L[la] || 0) + 1 / (A.length * D.length); }
  RODADA[a + '' + d] = Object.entries(L).map(([la, p]) => [+la, Math.min(a, d) - la, p]);
}
const memo = new Map();
/** Chance de `a` exércitos (contando o que fica) tomarem um país com `d`, e quantos sobram em média quando dá certo. */
export function chance(a, d) {
  if (d <= 0) return [1, a]; if (a < 2) return [0, 0];
  if (a > 40 || d > 40) { const f = 40 / Math.max(a, d), [p, s] = chance(Math.max(2, Math.round(a * f)), Math.max(1, Math.round(d * f))); return [p, s / f]; }
  const k = a * 100 + d; if (memo.has(k)) return memo.get(k); let p = 0, s = 0;
  for (const [la, ld, q] of RODADA[Math.min(3, a - 1) + '' + Math.min(3, d)]) { const [x, y] = chance(a - la, d - ld); p += q * x; s += q * x * y; }
  const r = [p, p ? s / p : 0]; memo.set(k, r); return r;
}
/** Valor da melhor sequência de conquistas saindo de `from` com `n` exércitos (só 3 passam de cada vez, regra do jogo). */
function caminho(g, i, from, n, meus = new Set(), prof = 0) {
  let best = { v: 0, to: null, p: 0 }; if (n < 2 || prof > 2) return best;
  for (const to of NEIGH[from]) {
    if (g.t[to].o === i || meus.has(to)) continue; const [p, s] = chance(n, g.t[to].n); if (p < .4) continue;
    meus.add(to); const v = p * (want(g, i, to) + 2 + fecha(g, i, to, meus) + caminho(g, i, to, Math.round(Math.min(3, Math.max(1, s - 1))), meus, prof + 1).v * .8); meus.delete(to);
    if (v > best.v) best = { v, to, p };
  }
  return best;
}
/** Prêmio por fechar um continente com esta conquista. */
const fecha = (g, i, t, meus) => (contTerrs(TERR[t].cont).every((x) => g.t[x].o === i || meus.has(x)) ? CONTINENTS[TERR[t].cont].bonus * 1.5 : 0);
const risco = (g, i, t) => { const c = TERR[t].cont; if (!g.owns(i, c)) return 0; let m = 0; for (const x of foes(g, i, t)) m = Math.max(m, chance(g.t[x].n + 2, g.t[t].n)[0]); return m * CONTINENTS[c].bonus; };
function dificil(g, mem) {
  const i = g.turn;
  if (g.phase === 'reinforce' && g.left() && !g.pending && !findTrade(g.p[i].cards)) {
    const c = Object.keys(g.pool).find((k) => k !== 'any' && g.pool[k] > 0), lim = c ? g.pool[c] : g.pool.any; let best = null, bs = -1e9;
    for (const t of g.land(i)) {
      if (c && TERR[t].cont !== c) continue; const f = foes(g, i, t); let s = f.length ? 0 : -50;
      if (f.length) s = Math.max(...f.map((x) => want(g, i, x) - g.t[x].n * .8)) + want(g, i, t) * .3 - Math.max(0, g.t[t].n - 6) * .7 + g.rnd(100) / 50 + (g.round > 1 ? caminho(g, i, t, g.t[t].n + lim).v * .3 : 0) + risco(g, i, t) * .5;
      if (s > bs) { bs = s; best = t; }
    }
    return { a: 'place', t: best, n: g.round === 1 ? Math.min(lim, 2) : Math.max(1, Math.ceil(lim * .6)) };
  }
  if (g.phase === 'attack' && !g.pending) {
    let best = null, bs = 0; mem.n = (mem.n || 0) + 1;
    if (mem.n <= 30) for (const from of g.front ? [g.front] : g.land(i)) {
      const n = g.t[from].n; if (n < (g.conquered ? 3 : 2)) continue;
      for (const to of foes(g, i, from)) {
        const [p, sb] = chance(n, g.t[to].n); if (p < .6) continue; const meus = new Set([to]);
        const s = p * (want(g, i, to) + (g.conquered ? 0 : 3) + fecha(g, i, to, meus) + caminho(g, i, to, Math.round(Math.min(3, Math.max(1, sb - 1))), meus, 1).v * .5) + (n - g.t[to].n) * .5 - g.t[to].n * .3;
        if (s > bs) { bs = s; best = { a: 'attack', from, to, blitz: true, stop: 2 }; }
      }
    }
    return best || { a: 'next' };
  }
  if (g.phase === 'move') { // quem está no interior vai direto para a melhor fronteira, em qualquer continente
    const de = g.land(i).filter((t) => g.movable(t) && !foes(g, i, t).length).sort((a, b) => g.movable(b) - g.movable(a))[0];
    if (de && (mem.z = (mem.z || 0) + 1) <= 12) { let best = null, bs = -1e9; for (const t of g.land(i)) { const f = foes(g, i, t); if (!f.length) continue; const s = Math.max(...f.map((x) => want(g, i, x) - g.t[x].n * .8)) - Math.max(0, g.t[t].n - 6) * .5 + risco(g, i, t); if (s > bs) { bs = s; best = t; } } if (best) return { a: 'move', from: de, to: best, n: g.movable(de) }; }
  }
  return medio(g, mem);
}

function medio(g, mem) {
  const i = g.turn;
  if (g.pending) {
    const { from, to, max } = g.pending, a = foes(g, i, from).length, b = foes(g, i, to).length;
    return { a: 'occupy', n: !a || b ? max : 1 }; // com mais gente dá para continuar o ataque de lá
  }
  if (g.phase === 'reinforce') {
    const tr = findTrade(g.p[i].cards);
    if (tr) return { a: 'trade', cards: tr };
    if (!g.left()) return { a: 'next' };
    const c = Object.keys(g.pool).find((k) => k !== 'any' && g.pool[k] > 0);
    let best = null, bs = -1e9;
    const pool = g.land(i).filter((t) => !c || TERR[t].cont === c);
    for (const t of pool) {
      const f = foes(g, i, t); let s = f.length ? 0 : -50;
      if (f.length) s = Math.max(...f.map((x) => want(g, i, x) - g.t[x].n * .8)) + want(g, i, t) * .3 - Math.max(0, g.t[t].n - 6) * .7 + g.rnd(100) / 50;
      if (s > bs) { bs = s; best = t; }
    }
    const lim = c ? g.pool[c] : g.pool.any;
    return { a: 'place', t: best, n: g.round === 1 ? Math.min(lim, 2) : Math.max(1, Math.ceil(lim * .6)) };
  }
  if (g.phase === 'attack') {
    mem.n = (mem.n || 0) + 1;
    let best = null, bs = 0;
    if (mem.n <= 9) for (const from of g.front ? [g.front] : g.land(i)) {
      const n = g.t[from].n; if (n < 3) continue;
      for (const to of foes(g, i, from)) {
        const e = g.t[to].n, adv = n - 1 - e; if (adv < 1) continue;
        const s = adv * .8 + want(g, i, to) - e * .4 + (g.conquered ? 0 : 3) + g.rnd(100) / 60;
        if (s > bs) { bs = s; best = { a: 'attack', from, to, blitz: true, stop: 2 }; }
      }
    }
    return best || { a: 'next' };
  }
  // depois do ataque: o grosso da tropa vai atrás do avanço, senão o país novo cai na vez seguinte
  if ((mem.f = (mem.f || 0) + 1) <= 4) {
    const alvo = (t) => Math.max(-9, ...foes(g, i, t).map((x) => want(g, i, x))), risco = (t) => foes(g, i, t).reduce((s, x) => s + g.t[x].n, 0) / (g.t[t].n + 1);
    let best = null, bs = 1;
    for (const from of g.land(i)) { const m = g.movable(from); if (m < 3 || !foes(g, i, from).length) continue; for (const to of NEIGH[from]) if (g.t[to].o === i && foes(g, i, to).length && g.t[to].n < g.t[from].n) { const s = alvo(to) - alvo(from) + Math.min(6, risco(to)) - Math.min(6, risco(from)); if (s > bs) { bs = s; best = { a: 'move', from, to, n: Math.ceil(m * .65) }; } } }
    if (best) return best;
  }
  // deslocamento: leva quem está no interior para a fronteira mais próxima
  if ((mem.m = (mem.m || 0) + 1) <= 5) for (const from of g.land(i)) {
    if (foes(g, i, from).length || !g.movable(from)) continue;
    const dist = { [from]: 0 }, q = [from], via = {};
    while (q.length) { const x = q.shift(); if (x !== from && foes(g, i, x).length) { return { a: 'move', from, to: via[x], n: g.movable(from) }; } for (const y of NEIGH[x]) if (g.t[y].o === i && !(y in dist)) { dist[y] = 1; via[y] = x === from ? y : via[x]; q.push(y); } }
  }
  return { a: 'next' };
}

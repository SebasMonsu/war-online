// Robô: devolve UMA ação por chamada para o jogador da vez.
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

export function botAction(g, mem = {}) {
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

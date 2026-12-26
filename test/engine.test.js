import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, validTrade, tradeValue } from '../game/engine.js';
import { botAction } from '../game/bot.js';
import fs from 'node:fs';
import { MAPAS, COLORS, cardShape, IDS, NEIGH, TERR } from '../game/map.js';

const seeded = (s) => (n) => { s = (s * 1664525 + 1013904223) >>> 0; return Math.floor((s / 2 ** 32) * n); };
const mk = (n, s = 1, o = {}) => new Game(Array.from({ length: n }, (_, i) => ({ id: i, name: 'J' + i, color: ['vermelho', 'azul', 'verde', 'amarelo', 'preto', 'branco', 'roxo', 'laranja', 'rosa', 'ciano'][i] })), { rnd: seeded(s), ...o });
const setAll = (g, o, n = 1) => { for (const t of IDS) g.t[t] = { o, n }; };

test('42 territórios e mapa todo conectado', () => {
  assert.equal(IDS.length, 42);
  const s = new Set(['brasil']), q = ['brasil']; while (q.length) for (const y of NEIGH[q.pop()]) if (!s.has(y)) { s.add(y); q.push(y); }
  assert.equal(s.size, 42);
});
test('Malvinas: contam para o dono da Argentina e não podem ser atacadas', () => {
  const g = mk(3); setAll(g, 0); g.t.argentina.o = 1; g.t.brasil.o = 2;
  assert.equal(g.count(1), 2); assert.equal(g.count(0), 40);
  g.turn = 0; g.phase = 'attack'; g.t.argentina.n = 9;
  assert.throws(() => g.act(0, { a: 'attack', from: 'argentina', to: 'malvinas' }), /Malvinas/);
});
test('tomar a Argentina leva as Malvinas junto', () => {
  const g = mk(3, 5); setAll(g, 1, 3); g.t.peru = { o: 0, n: 60 }; g.t.franca = { o: 2, n: 1 }; g.t.argentina.n = 1; g.turn = 0; g.phase = 'attack'; g.p[0].obj = { k: 'many', n: 24 };
  g.act(0, { a: 'attack', from: 'peru', to: 'argentina', blitz: true });
  assert.equal(g.t.argentina.o, 0); assert.equal(g.count(0), 3); assert.equal(g.pending.max, 3);
  assert.throws(() => g.act(0, { a: 'next' })); assert.throws(() => g.act(0, { a: 'occupy', n: 4 }));
  const n = g.t.peru.n; g.act(0, { a: 'occupy', n: 3 }); assert.equal(g.t.argentina.n, 3); assert.equal(g.t.peru.n, n - 2);
});
test('bônus de continente só vai no continente', () => {
  const g = mk(3); setAll(g, 1); for (const t of IDS) if (TERR[t].cont === 'as') g.t[t].o = 0; g.t.china.o = 0; g.t.india.o = 2; g.turn = 0; g.beginTurn();
  assert.deepEqual(g.pool, { any: 3, as: 2 });
  g.act(0, { a: 'place', t: 'china', n: 3 }); assert.throws(() => g.act(0, { a: 'place', t: 'china', n: 1 }), /continente/);
  g.act(0, { a: 'place', t: 'brasil', n: 2 }); assert.equal(g.left(), 0);
  g.act(0, { a: 'unplace', t: 'brasil' }); assert.equal(g.pool.as, 1); assert.throws(() => g.act(0, { a: 'next' }));
});
test('ações inválidas são recusadas', () => {
  const g = mk(3); const i = g.turn, t = g.land(i)[0];
  for (const a of [{ a: 'place', t, n: -1 }, { a: 'place', t, n: 1.5 }, { a: 'place', t, n: 999 }, { a: 'place', t: '__proto__', n: 1 }, { a: 'constructor' }, { a: 'trade', cards: ['x', 'y', 'z'] }, { a: 'unplace', t: 'constructor' }]) assert.throws(() => g.act(i, a));
  assert.throws(() => g.act((i + 1) % 3, { a: 'next' }), /vez/);
});
test('cada exército se desloca uma vez só', () => {
  const g = mk(3); setAll(g, 0); g.t.china.o = 1; g.t.japao.o = 2; g.turn = 0; g.phase = 'move'; g.round = 2; g.t.brasil.n = 5; g.p[0].obj = { k: 'kill', who: 1 };
  g.act(0, { a: 'move', from: 'brasil', to: 'peru', n: 4 }); assert.equal(g.movable('peru'), 1); assert.throws(() => g.act(0, { a: 'move', from: 'peru', to: 'argentina', n: 3 }));
});
test('manual: começa quem vem depois do último a receber território', () => {
  for (let s = 1; s < 30; s++) for (const n of [2, 3, 4, 5, 6]) { const g = mk(n, s), c = g.p.map((_, i) => g.land(i).length); assert.equal(c.reduce((a, b) => a + b), 42); if (42 % n) { assert.equal(c[(g.turn + n - 1) % n], Math.ceil(42 / n)); assert.equal(c[g.turn], Math.floor(42 / n)); } }
});
test('o atacante escolhe quantos exércitos lutam e pode ocupar com até 3', () => {
  const g = mk(3, 5); setAll(g, 1, 1); g.t.peru = { o: 0, n: 60 }; g.t.franca = { o: 2, n: 1 }; g.turn = 0; g.round = 2; g.phase = 'attack'; g.p[0].obj = { k: 'many', n: 24 };
  assert.throws(() => g.act(0, { a: 'attack', from: 'peru', to: 'argentina', n: 4 }));
  g.act(0, { a: 'attack', from: 'peru', to: 'argentina', n: 2, blitz: true }); const b = g.flush().find((e) => e.k === 'battle'); assert.ok(b.rounds.every((r) => r.a.length === 2)); assert.equal(g.pending.max, 3);
});
test('uma só linha de ataque por vez: 3, depois 2, depois 1, e só resta mover', () => {
  const g = mk(3, 5); setAll(g, 1, 1); g.t.peru = { o: 0, n: 60 }; g.t.china = { o: 0, n: 20 }; g.t.franca = { o: 2, n: 1 }; g.turn = 0; g.round = 2; g.phase = 'attack'; g.p[0].obj = { k: 'many', n: 24 };
  const vence = (from, to, max) => { const d = g.t[to]; let i = 0; const na = Math.min(3, g.t[from].n - 1); g.rnd = () => (i++ < na ? 5 : 0); g.act(0, { a: 'attack', from, to }); assert.equal(d.o, 0); assert.equal(g.pending?.max ?? 1, max); if (g.pending) g.act(0, { a: 'occupy', n: max }); assert.equal(d.n, max); assert.ok(g.t[from].n >= 1); };
  vence('peru', 'brasil', 3); assert.equal(g.front, 'brasil');
  for (const from of ['peru', 'china']) assert.throws(() => g.act(0, { a: 'attack', from, to: from === 'peru' ? 'venezuela' : 'india' }), /Brasil/);
  vence('brasil', 'argelia', 2); assert.equal(g.t.brasil.n, 1);
  vence('argelia', 'egito', 1); assert.equal(g.phase, 'move'); assert.throws(() => g.act(0, { a: 'attack', from: 'china', to: 'india' }));
  g.act(0, { a: 'move', from: 'peru', to: 'brasil', n: 10 }); assert.equal(g.t.brasil.n, 11);
});
test('quem não conquista pode insistir, mas só do mesmo país', () => {
  const g = mk(3, 5); setAll(g, 1, 9); g.t.peru = { o: 0, n: 9 }; g.t.china = { o: 0, n: 9 }; g.t.franca = { o: 2, n: 1 }; g.turn = 0; g.round = 2; g.phase = 'attack'; g.p[0].obj = { k: 'many', n: 24 }; g.rnd = () => 0;
  g.act(0, { a: 'attack', from: 'peru', to: 'brasil' }); assert.equal(g.front, 'peru'); assert.equal(g.t.peru.n, 6);
  assert.throws(() => g.act(0, { a: 'attack', from: 'china', to: 'india' }), /Peru/); g.act(0, { a: 'attack', from: 'peru', to: 'argentina' }); assert.equal(g.t.peru.n, 3);
  g.act(0, { a: 'attack', from: 'peru', to: 'brasil' }); assert.equal(g.t.peru.n, 1); assert.equal(g.phase, 'move');
});
test('botões Atacar e Mover vão direto à etapa', () => {
  const g = mk(3, 5); assert.throws(() => g.act(g.turn, { a: 'go', to: 'attack' }), /primeira rodada/);
  setAll(g, 0, 3); g.t.brasil.o = 1; g.t.china.o = 2; g.p[0].obj = { k: 'kill', who: 1 }; g.turn = 0; g.round = 2; g.beginTurn();
  assert.throws(() => g.act(0, { a: 'go', to: 'attack' }), /Faltam/); g.pool = { any: 0 };
  g.act(0, { a: 'go', to: 'move' }); assert.equal(g.phase, 'move'); assert.throws(() => g.act(0, { a: 'go', to: 'attack' }), /voltar/);
});
test('manual: quem elimina um jogador completa no máximo 5 cartas, e nenhuma some', () => {
  for (const [mine, his, want] of [[3, 4, 5], [1, 2, 3], [4, 4, 5], [0, 0, 0]]) {
    const g = mk(3, 5); setAll(g, 0, 3); g.t.brasil.o = 2; g.t.argentina = { o: 1, n: 1 }; g.t.peru.n = 60; g.p[0].obj = { k: 'cont', c: ['as', 'asia'] }; g.turn = 0; g.round = 2; g.phase = 'attack';
    const all = g.deck.length; g.p[0].cards = g.deck.splice(0, mine); g.p[1].cards = g.deck.splice(0, his); const own = [...g.p[0].cards];
    g.act(0, { a: 'attack', from: 'peru', to: 'argentina', blitz: true });
    assert.equal(g.p[1].alive, false); assert.equal(g.p[0].cards.length, want); assert.ok(own.every((c) => g.p[0].cards.includes(c))); assert.equal(g.p[1].cards.length, 0);
    assert.equal(g.deck.length + g.discard.length + g.p[0].cards.length, all); assert.equal(g.flush().find((e) => e.k === 'out').got, want - mine);
  }
});
test('manual: carta trocada de território próprio põe 2 exércitos nele', () => {
  const g = mk(3, 5); setAll(g, 0, 1); g.t.alasca.o = 1; g.turn = 0; g.phase = 'reinforce'; g.p[0].cards = ['alasca', 'mackenzie', 'groenlandia']; g.act(0, { a: 'trade', cards: [...g.p[0].cards] });
  assert.deepEqual([g.t.alasca.n, g.t.mackenzie.n, g.t.groenlandia.n], [1, 3, 3]);
});
test('cartas e trocas', () => {
  assert.equal(validTrade(['alasca', 'mackenzie', 'groenlandia']), true); assert.equal(validTrade(['alasca', 'vancouver', 'mackenzie']), false); assert.equal(validTrade(['alasca', 'vancouver', 'coringa1']), true); assert.equal(validTrade(['alasca', 'alasca', 'alasca']), false);
  assert.deepEqual([0, 1, 5, 6, 7].map(tradeValue), [4, 6, 15, 20, 25]);
});
test('objetivo de destruir vira 24 territórios se outro eliminar o alvo', () => {
  const g = mk(4); g.p[0].obj = { k: 'kill', who: 2 }; g.p[2].alive = false; g.p[2].killedBy = 1; assert.equal(g.objOf(0).k, 'many'); g.p[2].killedBy = 0; assert.equal(g.met(0), true);
});
test('objetivo secreto só aparece para o dono; aberto aparece para todos', () => {
  const s = mk(3, 2, { openObjectives: false }).view(0); assert.ok(s.p[0].obj); assert.equal(s.p[1].obj, null);
  assert.ok(mk(3).view(-1).p.every((p) => p.obj));
});
for (const n of [2, 3, 6, 10]) test(`robôs terminam partidas de ${n} jogadores`, () => {
  let R = 0;
  for (let s = 1; s <= 12; s++) {
    const g = mk(n, s * 77); let mem = {}, k = 0;
    while (g.phase !== 'over' && k++ < 60000) { g.act(g.turn, botAction(g, mem)); if (g.flush().some((e) => e.k === 'turn')) mem = {}; for (const t of IDS) assert.ok(g.t[t].n >= 1); }
    assert.equal(g.phase, 'over', `semente ${s} não terminou (rodada ${g.round})`); R += g.round;
  }
  console.log(`# ${n} jogadores: média de ${(R / 12).toFixed(1)} rodadas`);
});
test('tempo esgotado sempre passa a vez', () => {
  const g = mk(5, 9); for (let k = 0; k < 200 && g.phase !== 'over'; k++) { const t = g.turn; g.forceEnd(); assert.notEqual(g.turn, t); }
});

test('mapa do Egito: 42 territórios ligados, sem Malvinas, e os robôs terminam', () => {
  const M = MAPAS.egito; assert.equal(M.ids.length, 42); assert.equal(new Set([...M.ids, ...IDS]).size, 84);
  assert.equal(new Set(M.links.map((l) => [...l].sort().join())).size, M.links.length);
  for (const [a, b] of M.links) assert.ok(M.ids.includes(a) && M.ids.includes(b), a + '-' + b);
  const seen = new Set(['cairo']), q = ['cairo']; while (q.length) for (const x of NEIGH[q.pop()]) if (!seen.has(x)) { seen.add(x); q.push(x); } assert.equal(seen.size, 42);
  const J = JSON.parse(fs.readFileSync(new URL('../public/assets/egito.json', import.meta.url))); assert.deepEqual(Object.keys(J.terr).sort(), [...M.ids].sort());
  assert.equal(Object.values(M.ids.map(cardShape).reduce((o, s) => ({ ...o, [s]: (o[s] || 0) + 1 }), {})).join(), '14,14,14');
  let R = 0; for (const n of [2, 3, 6]) for (let s = 1; s <= 6; s++) {
    let x = s * 7919 + n; const g = new Game(Array.from({ length: n }, (_, i) => ({ id: i, name: 'R' + i, color: Object.keys(COLORS)[i], bot: true })), { map: 'egito', rnd: (k) => { x = (x * 1103515245 + 12345) & 0x7fffffff; return Math.floor(x / 0x7fffffff * k * .999999); } }); let mem = {}, k = 0;
    assert.equal(g.view(0).map, 'egito'); assert.deepEqual(Object.keys(g.t).sort(), [...M.ids].sort());
    while (g.phase !== 'over' && k++ < 60000) { g.act(g.turn, botAction(g, mem)); if (g.flush().some((e) => e.k === 'turn')) mem = {}; } assert.equal(g.phase, 'over', `n ${n} semente ${s}`); R += g.round; }
  console.log(`# Egito: média de ${(R / 18).toFixed(1)} rodadas`);
});
test('mapa do Mundo Antigo: 42 territórios ligados, sem Malvinas, e os robôs terminam', () => {
  const M = MAPAS.antigo; assert.equal(M.ids.length, 42); assert.equal(new Set([...M.ids, ...MAPAS.egito.ids, ...IDS]).size, 126);
  assert.equal(new Set(M.links.map((l) => [...l].sort().join())).size, M.links.length);
  for (const [a, b] of M.links) assert.ok(M.ids.includes(a) && M.ids.includes(b), a + '-' + b);
  const seen = new Set(['menfis']), q = ['menfis']; while (q.length) for (const x of NEIGH[q.pop()]) if (!seen.has(x)) { seen.add(x); q.push(x); } assert.equal(seen.size, 42);
  const J = JSON.parse(fs.readFileSync(new URL('../public/assets/antigo.json', import.meta.url))); assert.deepEqual(Object.keys(J.terr).sort(), [...M.ids].sort());
  assert.equal(Object.values(M.ids.map(cardShape).reduce((o, s) => ({ ...o, [s]: (o[s] || 0) + 1 }), {})).join(), '14,14,14');
  let R = 0; for (const n of [2, 3, 6]) for (let s = 1; s <= 6; s++) {
    let x = s * 7919 + n; const g = new Game(Array.from({ length: n }, (_, i) => ({ id: i, name: 'R' + i, color: Object.keys(COLORS)[i], bot: true })), { map: 'antigo', rnd: (k) => { x = (x * 1103515245 + 12345) & 0x7fffffff; return Math.floor(x / 0x7fffffff * k * .999999); } }); let mem = {}, k = 0;
    assert.equal(g.view(0).map, 'antigo'); assert.deepEqual(Object.keys(g.t).sort(), [...M.ids].sort());
    while (g.phase !== 'over' && k++ < 60000) { g.act(g.turn, botAction(g, mem)); if (g.flush().some((e) => e.k === 'turn')) mem = {}; } assert.equal(g.phase, 'over', `n ${n} semente ${s}`); R += g.round; }
  console.log(`# Mundo Antigo: média de ${(R / 18).toFixed(1)} rodadas`);
});

test('objetivos: só as cartas enviadas, e cada um vê só o seu', () => {
  const cartas = new Set(['cont:eu,oc+', 'cont:asia,as', 'cont:eu,as+', 'cont:asia,af', 'cont:an,af', 'cont:an,oc', 'many:24', 'two:18']), nome = (o) => (o.k === 'cont' ? `cont:${o.c}${o.extra ? '+' : ''}` : `${o.k}:${o.n}`);
  for (const map of ['mundo', 'egito', 'antigo']) for (const n of [2, 3, 6, 10]) for (let s = 1; s < 40; s++) {
    const g = mk(n, s, { map, openObjectives: false });
    g.p.forEach((p, i) => { const o = p.obj; if (o.k === 'kill') { assert.ok(n > 2); assert.notEqual(o.who, i); } else assert.ok(cartas.has(nome(o)), nome(o)); if (map !== 'mundo') assert.notEqual(o.k, 'cont'); assert.ok(!g.met(i)); });
    for (let i = -1; i < n; i++) g.view(i).p.forEach((p, k) => assert.equal(!!p.obj, k === i));
  }
});
test('voltar à própria vez só enquanto o próximo não fez nada', () => {
  const g = mk(3, 5); setAll(g, 1, 3); g.t.peru = { o: 0, n: 9 }; g.t.venezuela = { o: 0, n: 1 }; g.t.franca = { o: 2, n: 3 }; g.t.brasil.n = 1; g.turn = 0; g.round = 2; g.beginTurn(); g.pool = { any: 0 }; g.phase = 'attack'; g.p[0].obj = { k: 'many', n: 24 }; g.p[1].obj = { k: 'kill', who: 2 };
  let k = 0; g.rnd = () => (k++ < 3 ? 5 : 0); g.act(0, { a: 'attack', from: 'peru', to: 'brasil' }); g.act(0, { a: 'occupy', n: 1 }); if (g.phase === 'attack') g.act(0, { a: 'next' }); g.act(0, { a: 'move', from: 'peru', to: 'venezuela', n: 2 });
  const antes = JSON.stringify([g.t, g.moved, g.deck, g.p[0].cards]); g.act(0, { a: 'next' }); assert.equal(g.turn, 1); assert.equal(g.p[0].cards.length, 1); assert.equal(g.view(0).undo, 0);
  assert.throws(() => g.act(2, { a: 'volta' })); g.act(0, { a: 'volta' }); assert.equal(g.turn, 0); assert.equal(g.phase, 'move'); assert.equal(JSON.stringify([g.t, g.moved, g.deck, g.p[0].cards]), antes);
  g.act(0, { a: 'next' }); const t = g.land(1)[0]; g.act(1, { a: 'place', t, n: 1 }); assert.equal(g.view(0).undo, -1); assert.throws(() => g.act(0, { a: 'volta' }), /próximo jogador/); assert.equal(g.turn, 1);
});
test('uma carta por território conquistado', () => {
  for (const n of [0, 1, 3]) { const g = mk(3, 5); g.turn = 0; g.round = 2; g.beginTurn(); g.flush(); g.phase = 'move'; g.conquered = n; g.act(0, { a: 'next' }); assert.equal(g.p[0].cards.length, n); assert.equal(g.flush().find((e) => e.k === 'card')?.n ?? 0, n); }
});

test('mover tropas de um continente a outro', () => {
  const g = mk(3, 5); setAll(g, 1, 3); g.t.brasil = { o: 0, n: 5 }; g.t.japao = { o: 0, n: 1 }; g.turn = 0; g.round = 2; g.beginTurn(); g.pool = { any: 0 }; g.flush(); g.phase = 'move';
  g.act(0, { a: 'move', from: 'brasil', to: 'japao', n: 4 }); assert.equal(g.t.japao.n, 5); assert.equal(g.t.brasil.n, 1); assert.equal(g.flush().find((e) => e.k === 'march').longe, true);
  assert.throws(() => g.act(0, { a: 'move', from: 'japao', to: 'brasil', n: 4 })); assert.throws(() => g.act(0, { a: 'move', from: 'brasil', to: 'peru', n: 1 }));
});

test('níveis dos robôs: o difícil ganha do médio, e o médio do fácil', async () => {
  const { botAction, NIVEIS, chance } = await import('../game/bot.js'); assert.deepEqual(NIVEIS, ['facil', 'medio', 'dificil']);
  assert.ok(Math.abs(chance(2, 1)[0] - 15 / 36) < 1e-9); assert.ok(chance(10, 3)[0] > .8); assert.ok(chance(3, 10)[0] < .05);
  const duelo = (a, b, n) => { let w = 0; for (let k = 0; k < n; k++) { const lv = [0, 1, 2, 3].map((i) => (i === k % 4 ? a : b)), g = new Game(lv.map((x, i) => ({ id: i, name: x + i, color: Object.keys(COLORS)[i], bot: true })), { openObjectives: false }); let mem = {}, t = -1; while (g.phase !== 'over' && g.round < 300) { const u = g.round * 100 + g.turn; if (u !== t) { t = u; mem = {}; } g.act(g.turn, botAction(g, mem, lv[g.turn])); } if (g.winner != null && lv[g.winner] === a) w++; } return w / n; };
  assert.ok(duelo('medio', 'facil', 24) > .6); assert.ok(duelo('dificil', 'medio', 120) > .29); // com quatro jogadores, o justo seria 25%
});

// Regras do War (versão brasileira). Sem rede e sem relógio: só estado + ações validadas.
import { sorteia } from './sorte.js';
import { MALVINAS, MAPAS, TERR, NEIGH, CONTINENTS, COLORS, contTerrs, cardShape } from './map.js';

const TRADE = [4, 6, 8, 10, 12, 15];
export const tradeValue = (n) => (n < TRADE.length ? TRADE[n] : 15 + 5 * (n - TRADE.length + 1));

export function validTrade(ids) {
  if (ids.length !== 3 || new Set(ids).size !== 3) return false;
  const s = ids.map(cardShape).filter((x) => x !== 'coringa');
  return s.length < 3 || new Set(s).size !== 2;
}
export function findTrade(cards) {
  for (let i = 0; i < cards.length; i++) for (let j = i + 1; j < cards.length; j++) for (let k = j + 1; k < cards.length; k++)
    if (validTrade([cards[i], cards[j], cards[k]])) return [cards[i], cards[j], cards[k]];
  return null;
}

export class Game {
  constructor(players, opts = {}) {
    this.rnd = opts.rnd || sorteia;
    this.map = MAPAS[opts.map] || MAPAS.mundo; this.ids = this.map.ids;
    this.openObjectives = opts.openObjectives !== false;
    this.p = players.map((x) => ({ id: x.id, name: x.name, color: x.color, bot: !!x.bot, alive: true, killedBy: null, cards: [], obj: null, st: { conq: 0, won: 0, lost: 0, killed: 0, lutas: 0 } }));
    const n = this.p.length;
    if (n < 2) throw new Error('São necessários pelo menos 2 jogadores.');
    this.need = { many: 24, two: 18 };
    this.t = {};
    const d = this.rnd(n); // quem recebe a primeira carta de território
    this.shuffle([...this.ids]).forEach((id, i) => { this.t[id] = { o: (d + i) % n, n: 1 }; });
    this.deck = this.shuffle([...this.ids, 'coringa1', 'coringa2']);
    this.discard = [];
    this.trades = 0; this.round = 1; this.winner = null; this.ev = [];
    this.dealObjectives();
    this.turn = (d + this.ids.length) % n; // manual: começa o seguinte ao que recebeu a última carta
    this.first = this.turn;
    this.beginTurn();
  }
  shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = this.rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  emit(k, d = {}) { this.ev.push({ k, ...d }); }
  flush() { const e = this.ev; this.ev = []; return e; }

  // ---------- objetivos ----------
  dealObjectives() {
    const base = [...this.map.objs.map(([a, c, extra]) => ({ k: 'cont', c: [a, c], ...(extra ? { extra } : {}) })), { k: 'two', n: this.need.two }, { k: 'many', n: this.need.many }].filter((o) => this.p.length > 2 || o.k === 'cont'); // a dois, cada um já começa com 21: essas duas cartas acabariam na hora
    if (!base.length) base.push({ k: 'many', n: this.need.many }, { k: 'many', n: this.need.many });
    const kills = this.p.length > 2 ? this.p.map((_, i) => ({ k: 'kill', who: i })) : [];
    for (;;) {
      const d = this.shuffle([...base, ...kills]);
      if (this.p.every((_, i) => !(d[i].k === 'kill' && d[i].who === i))) { this.p.forEach((p, i) => { p.obj = d[i]; }); return; }
    }
  }
  /** Objetivo em vigor: se outro jogador eliminou o alvo, vira "conquistar 24 territórios". */
  objOf(i) {
    const o = this.p[i].obj;
    if (o.k === 'kill' && !this.p[o.who].alive && this.p[o.who].killedBy !== i) return { k: 'many', n: this.need.many, was: o.who };
    return o;
  }
  objText(i) {
    const o = this.objOf(i), nm = (c) => CONTINENTS[c].name;
    if (o.k === 'cont') return `Conquistar ${o.c.map(nm).join(' e ')}${o.extra ? ` e mais ${this.map.regiao ? 'uma região' : 'um continente'} à sua escolha` : ''}.`;
    if (o.k === 'two') return `Conquistar ${o.n} territórios com pelo menos 2 exércitos em cada um.`;
    if (o.k === 'many') return `Conquistar ${o.n} territórios à sua escolha.`;
    return `Destruir totalmente os exércitos da cor ${COLORS[this.p[o.who].color].name.toLowerCase()} (${this.p[o.who].name}).`;
  }
  objProgress(i) {
    const o = this.objOf(i);
    if (o.k === 'many') return [Math.min(this.count(i), o.n), o.n];
    if (o.k === 'two') return [Math.min(this.countTwo(i), o.n), o.n];
    if (o.k === 'kill') { const s = this.startCount(o.who); return [Math.max(0, s - this.count(o.who)), s]; }
    let have = 0, tot = 0;
    for (const c of o.c) { const ts = contTerrs(c); tot += ts.length; have += ts.filter((t) => this.t[t].o === i).length; }
    if (o.extra) { let b = null; for (const c of this.map.conts) if (!o.c.includes(c)) { const ts = contTerrs(c), h = ts.filter((t) => this.t[t].o === i).length; if (!b || ts.length - h < b[1] - b[0]) b = [h, ts.length]; } have += b[0]; tot += b[1]; }
    return [have, tot];
  }
  startCount() { return Math.ceil(this.ids.length / this.p.length) + 1; }
  met(i) {
    const o = this.objOf(i);
    if (o.k === 'many') return this.count(i) >= o.n;
    if (o.k === 'two') return this.countTwo(i) >= o.n;
    if (o.k === 'kill') return !this.p[o.who].alive && this.p[o.who].killedBy === i;
    const own = this.map.conts.filter((c) => this.owns(i, c));
    return o.c.every((c) => own.includes(c)) && (!o.extra || own.length > o.c.length);
  }
  checkWin() {
    const i = this.turn;
    const alive = this.p.filter((p) => p.alive);
    if (this.phase !== 'over' && (this.met(i) || alive.length === 1)) {
      this.winner = i; this.phase = 'over'; this.pending = null;
      this.emit('win', { p: i, why: this.met(i) ? this.objText(i) : 'Eliminar todos os adversários.' });
    }
    return this.phase === 'over';
  }

  // ---------- contagens ----------
  land(i) { return this.ids.filter((t) => this.t[t].o === i); }
  /** Territórios de um jogador; as Islas Malvinas contam para o dono da Argentina. */
  count(i) { return this.land(i).length + (this.t[MALVINAS.ownerOf]?.o === i ? 1 : 0); }
  countTwo(i) { return this.land(i).filter((t) => this.t[t].n >= 2).length + (this.t[MALVINAS.ownerOf]?.o === i && this.t[MALVINAS.ownerOf]?.n >= 2 ? 1 : 0); }
  armies(i) { return this.land(i).reduce((s, t) => s + this.t[t].n, 0); }
  owns(i, c) { return contTerrs(c).every((t) => this.t[t].o === i); }

  // ---------- turno ----------
  beginTurn() {
    const i = this.turn;
    this.phase = 'reinforce'; this.placed = {}; this.moved = {}; this.pending = null; this.conquered = 0; this.front = null; this.voltas = 0;
    this.pool = { any: Math.max(3, Math.floor(this.count(i) / 2)) };
    for (const c of this.map.conts) if (this.owns(i, c)) this.pool[c] = CONTINENTS[c].bonus;
    this.emit('turn', { p: i, round: this.round, pool: { ...this.pool } });
  }
  left() { return Object.values(this.pool).reduce((a, b) => a + b, 0); }
  need_(ok, msg) { if (!ok) throw new Error(msg); }
  mine(t) { return Object.hasOwn(this.t, t) && this.t[t].o === this.turn; }

  act(i, a) {
    this.need_(this.phase !== 'over', 'A partida já terminou.');
    if (a.a === 'volta') return this.volta(i);
    this.need_(i === this.turn, 'Não é a sua vez.');
    this.need_(!this.pending || a.a === 'occupy', 'Escolha quantos exércitos vão ocupar o território.');
    const f = { place: 'place', unplace: 'unplace', trade: 'trade', attack: 'attack', occupy: 'occupy', move: 'move', next: 'next', go: 'go' }[a.a];
    this.need_(f, 'Ação desconhecida.');
    const antes = f === 'next' ? this.foto() : null;
    this[f](a); this.undo = antes && !this.p[i].bot && this.turn !== i && this.phase !== 'over' && antes.voltas < 3 ? antes : null;
    if (!this.checkWin()) this.settle();
  }
  // ---------- voltar à própria vez ----------
  foto() { const { turn, phase, round, pool, placed, moved, front, conquered, voltas, deck, discard } = this; return structuredClone({ turn, phase, round, pool, placed, moved, front, conquered, voltas, deck, discard, cards: this.p[turn].cards }); }
  /** Quem acabou de passar a vez pode voltar atrás enquanto o seguinte não fizer nada (até 3 vezes). */
  volta(i) {
    const u = this.undo; this.need_(u?.turn === i, 'Já não dá para voltar: o próximo jogador começou a jogar.');
    const { cards, ...e } = u; Object.assign(this, e); this.p[i].cards = cards; this.voltas++; this.pending = null; this.undo = null; this.emit('volta', { p: i });
  }
  int(v, lo, hi) { this.need_(Number.isInteger(v) && v >= lo && v <= hi, 'Quantidade inválida.'); return v; }

  place({ t, n }) {
    this.need_(this.phase === 'reinforce', 'Agora não é hora de colocar exércitos.');
    this.need_(this.mine(t), 'Coloque exércitos só nos seus territórios.');
    const c = TERR[t].cont, max = (this.pool[c] || 0) + this.pool.any;
    this.need_(max > 0, this.left() ? (this.map.regiao ? 'Os exércitos que faltam são o bônus de uma região: coloque-os dentro dela.' : 'Os exércitos que faltam são o bônus de um continente: coloque-os dentro dele.') : 'Você já colocou todos os exércitos.');
    this.int(n, 1, max);
    const fc = Math.min(n, this.pool[c] || 0);
    if (fc) this.pool[c] -= fc;
    this.pool.any -= n - fc;
    const pl = (this.placed[t] ??= { c: 0, any: 0 });
    pl.c += fc; pl.any += n - fc;
    this.t[t].n += n;
    this.emit('place', { p: this.turn, t, n });
  }
  unplace({ t }) {
    this.need_(this.phase === 'reinforce', 'Agora não dá para desfazer.');
    const pl = Object.hasOwn(this.placed, t) && this.placed[t];
    this.need_(pl && pl.c + pl.any > 0, 'Nada para desfazer aqui.');
    if (pl.any) { pl.any--; this.pool.any++; } else { pl.c--; this.pool[TERR[t].cont]++; }
    this.t[t].n--;
    this.emit('unplace', { p: this.turn, t });
  }
  trade({ cards }) {
    const me = this.p[this.turn];
    this.need_(this.phase === 'reinforce', 'Só dá para trocar cartas no começo da jogada.');
    this.need_(Array.isArray(cards) && cards.every((c) => me.cards.includes(c)) && validTrade(cards), 'Escolha 3 cartas iguais ou 3 diferentes.');
    const v = tradeValue(this.trades++);
    me.cards = me.cards.filter((c) => !cards.includes(c));
    this.discard.push(...cards);
    this.pool.any += v;
    const bonus = cards.filter((c) => this.t[c]?.o === this.turn);
    for (const c of bonus) this.t[c].n += 2;
    this.emit('trade', { p: this.turn, v, cards, bonus });
  }
  canAttack(from, to) { return this.mine(from) && Object.hasOwn(this.t, to) && !this.mine(to) && NEIGH[from].includes(to); }

  /** Regra da casa: por vez há uma só linha de ataque. Ela começa no primeiro país usado e só continua do país recém-conquistado. */
  settle() {
    if (this.phase !== 'attack' || !this.front || this.pending) return;
    if (this.t[this.front].n >= 2 && NEIGH[this.front].some((x) => !this.mine(x))) return;
    this.phase = 'move'; this.emit('phase', { p: this.turn, phase: 'move', fim: true }); // não dá para seguir: só resta mover
  }
  checkAttack({ from, to, stop = 1, n = 3 }) {
    this.need_(!this.pending, 'Escolha quantos exércitos vão ocupar o território.');
    this.need_(this.phase === 'attack', this.round === 1 ? 'Na primeira rodada ninguém ataca.' : 'Agora não é hora de atacar.');
    this.need_(to !== 'malvinas', 'As Islas Malvinas não podem ser atacadas: elas são de quem tem a Argentina.');
    this.need_(!this.front || from === this.front, `Nesta vez você só pode atacar a partir de ${TERR[this.front]?.name}.`);
    this.need_(this.canAttack(from, to), 'Esse ataque não é possível.');
    this.need_(this.t[from].n >= 2, 'É preciso ter pelo menos 2 exércitos para atacar.');
    this.int(stop, 1, 9999); this.int(n, 1, 3);
  }
  /** `n`: quantos exércitos participam (1 a 3); sem ele, o máximo possível. */
  attack({ from, to, blitz, stop = 1, n = 3 }) {
    this.checkAttack({ from, to, stop, n });
    const A = this.t[from], D = this.t[to], def = D.o, rounds = [], a0 = A.n, d0 = D.n;
    const roll = (k) => Array.from({ length: k }, () => 1 + this.rnd(6)).sort((x, y) => y - x);
    do {
      const a = roll(Math.min(n, A.n - 1)), d = roll(Math.min(3, D.n));
      let la = 0, ld = 0;
      for (let k = 0; k < Math.min(a.length, d.length); k++) a[k] > d[k] ? ld++ : la++; // empate é da defesa
      A.n -= la; D.n -= ld;
      rounds.push({ a, d, la, ld });
      this.p[this.turn].st.won += ld; this.p[def].st.won += la;
    } while (blitz && D.n > 0 && A.n > stop);
    const won = D.n === 0; this.p[this.turn].st.lutas++; this.p[def].st.lutas++;
    this.emit('battle', { from, to, p: this.turn, def, a0, d0, rounds, won });
    this.front = won ? to : from;
    if (!won) return;
    D.o = this.turn; D.n = 1; A.n -= 1;
    this.conquered++; this.p[this.turn].st.conq++; this.p[def].st.lost++;
    this.emit('conquer', { p: this.turn, def, t: to, malvinas: to === MALVINAS.ownerOf, cont: this.owns(this.turn, TERR[to].cont) ? TERR[to].cont : null });
    if (!this.land(def).length) {
      const v = this.p[def];
      v.alive = false; v.killedBy = this.turn; this.p[this.turn].st.killed++;
      // manual: junta às suas até completar 5, tiradas sem olhar; as que sobram ficam à parte
      const me = this.p[this.turn], got = this.shuffle([...v.cards]), rest = got.splice(Math.max(0, 5 - me.cards.length));
      me.cards.push(...got); this.discard.push(...rest); v.cards = [];
      this.emit('out', { p: def, by: this.turn, got: got.length });
    }
    const extra = Math.min(2, A.n - 1); // entram até 3 (um já entrou) e pelo menos 1 fica na origem
    if (extra > 0 && !this.checkWin()) this.pending = { from, to, max: extra + 1 };
  }
  occupy({ n }) {
    const q = this.pending; this.need_(q, 'Nada para ocupar.');
    this.int(n, 1, q.max);
    this.t[q.from].n -= n - 1; this.t[q.to].n += n - 1; this.pending = null;
    if (n > 1) this.emit('march', { p: this.turn, from: q.from, to: q.to, n: n - 1 });
  }
  movable(t) { const x = this.t[t]; return Math.max(0, Math.min(x.n - 1, x.n - (this.moved[t] || 0))); }
  move({ from, to, n }) {
    this.need_(this.phase === 'move' || this.phase === 'attack', 'Agora não é hora de deslocar.');
    this.need_(this.round > 1, 'Na primeira rodada só se colocam exércitos.');
    this.need_(this.mine(from) && this.mine(to) && from !== to, 'Só dá para deslocar entre territórios seus.');
    this.need_(this.movable(from) > 0, 'Esses exércitos não podem mais se deslocar nesta jogada.');
    this.int(n, 1, this.movable(from));
    this.phase = 'move';
    this.t[from].n -= n; this.t[to].n += n; this.moved[to] = (this.moved[to] || 0) + n;
    this.emit('march', { p: this.turn, from, to, n, ...(NEIGH[from].includes(to) ? {} : { longe: true }) });
  }
  canMove() { const l = this.land(this.turn); return l.length > 1 && l.some((t) => this.movable(t) > 0); }
  /** Vai direto para uma etapa mais adiante da mesma jogada (nunca volta). */
  go({ to }) {
    const L = ['reinforce', 'attack', 'move'], k = L.indexOf(to);
    this.need_(k > 0, 'Etapa desconhecida.');
    this.need_(this.round > 1, 'Na primeira rodada só se colocam exércitos. A partir da segunda dá para atacar e mover.');
    this.need_(k >= L.indexOf(this.phase), 'Nesta jogada não dá mais para voltar a essa etapa.');
    this.need_(to !== 'move' || this.phase === 'move' || this.canMove(), 'Você não tem exércitos livres para mover.');
    while (this.phase !== to) this.next();
  }
  next() {
    if (this.phase === 'reinforce') {
      this.need_(this.p[this.turn].cards.length < 5, 'Com 5 cartas ou mais a troca é obrigatória.');
      this.need_(this.left() === 0, `Faltam ${this.left()} exército(s) para colocar.`);
      if (this.round === 1) return this.endTurn();
      this.phase = 'attack'; this.emit('phase', { p: this.turn, phase: 'attack' });
    } else if (this.phase === 'attack') {
      if (!this.canMove()) return this.endTurn(); // nada para deslocar
      this.phase = 'move'; this.emit('phase', { p: this.turn, phase: 'move' }); } else this.endTurn();
  }
  endTurn() {
    if (this.checkWin()) return;
    let n = 0; // uma carta por território conquistado nesta jogada
    for (; n < this.conquered; n++) { if (!this.deck.length) { this.deck = this.shuffle(this.discard); this.discard = []; } if (!this.deck.length) break; this.p[this.turn].cards.push(this.deck.pop()); }
    if (n) this.emit('card', { p: this.turn, n });
    do { this.turn = (this.turn + 1) % this.p.length; if (this.turn === this.first) this.round++; } while (!this.p[this.turn].alive);
    this.beginTurn();
  }
  /** Tempo esgotado: completa o obrigatório e passa a vez. */
  forceEnd() {
    const i = this.turn; this.undo = null;
    if (this.pending) this.occupy({ n: 1 });
    if (this.phase === 'reinforce') {
      while (this.p[i].cards.length >= 5) this.trade({ cards: findTrade(this.p[i].cards) });
      while (this.left()) {
        const c = Object.keys(this.pool).find((k) => k !== 'any' && this.pool[k] > 0);
        const ts = this.land(i).filter((t) => !c || TERR[t].cont === c), fr = ts.filter((t) => NEIGH[t].some((x) => this.t[x].o !== i));
        const l = fr.length ? fr : ts; this.place({ t: l[this.rnd(l.length)], n: 1 });
      }
    }
    this.emit('timeout', { p: i });
    this.endTurn();
  }

  /** O que o jogador `i` pode ver (i = -1 para quem só assiste). */
  view(i) {
    const over = this.phase === 'over';
    return {
      map: this.map.id, t: this.t, turn: this.turn, phase: this.phase, round: this.round, pool: this.pool, pending: this.pending, front: this.front, undo: this.undo?.turn ?? -1,
      placed: Object.fromEntries(Object.entries(this.placed).map(([k, v]) => [k, v.c + v.any]).filter((x) => x[1])),
      movable: this.phase === 'move' || this.phase === 'attack' ? Object.fromEntries(this.land(this.turn).map((t) => [t, this.movable(t)])) : {},
      nextTrade: tradeValue(this.trades), winner: this.winner, open: this.openObjectives,
      me: i, cards: i >= 0 ? this.p[i].cards : [],
      p: this.p.map((p, k) => ({
        name: p.name, color: p.color, bot: p.bot, alive: p.alive, killedBy: p.killedBy, terr: this.count(k), arm: this.armies(k), cards: p.cards.length, st: p.st,
        obj: over || this.openObjectives || k === i ? { text: this.objText(k), prog: this.objProgress(k), ...this.objOf(k) } : null,
      })),
    };
  }
}

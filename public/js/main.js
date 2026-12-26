import * as THREE from 'three';
import { TERR, MAPAS, NEIGH, CONTINENTS, COLORS, contTerrs, cardShape, MALVINAS, NOTICE } from '/shared/map.js';
import { Board } from './board.js';
import { playBattle, playMarch, naveNeutra } from './battle.js';
import { openTutorial, mini } from './tutorial.js';
import { Voice } from './voice.js';
import * as snd from './audio.js';
import { tr, usar, escolher, idioma, faltam } from './idioma.js';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) k === 'style' ? e.style.cssText = v : k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k in e ? (e[k] = v) : e.setAttribute(k, v); e.append(...kids.filter((x) => x != null)); return e; };
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`, ex = (n) => plural(n, 'exército', 'exércitos');
const Q = new URLSearchParams(location.search), prof = Q.get('p') || '';
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('war-' + k + prof)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('war-' + k + prof, JSON.stringify(v)); } catch {} } };
let token = store.get('id'); if (!token) { token = [...crypto.getRandomValues(new Uint8Array(18))].map((b) => b.toString(16).padStart(2, '0')).join(''); store.set('id', token); }
const cfg = { som: true, peca: 'bonecos', cam: true, treme: !matchMedia('(prefers-reduced-motion:reduce)').matches, trad: true, ler: true, q: 'auto', ...store.get('cfg', {}) };

const B = new Board($('#view'), $('#labels')); B.nave = naveNeutra;
let ws, room = null, meId = null, code = null, S = null, sel = null, dst = null, per = 1, amt = 1, waiting = false, running = false, deadline = null, queue = [], unread = 0, picked = [], opened = new Set(), speaking = {}, lastTurnSaid = null, winShown = false;
const hex = (i) => COLORS[S.p[i].color].hex, mine = () => S && S.me >= 0 && S.turn === S.me && S.phase !== 'over';
const reg = () => MAPAS[B.mapa]?.regiao, contsDe = (id) => MAPAS[id].conts.map((k) => [k, CONTINENTS[k]]);
const show = (s) => { for (const k of ['home', 'lobby', 'game']) document.body.classList.toggle(k, k === s); };
const toast = (m) => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 3400); };

// ---------- conexão ----------
const tx = (d) => { if (ws?.readyState === 1) ws.send(JSON.stringify(d)); else toast('Sem conexão. Tentando reconectar…'); };
let tries = 0, local = false;
function connect() {
  if (local) return;
  const w = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`); ws.binaryType = 'arraybuffer';
  ws.onopen = () => { tries = 0; tx({ t: 'hello', token }); mandaIdioma(); const c = code || sessionStorage.getItem('war-sala' + prof), name = store.get('nome'); if (c && name) { rejoin = !code; tx({ t: 'join', code: c, name, color: store.get('cor') }); } };
  ws.onmessage = ({ data }) => { if (w !== ws) return; if (typeof data !== 'string') { voice.recv(data); return; } const m = JSON.parse(data); on[m.t]?.(m); };
  ws.onclose = () => { if (w !== ws) return; waiting = false; if (code) toast('A conexão caiu. Reconectando…'); setTimeout(connect, Math.min(8000, 500 * 2 ** tries++)); };
}
let rejoin = false;
/** Partida só contra robôs: a sala inteira roda aqui no aparelho, com as mesmas regras do servidor, e não precisa de internet. */
async function soRobos() {
  const name = $('#nome').value.trim(); $('#herr').textContent = ''; if (!name) { $('#herr').textContent = 'Escreva o seu nome primeiro.'; $('#nome').focus(); return; }
  store.set('nome', name); snd.unlock(); const { criaSalas } = await import('/shared/salas.js'); if (local || code) return;
  const { H } = criaSalas({ stats: { get: () => ({ wins: 0, ...on.me }), record() {}, top: () => [] }, tradutor: { usavel: false, liga() {}, traduz() {} }, LINGUAS: new Set() });
  const aqui = { readyState: 1, send: (s) => setTimeout(() => { if (ws !== cano) return; const m = JSON.parse(s); on[m.t]?.(m); }) };
  const cano = { readyState: 1, send(s) { if (typeof s !== 'string') return; const d = JSON.parse(s); try { H[d.t]?.(aqui, d); } catch (e) { aqui.send(JSON.stringify({ t: 'err', m: e.message })); } } };
  const antes = ws; local = true; document.body.classList.add('local'); ws = cano; antes?.close();
  tx({ t: 'hello', token }); tx({ t: 'create', name, color: cor }); tx({ t: 'opts', nivel: store.get('nivel', 'medio') }); tx({ t: 'bot' }); tx({ t: 'bot' });
}
const on = {
  stats({ me, top }) { if (!local) drawStats(me, top); },
  joined(m) { const fresh = code !== m.code; code = m.code; meId = m.id; rejoin = false; if (!local) sessionStorage.setItem('war-sala' + prof, code); if (fresh) $('#log').replaceChildren(); if (!local) history.replaceState(null, '', `?sala=${code}${prof ? '&p=' + prof : ''}`); if (voice.on) tx({ t: 'mic', on: true }); },
  room(m) { room = m; if (!m.playing) { if (S) endGame(); show('lobby'); drawLobby(); } else if (S) drawPlayers(); if (!m.playing && !store.get('aula')) aula(); },
  game(m) { rolando = mao = null; document.body.classList.remove('rolando'); if (!S) startGame(); if (m.snap) { queue = []; lastTurnSaid = null; } waiting = false; deadline = m.dl == null ? null : Date.now() + m.dl; queue.push(m); pump(); },
  err({ m }) { waiting = false; if (rejoin) { rejoin = false; sessionStorage.removeItem('war-sala' + prof); return; } if (document.body.classList.contains('home')) $('#herr').textContent = m; else toast(m); bar(); },
  async dados(m) { // hora de jogar os dados
    const k = rolando = m; while ((running || queue.length || !S) && rolando === k) await wait(60); if (rolando !== k || !S) return;
    document.body.classList.add('rolando'); mao = diceUI({ ...m, rounds: [] }, S); mao.start(null, m.a0, m.d0); mao.mao(m); B.arrow(m.from, m.to);
    if (m.def === S.me && m.p !== S.me) { announce('Estão atacando você!', `${S.p[m.p].name} saiu de ${TERR[m.from].name} para tomar ${TERR[m.to].name}`, hexOf(S, m.p), 2200); snd.myTurn(); navigator.vibrate?.(80); }
  },
  rolou({ p, who }) { if (!rolando) return; rolando.who = who; mao?.jogou(p, rolando); },
  go({ dl }) { if (S) deadline = dl == null ? null : Date.now() + dl; },
  bye({ m }) { toast(m); left(); },
  sys({ text }) { log(text); },
  tradutor({ ok }) { $$('[data-cfg=trad],[data-cfg=ler]').forEach((x) => { x.closest('label').hidden = !ok; }); $$('[data-trad]').forEach((x) => { x.hidden = !ok; }); },
  trad(m) { // chega aos poucos: `fim` marca a versão completa
    const fim = m.fim !== false;
    if (m.chat) { const li = $(`#log li[data-n="${m.chat}"]`); if (li) { let t = li.querySelector('.tr'); if (!t) li.append(t = el('small', { className: 'tr' })); t.textContent = m.text; } return; }
    legenda(m); if (!fim) return;
    log([el('b', {}, m.name + ': '), m.text, el('small', { className: 'tr' }, m.orig)], 'ch');
    if (cfg.ler && !voice.mute.has(m.id)) { snd.ler(m.text); voice.volume(m.id, .45); }
  },
  chat(m) { const h = m.color ? COLORS[m.color].hex : '#999'; log([el('i', { className: 'dot', style: `--h:${h};width:10px;height:10px;margin-right:5px` }), el('b', {}, m.name + ': '), m.text], 'ch'); if (m.n) $('#log').lastChild.dataset.n = m.n; if (m.id !== meId && !document.body.classList.contains('chat')) { unread++; $('#bchat b').textContent = unread; } },
};
function left() { code = null; room = null; sessionStorage.removeItem('war-sala' + prof); history.replaceState(null, '', prof ? '?p=' + prof : '/'); voice.clear(); drawMic(); if (S) endGame(); $$('dialog[open]').forEach((d) => d.close()); show('home'); if (local) { local = false; ws = null; document.body.classList.remove('local'); connect(); } }
function log(c, cls = '') { const l = $('#log'), stick = l.scrollHeight - l.scrollTop - l.clientHeight < 40; l.append(el('li', { className: cls }, ...[].concat(c))); while (l.children.length > 150) l.firstChild.remove(); if (stick) l.scrollTop = 1e9; }

// ---------- voz ----------
const mandaIdioma = () => { if (ws?.readyState === 1) ws.send(JSON.stringify({ t: 'lang', id: idioma().id, quer: cfg.trad })); };
/** Legenda com a tradução do que a pessoa acabou de falar. */
function legenda(m) {
  const L = $('#legendas'); let p = m.k && L.querySelector(`[data-k="${m.k}"]`);
  if (!p) { p = el('p', { style: `--h:${m.color ? COLORS[m.color].hex : '#999'}` }, el('b', {}, m.name), ' ', el('span')); if (m.k) p.dataset.k = m.k; L.append(p); while (L.children.length > 3) L.firstChild.remove(); }
  p.lastChild.textContent = m.text; clearTimeout(p.fora); p.fora = setTimeout(() => p.remove(), 5000 + m.text.length * 70);
}
setInterval(() => { voice.pausa(snd.estaLendo()); const a = $('#acao').getBoundingClientRect(); $('#legendas').style.bottom = `${S && a.height ? innerHeight - a.top + 10 : 24}px`; }, 200);
const voice = new Voice((d) => ws?.readyState === 1 && ws.send(d), (id) => { const k = id === 'me' ? meId : id; speaking[k] = Date.now(); drawTalk(); });
const drawTalk = () => { const n = Date.now(); $$('[data-fala]').forEach((x) => x.classList.toggle('fz', n - (speaking[x.dataset.fala] || 0) < 350)); $$('[data-mic]').forEach((x) => x.classList.toggle('fz', voice.on && n - (speaking[meId] || 0) < 350)); };
setInterval(drawTalk, 200);
const drawMic = () => $$('[data-mic]').forEach((b) => { b.classList.toggle('on', voice.on); b.textContent = voice.on ? 'Falando' : 'Microfone'; b.title = voice.on ? 'Desligar o microfone' : 'Ligar o microfone e falar com a sala'; b.setAttribute('aria-pressed', voice.on); });
$$('[data-mic]').forEach((b) => b.addEventListener('click', async () => { if (b.disabled) return; b.disabled = true; try { if (voice.on) voice.stop(); else await voice.start(); tx({ t: 'mic', on: voice.on }); } catch (e) { toast(e.message); } b.disabled = false; drawMic(); }));
const micIcon = (m) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'fala' + (m.mic ? ' on' : '')); s.dataset.fala = m.id; s.innerHTML = '<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></g>'; return s; };

// ---------- início e sala ----------
let cor = store.get('cor', 'vermelho');
function swatches(box, cur, taken, pick) { box.replaceChildren(...Object.entries(COLORS).map(([k, c]) => el('button', { type: 'button', style: `--h:${c.hex}`, title: c.name, 'aria-label': c.name, 'aria-pressed': k === cur, disabled: taken.includes(k) && k !== cur, onclick: () => pick(k) }))); }
const homeCor = () => { swatches($('#cores'), cor, [], (k) => { cor = k; store.set('cor', k); snd.click(); homeCor(); }); $('#cornome').textContent = COLORS[cor].name; };
$('#nome').value = store.get('nome', ''); $('#codigo').value = (Q.get('sala') || '').toUpperCase().slice(0, 5);
const enter = (d) => { const name = $('#nome').value.trim(); $('#herr').textContent = ''; if (!name) { $('#herr').textContent = 'Escreva o seu nome primeiro.'; $('#nome').focus(); return; } store.set('nome', name); snd.unlock(); if (ws?.readyState !== 1 && !navigator.onLine) { $('#herr').textContent = 'Sem internet só dá para jogar contra robôs.'; return; } tx({ ...d, name, color: cor }); };
$('#fhome').addEventListener('submit', (e) => { e.preventDefault(); if (document.activeElement === $('#codigo') && $('#codigo').value) join(); else enter({ t: 'create' }); });
const join = () => { const c = $('#codigo').value.trim(); if (c.length < 5) { $('#herr').textContent = 'O código tem 5 letras ou números.'; $('#codigo').focus(); return; } enter({ t: 'join', code: c }); };
$('#entrar').onclick = join; $('#robos').onclick = soRobos;
function drawStats(me, top) {
  $('#meu').replaceChildren(el('div', { className: 'wins' }, el('b', {}, String(me.wins)), el('span', {}, me.wins === 1 ? 'vitória sua' : 'vitórias suas')),
    el('dl', { className: 'nums' }, ...[['Partidas jogadas', me.games], ['Aproveitamento', me.games ? Math.round(me.wins / me.games * 100) + '%' : '–'], ['Maior sequência', me.best], ['Territórios conquistados', me.conq], ['Exércitos derrotados', me.won], ['Jogadores eliminados', me.killed]].flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, String(b))])));
  $('#top').replaceChildren(top.length ? el('table', {}, el('caption', {}, 'Ranking'), el('tr', {}, el('th', {}, 'Nome'), el('th', {}, 'Partidas'), el('th', {}, 'Lutas'), el('th', {}, 'Vitórias')), ...top.map((r) => el('tr', { className: r.eu ? 'eu' : '' }, el('td', { translate: false }, `${r.pos}. ${r.name}`), ...[r.games, r.lutas, r.wins].map((n) => el('td', {}, String(n)))))) : el('p', { className: 'hint' }, 'Ninguém terminou uma partida ainda. A primeira vitória aparece aqui.'));
  on.me = me;
}
// Quem abre por localhost convida com o link público, se o jogo estiver na internet.
const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
let pubLink = '';
const findLink = async () => { if (isLocal) pubLink = await fetch('/link').then((r) => r.ok ? r.text() : '', () => ''); };
const aula = () => { store.set('aula', true); if (!$('#aula').open) openTutorial(B.mundo); };
$$('[data-aula]').forEach((b) => b.addEventListener('click', aula));
function drawLobby() {
  const host = room.host === meId, me = room.m.find((x) => x.id === meId), pl = room.m.filter((x) => !x.watch);
  $('#code').textContent = room.code;
  const hint = () => { $('#lhint').textContent = local ? 'Esta partida roda neste aparelho, sem precisar de internet, e não entra no ranking.' : isLocal && !pubLink ? 'O jogo está aberto só neste computador. Para chamar amigos de longe, feche-o e abra pelo “jogar-online.bat”.' : 'Mande o convite ou o código. Quem entrar aparece aqui na hora.'; };
  hint(); findLink().then(hint);
  $('#lista').replaceChildren(...room.m.map((x) => el('li', {}, el('i', { className: 'dot', style: `--h:${x.color ? COLORS[x.color].hex : '#555'}` }), el('b', {}, x.name + (x.id === meId ? ' (você)' : '')), el('small', {}, [x.bot ? 'Robô' : plural(x.wins, 'vitória', 'vitórias'), x.id === room.host && 'criou a sala', x.watch && 'assistindo', !x.on && 'reconectando'].filter(Boolean).join(' · ')), x.bot ? null : micIcon(x), host && x.id !== meId ? el('button', { onclick: () => tx({ t: 'kick', id: x.id }), 'aria-label': 'Remover ' + x.name }, 'Remover') : null)));
  swatches($('#cores2'), me?.color, pl.map((x) => x.color), (k) => { cor = k; store.set('cor', k); tx({ t: 'color', color: k }); });
  $('#addbot').hidden = !host; $('#addbot').disabled = pl.length >= Object.keys(COLORS).length; $('#lopts').disabled = !host;
  { const at = room.opts.map || 'mundo'; $('#omapa').replaceChildren(...Object.values(MAPAS).map((M) => el('button', { type: 'button', 'aria-pressed': M.id === at, onclick: () => { snd.click(); tx({ t: 'opts', map: M.id }); } }, el('img', { src: M.foto, alt: '', width: 320, height: 154 }), el('b', {}, M.name)))); }
  $('#ofast').checked = room.opts.fast; $('#otimer').value = room.opts.timer; $('#onivel').value = room.opts.nivel || 'medio';
  $('#start').hidden = !host; $('#start').disabled = pl.length < 2; $('#lwait').textContent = host ? (pl.length < 2 ? 'Falta pelo menos mais um jogador: chame um amigo ou adicione um robô.' : '') : 'Esperando quem criou a sala começar a partida.';
}
$('#addbot').onclick = () => tx({ t: 'bot' }); $('#start').onclick = () => { snd.unlock(); tx({ t: 'start' }); };
$('#ofast').onchange = (e) => tx({ t: 'opts', fast: e.target.checked }); $('#otimer').onchange = (e) => tx({ t: 'opts', timer: +e.target.value }); $('#onivel').onchange = (e) => { store.set('nivel', e.target.value); tx({ t: 'opts', nivel: e.target.value }); };
$('#convite').onclick = async () => { await findLink(); const u = `${pubLink || location.origin}/?sala=${room.code}`; try { await navigator.clipboard.writeText(`${tr(`Vem jogar War comigo! Código: ${room.code}`)}\n${u}`); toast('Convite copiado.'); } catch { prompt(tr('Copie o convite:'), u); } };
$$('[data-leave]').forEach((b) => b.addEventListener('click', () => { b.closest('dialog')?.close(); if (S && S.phase !== 'over' && S.me >= 0) { $('#sair').showModal(); return; } tx({ t: 'leave' }); left(); }));
$('#sairja').onclick = () => { tx({ t: 'leave' }); left(); };

// ---------- partida ----------
function startGame() { show('game'); demoOn = false; winShown = false; opened.clear(); S = null; $('#acao').style.display = 'none'; $('#obj').hidden = true; $('#jog').replaceChildren(); $('#tnome').textContent = 'Preparando as tropas'; $('#tfase').textContent = ''; sel = dst = null; B.demo = false; B.autoCam = cfg.cam; B.home(1400); if ('wakeLock' in navigator) navigator.wakeLock.request('screen').catch(() => {}); }
let rolando = null, mao = null;
function endGame() { S = null; rolando = mao = null; document.body.classList.remove('rolando'); look = null; links(); queue = []; deadline = null; sel = dst = null; B.highlight({}); B.arrow(); $('#fim').close(); $('#cartas').close(); $('#dados').classList.remove('on'); if (B.mapa === 'mundo') demo(); else demoP = B.setMap('mundo').then(() => { if (!S && !document.body.classList.contains('game')) demo(); }).catch(console.error); }
async function pump() {
  if (running) return; running = true;
  try {
    await demoP;
    while (queue.length) {
      const m = queue.shift(), old = S; S = S ? { ...S, turn: m.s.turn } : m.s; if (!old) { if (B.mapa !== (m.s.map || 'mundo')) { $('#tnome').textContent = 'Montando o tabuleiro'; await B.setMap(m.s.map); } B.apply(m.s.t, m.s.p.map((p) => COLORS[p.color].hex)); if (m.start) { S = m.s; draw(); if (m.s.me >= 0) { await mission(m.s, true); tx({ t: 'ready' }); } else await announce('A guerra começou', 'Você está assistindo.', '#cfa251', 2600); } }
      else S = old;
      const skip = document.hidden || queue.length > 6;
      for (const e of m.ev) { await play(e, m.s, skip); if (!code) break; }
      if (!code || !room?.playing) break;
      S = m.s; B.apply(S.t, S.p.map((p) => COLORS[p.color].hex)); fixSel(); draw();
    }
  } catch (e) { console.error(e); if (S) B.apply(S.t, S.p.map((p) => COLORS[p.color].hex)); }
  running = false; if (S) { draw(); B.back(); if (S.phase === 'over' && !winShown) victory(); }
}
// ---------- missão ----------
/** Carta da missão. No começo da partida ela abre sozinha e espera a pessoa ler. */
function mission(s, first) {
  const o = s.p[s.me].obj, d = $('#missao'), col = hexOf(s, s.me), view = [-80, -42, 160, 82], cor = {}, list = [];
  let title, art;
  if (o.k === 'cont') { title = `Conquiste ${o.c.map((c) => CONTINENTS[c].name).join(' e ')}`; for (const c of o.c) for (const t of contTerrs(c)) cor[t] = col; if (o.extra) list.push(reg() ? 'E mais uma região inteira, qualquer uma que você quiser.' : 'E mais um continente inteiro, qualquer um que você quiser.'); }
  else if (o.k === 'kill') { const p = s.p[o.who], h = hexOf(s, o.who); title = `Elimine o ${COLORS[p.color].name.toLowerCase()}`; for (const t of B.ids) if (s.t[t].o === o.who) cor[t] = h; list.push(`Tome todos os territórios de ${p.name}.`, `Se outro jogador eliminar ${p.name} antes, a sua missão vira conquistar 24 territórios.`); }
  else { title = `Conquiste ${o.n} territórios`; for (const t of B.ids) if (s.t[t].o === s.me) cor[t] = col; list.push(o.k === 'two' ? 'Cada um precisa ter pelo menos 2 exércitos.' : 'Podem ser quaisquer territórios do mapa.', 'No mapa acima estão os que você já tem.'); }
  art = el('div', { className: 'fig' }); art.innerHTML = mini(B.map, { view, cor });
  const go = el('button', { className: 'go', onclick: () => d.close() }, first ? 'Entendi, vamos lá' : 'Fechar');
  d.style.setProperty('--h', o.k === 'kill' ? hexOf(s, o.who) : col);
  d.replaceChildren(el('small', {}, 'Sua missão'), el('h2', {}, title), art, ...list.map((x) => el('p', {}, x)), el('p', { className: 'hint' }, 'Quem cumprir a sua missão primeiro vence.'), el('div', { className: 'row end' }, go));
  $('#aula').close(); if (!d.open) d.showModal(); go.focus();
  return new Promise((ok) => { const t = first && setTimeout(() => d.close(), NOTICE.mission - 1500); d.onclose = () => { clearTimeout(t); ok(); }; });
}
const hexOf = (s, i) => COLORS[s.p[i].color].hex;
$('#objt').onclick = () => { if (S?.me >= 0) mission(S); };
// etapas no topo: botões de verdade
['reinforce', 'attack', 'move'].forEach((p, i) => { $('#fases').children[i].firstChild.onclick = () => {
  if (!S || S.phase === 'over') return; if (!mine()) return toast(S.me < 0 ? 'Você está assistindo.' : 'Espere a sua vez.');
  if (running || waiting) return toast('Espere a batalha terminar.'); if (S.pending) return toast('Primeiro escolha quantos exércitos vão ocupar.');
  if (S.phase === p) return toast({ reinforce: 'Toque num território seu para colocar exércitos.', attack: 'Toque num país seu e depois no inimigo que quer atacar.', move: 'Toque num país seu e depois em outro seu.' }[p]);
  if (p === 'reinforce') return toast('Você já colocou os seus exércitos nesta jogada.');
  if (S.phase === 'reinforce' && S.cards.length >= 5) return openCards();
  act({ a: 'go', to: p });
}; });
const nameTag = (i, s = S) => [el('i', { className: 'dot', style: `--h:${COLORS[s.p[i].color].hex};width:10px;height:10px;margin-right:5px` }), el('b', {}, s.p[i].name)];
async function play(e, s, skip) {
  const H = (i) => COLORS[s.p[i].color].hex, N = (i) => (i === s.me ? 'Você' : s.p[i].name), T = (t) => TERR[t].name;
  switch (e.k) {
    case 'turn': { log(['— Rodada ' + e.round + ': vez de ', ...nameTag(e.p, s)]); S = { ...S, undo: s.undo, turn: e.p, phase: 'reinforce', round: e.round, pool: e.pool }; draw(); B.arrow(); const me = e.p === s.me; if (skip) break; if (me) { snd.myTurn(); navigator.vibrate?.(120); if (document.hidden) document.title = tr('Sua vez! War Online'); } const n = Object.values(e.pool).reduce((a, b) => a + b, 0); const a = announce(me ? 'Agora é a sua vez' : 'Vez de ' + s.p[e.p].name, `Recebe ${ex(n)}`, H(e.p), NOTICE.turn); await a; break; }
    case 'volta': log([...nameTag(e.p, s), ' voltou à própria vez.']); S = { ...S, turn: e.p, undo: -1 }; B.arrow(); if (!skip) await announce(e.p === s.me ? 'É a sua vez de novo' : `${s.p[e.p].name} voltou à própria vez`, e.p === s.me ? 'Continue de onde parou.' : 'O próximo jogador ainda não tinha começado.', H(e.p), 1100); break;
    case 'place': B.setCount(e.t, B.n[e.t] + e.n); if (!skip) { snd.plop(); if (e.p !== s.me) await wait(450); } break;
    case 'unplace': B.setCount(e.t, B.n[e.t] - 1); break;
    case 'trade': log([...nameTag(e.p, s), ` trocou cartas por ${ex(e.v)}.`]); for (const t of e.bonus) B.setCount(t, B.n[t] + 2); if (!skip) announce(`${N(e.p)} trocou cartas`, `Ganhou ${ex(e.v)}${e.bonus.length ? ` e mais 2 em ${e.bonus.map(T).join(', ')}` : ''}`, H(e.p), 2400); break;
    case 'battle': { const la = e.rounds.reduce((a, r) => a + r.la, 0), ld = e.rounds.reduce((a, r) => a + r.ld, 0); B.arrow(); B.showLinks('-'); document.body.classList.add('batalha'); $('#acao').style.display = 'none'; await playBattle(B, e, H(e.p), H(e.def), diceUI(e, s), room?.opts.fast, skip); document.body.classList.remove('batalha'); log([...nameTag(e.p, s), ` atacou ${T(e.to)} saindo de ${T(e.from)}: ${e.won ? 'conquistou' : 'não passou'} (perdeu ${la}, derrubou ${ld}).`]); break; }
    case 'conquer': if (skip) { B.setOwner(e.t, H(e.p)); break; }
      if (e.malvinas) { announce('Islas Malvinas', `${N(e.p)} tomou a Argentina e ficou com as ilhas`, H(e.p), NOTICE.big); log([...nameTag(e.p, s), ' fica com as Islas Malvinas.']); await wait(NOTICE.big - 200); }
      if (e.cont) {  const c = CONTINENTS[e.cont]; announce(c.name, `${N(e.p)} domina ${reg() ? 'a região inteira' : 'o continente inteiro'}: +${c.bonus} exércitos por rodada`, H(e.p), NOTICE.big); log([...nameTag(e.p, s), ` domina ${c.name}.`]); await wait(NOTICE.big - 200); } break;
    case 'out': log([...nameTag(e.p, s), ' saiu da guerra, por ', ...nameTag(e.by, s), '.']); if (!skip) { await announce(e.p === s.me ? 'Você está fora da guerra' : `${s.p[e.p].name} está fora da guerra`, `Por ${s.p[e.by].name}${e.got ? `, que ganha ${plural(e.got, 'carta', 'cartas')}` : ''}`, H(e.p), NOTICE.big); } break;
    case 'march': await playMarch(B, e, H(e.p), skip); break;
    case 'phase': S = { ...S, phase: e.phase }; if (e.fim && e.p === s.me && !skip) toast('O seu ataque terminou. Agora só dá para mover tropas.'); break;
    case 'card': if (e.p === s.me && !skip) toast(`Você ganhou ${plural(e.n || 1, 'carta', 'cartas')}: uma por território conquistado.`); break;
    case 'timeout': log(['Acabou o tempo de ', ...nameTag(e.p, s), '.']); break;
    case 'win': break;
  }
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let annT; function announce(a, b, h, ms) { const x = $('#anuncio'); x.style.setProperty('--h', h); x.replaceChildren(el('div', {}, el('b', {}, a), el('span', {}, b))); x.classList.add('on'); clearTimeout(annT); annT = setTimeout(() => x.classList.remove('on'), ms); return wait(ms); }

// dados em 3D (CSS)
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }, FACE = { 1: 'rotateY(0deg)', 2: 'rotateY(90deg)', 3: 'rotateX(90deg)', 4: 'rotateX(-90deg)', 5: 'rotateY(-90deg)', 6: 'rotateY(180deg)' }, SHOW = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
const cube = (c, p) => el('div', { className: 'cube', style: `--dc:${c};--dp:${p}` }, ...Object.keys(PIPS).map((n) => { const i = el('i'); i.style.transform = `${FACE[n]} translateZ(${innerWidth > 820 ? 18 : 15}px)`; for (const k of PIPS[n]) { const u = el('u'); u.style.gridArea = `${Math.ceil(k / 3)}/${(k - 1) % 3 + 1}`; i.append(u); } return i; }));
function diceUI(e, s) {
  const x = $('#dados'), mk = (t, i, c, p) => { const q = el('span', { className: 'q' }), ds = el('div', { className: 'ds' }), em = el('em'), r = el('div', { className: 'l', style: `--h:${COLORS[s.p[i].color].hex}` }, el('b', {}, TERR[t].name), el('small', {}, (t === e.from ? 'Ataque: ' : 'Defesa: ') + (i === s.me ? 'você' : s.p[i].name)), q, ds, em); return { r, q, ds, em, c, p, turn: 0 }; };
  const res = el('p', { className: 'res' }); let a, d; const roll = (o, v, ms) => { o.ds.replaceChildren(...v.map((n) => { const k = cube(o.c, o.p); k.style.setProperty('--dt', ms / 1000 + 's'); k.style.transform = `rotateX(${Math.random() * 360}deg) rotateY(${Math.random() * 360}deg)`; const [rx, ry] = SHOW[n]; requestAnimationFrame(() => requestAnimationFrame(() => { k.style.transform = `rotateX(${rx + 720}deg) rotateY(${ry + 720 * (Math.random() < .5 ? -1 : 1)}deg)`; })); return k; })); };
  const segura = (o, n, gira) => o.ds.replaceChildren(...Array.from({ length: n }, (_, i) => { const k = cube(o.c, o.p); k.style.transform = `rotateX(-24deg) rotateY(${28 + i * 90}deg)`; k.style.setProperty('--gd', -i * .13 + 's'); if (gira) k.classList.add('gira'); return k; }));
  return {
    start(_, na, nd) { a = mk(e.from, e.p, '#cf2f22', '#fff'); d = mk(e.to, e.def, '#f3c62c', '#1b1508'); res.textContent = 'Os dados são comparados do maior para o menor. Empate é da defesa.'; x.replaceChildren(a.r, d.r, res); x.classList.add('on'); this.count(na, nd); const r = e.rounds[0]; if (r) { segura(a, r.a.length, true); segura(d, r.d.length, true); } },
    mao(m) { segura(a, m.na); segura(d, m.nd); this.pede(m); },
    pede(m) { if (m.who.includes(s.me)) { const b = el('button', { className: 'go', onclick: () => { b.disabled = true; snd.click(); tx({ t: 'rola' }); } }, 'Jogar os dados'); res.replaceChildren(b); b.focus({ preventScroll: true }); } else res.textContent = m.who.length ? `Esperando ${m.who.map((i) => s.p[i].name).join(', ')} jogar os dados.` : 'Os dados estão rolando.'; },
    jogou(p, m) { for (const c of (p === e.p ? a : d).ds.children) c.classList.add('gira'); this.pede(m); },
    count(na, nd) { a.q.textContent = na; d.q.textContent = Math.max(0, nd); },
    round(r, ms) { a.em.textContent = d.em.textContent = ''; roll(a, r.a, ms); roll(d, r.d, ms); setTimeout(() => { for (let i = 0; i < Math.min(r.a.length, r.d.length); i++) (r.a[i] > r.d[i] ? d : a).ds.children[i]?.classList.add('perde'); a.em.textContent = r.la ? `−${r.la}` : ''; d.em.textContent = r.ld ? `−${r.ld}` : ''; }, ms * 1.15); },
    result() { const la = e.rounds.reduce((v, r) => v + r.la, 0), ld = e.rounds.reduce((v, r) => v + r.ld, 0), A = e.p === s.me ? 'Você' : s.p[e.p].name; res.textContent = `${A} ${e.won ? 'conquistou ' + TERR[e.to].name : 'não conseguiu entrar em ' + TERR[e.to].name}. Ataque perdeu ${la}, defesa perdeu ${ld}.`; },
    end() { setTimeout(() => { if (!document.body.classList.contains('batalha')) x.classList.remove('on'); }, 500); },
  };
}

// ---------- chance de conquistar ----------
const RP = {}; for (let a = 1; a < 4; a++) for (let d = 1; d < 4; d++) { const N = 6 ** (a + d), c = {}; for (let i = 0; i < N; i++) { let k = i; const r = []; for (let j = 0; j < a + d; j++) { r.push(k % 6); k = (k / 6) | 0; } const x = r.slice(0, a).sort((p, q) => q - p), y = r.slice(a).sort((p, q) => q - p); let l = 0; for (let j = 0; j < Math.min(a, d); j++) if (x[j] <= y[j]) l++; c[l] = (c[l] || 0) + 1 / N; } RP[a + '' + d] = c; }
function chance(A, D) { const f = Math.max(1, A / 90, D / 90); A = Math.max(2, Math.round(A / f)); D = Math.max(1, Math.round(D / f)); const t = Array.from({ length: A + 1 }, () => new Float64Array(D + 1)); for (let a = 1; a <= A; a++) { t[a][0] = 1; if (a > 1) for (let d = 1; d <= D; d++) { const x = Math.min(3, a - 1), y = Math.min(3, d), m = Math.min(x, y); for (const [l, p] of Object.entries(RP[x + '' + y])) t[a][d] += p * t[a - l][d - (m - l)]; } } return t[A][D]; }

// ---------- jogada ----------
const act = (x) => { if (waiting) return; waiting = true; tx({ t: 'act', x }); bar(); };
const isMine = (t) => S.t[t]?.o === S.me, foes = (t) => NEIGH[t].filter((x) => !isMine(x)), pals = (t) => Object.keys(S.t).filter((x) => x !== t && isMine(x)); // dá para mover entre quaisquer países seus
const canPlace = (t) => (S.pool[TERR[t].cont] || 0) + S.pool.any;
function fixSel() { if (!mine() || S.pending) { sel = dst = null; return; } if (sel && !isMine(sel)) sel = dst = null; if (S.phase === 'attack') { if (S.front && sel !== S.front) { sel = S.front; dst = null; } if (sel && S.t[sel].n < 2) sel = dst = null; if (dst && isMine(dst)) { const t = dst; dst = null; if (S.t[t].n > 1 && foes(t).length && (!sel || !foes(sel).length)) sel = t; } } else if (S.phase === 'move') { if (sel && !S.movable[sel]) sel = dst = null; } else sel = dst = null; }
let dice = 3; const go = (fim) => { const m = Math.min(3, S.t[sel].n - 1); act({ a: 'attack', from: sel, to: dst, n: Math.min(dice, m), blitz: fim === true }); };
B.onPick = (t) => {
  if (!S || !t) return; if (running || !mine()) { look = look === t || t === 'malvinas' ? null : t; links(); } if (running && !mine()) return; if (!mine()) { if (t === 'malvinas') toast('As Malvinas são de quem tem a Argentina.'); return; }
  if (running || S.pending) return; snd.click();
  if (t === 'malvinas') { toast('As Islas Malvinas não podem ser atacadas nem receber exércitos: elas acompanham quem tem a Argentina.'); return; }
  if (S.phase === 'reinforce') { if (!isMine(t)) return toast('Coloque exércitos só nos seus territórios.'); const m = canPlace(t); if (!m) return toast(Object.values(S.pool).some(Boolean) ? (reg() ? 'O que falta é bônus de região: coloque dentro dela.' : 'O que falta é bônus de continente: coloque dentro dele.') : 'Você já colocou tudo.'); act({ a: 'place', t, n: per === 'max' ? m : Math.min(per, m) }); return; }
  if (S.phase === 'attack') { if (isMine(t)) { if (S.front) { if (t !== S.front) toast(`Nesta vez você só pode atacar a partir de ${TERR[S.front].name}.`); else dst = null; } else if (S.t[t].n < 2) toast(`${TERR[t].name} só tem 1 exército. Para atacar são precisos 2.`); else if (!foes(t).length) toast(`${TERR[t].name} não faz fronteira com inimigos.`); else { sel = sel === t && !dst ? null : t; dst = null; } } else if (sel && NEIGH[sel].includes(t)) { if (dst === t) return go(); dst = t; dice = 3; } else toast(sel ? `${TERR[sel].name} não alcança ${TERR[t].name}. Siga as linhas amarelas.` : 'Escolha primeiro um território seu para atacar.'); }
  if (S.phase === 'move') { if (!isMine(t)) return toast('Desloque só entre territórios seus.'); if (sel && t === sel) sel = dst = null; else if (sel) { dst = t; amt = S.movable[sel]; } else if (S.movable[t]) { sel = t; dst = null; } else toast('Aqui não há exércitos livres para deslocar.'); }
  draw();
};
let look = null; const links = () => B.showLinks(!S ? null : sel || (B.hover && B.hover !== 'malvinas' ? B.hover : null) || look);
B.onHover = (t) => { links(); const d = $('#dica'); if (!S || !t) { d.style.opacity = 0; return; } B.r.domElement.style.cursor = 'pointer'; const id = t === 'malvinas' ? MALVINAS.ownerOf : t, x = S.t[id], c = TERR[id].cont, tot = contTerrs(c); d.replaceChildren(el('b', {}, t === 'malvinas' ? 'Islas Malvinas' : TERR[t].name), t === 'malvinas' ? `Com ${S.p[x.o].name}, que tem a Argentina. Conta como 1 território e não pode ser atacada.` : `${S.p[x.o].name}, ${ex(B.n[t])}. ${CONTINENTS[c].name}: ${tot.filter((k) => S.t[k].o === x.o).length} de ${tot.length}, bônus +${CONTINENTS[c].bonus}. Alcança: ${NEIGH[id].map((k) => TERR[k].name).join(', ')}.`); d.style.opacity = 1; };
addEventListener('pointermove', (e) => { const d = $('#dica'); if (e.target !== B.r?.domElement) { d.style.opacity = 0; return; } d.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - 250)}px,${Math.max(8, e.clientY - 70)}px)`; if (!B.hover) { d.style.opacity = 0; B.r.domElement.style.cursor = ''; } });

function draw() {
  if (!S) return; if (mine() && !running) look = null; links(); zonas(); const c = hex(S.turn), me = mine(); document.body.style.setProperty('--c', c);
  $('#tnome').textContent = S.phase === 'over' ? 'Fim da partida' : S.turn === S.me ? 'Sua vez' : 'Vez de ' + S.p[S.turn].name; $('#tfase').textContent = `Rodada ${S.round}` + (S.round === 1 ? ': só colocar exércitos' : '');
  ['reinforce', 'attack', 'move'].forEach((p, i) => $('#fases').children[i].classList.toggle('on', S.phase === p));
  document.body.classList.toggle('minha', me);
  drawPlayers();
  const o = S.me >= 0 && S.p[S.me].obj; $('#obj').hidden = !o; if (o) { $('#objx').textContent = o.text; $('#objb').style.width = o.prog[0] / o.prog[1] * 100 + '%'; $('#objn').textContent = o.text.startsWith('Destruir') ? `Restam ${plural(Math.max(0, o.prog[1] - o.prog[0]), 'território', 'territórios')} do alvo` : `${o.prog[0]} de ${o.prog[1]} territórios`; }
  $('#bcartas').hidden = S.me < 0; $('#bcartas b').textContent = S.cards.length || '';
  const h = {}; let ar = null;
  if (me && !running) {
    const own = B.ids.filter(isMine);
    if (S.pending) { h[S.pending.to] = ['#fff', .8, 1]; h[S.pending.from] = ['#fff', .4]; }
    else if (S.phase === 'reinforce') { for (const t of own) if (canPlace(t)) h[t] = ['#fff0c0', .34, 1]; }
    else if (S.phase === 'attack') { if (sel) { h[sel] = ['#fff', .8]; for (const t of foes(sel)) h[t] = ['#ff4a20', t === dst ? 1 : .55, t !== dst]; if (dst) ar = [sel, dst, '#ff7048']; } else for (const t of own) if (S.t[t].n > 1 && foes(t).length) h[t] = ['#fff0c0', .36, 1]; }
    else if (S.phase === 'move') { if (sel) { h[sel] = ['#fff', .8]; for (const t of pals(sel)) h[t] = ['#7dffa0', t === dst ? .9 : .45, t !== dst]; if (dst) ar = [sel, dst, '#a8ffba']; } else for (const t of own) if (S.movable[t] && pals(t).length) h[t] = ['#fff0c0', .3, 1]; }
  }
  if (!running) { B.highlight(h); const k = ar?.join(); if (k !== draw.k) { draw.k = k; B.arrow(...(ar || [])); } } else draw.k = null;
  bar();
}
function zonas() {
  const add = mine() && !running && S.phase === 'reinforce', z = $('#zonas'), key = B.mapa + (add ? JSON.stringify(S.pool) : ''); if (z.childElementCount && zonas.k === key) return; zonas.k = key;
  z.replaceChildren(...contsDe(B.mapa).map(([k, c]) => el('button', { onclick: () => { B.lastTouch = 0; B.zone(k); } }, c.name, add && S.pool[k] ? el('b', {}, '+' + S.pool[k]) : null)), el('button', { onclick: () => { B.saved = null; B.lastTouch = 0; B.home(); } }, 'Mapa todo'), el('span', { className: 'mm' }, el('button', { 'aria-label': 'Afastar', onclick: () => B.zoom(1.35) }, '−'), el('button', { 'aria-label': 'Aproximar', onclick: () => B.zoom(.72) }, '+')));
}
function drawPlayers() {
  if (!S || !room) return;
  $('#jog').replaceChildren(...S.p.map((p, i) => {
    const m = room.m.find((x) => x.seat === i), eng = S.t[MALVINAS.ownerOf]?.o === i;
    const b = el('button', { className: `pj${i === S.turn && S.phase !== 'over' ? ' vez' : ''}${p.alive ? '' : ' morto'}${opened.has(i) ? ' ab' : ''}`, style: `--h:${COLORS[p.color].hex}`, 'aria-expanded': opened.has(i), onclick: () => { opened.has(i) ? opened.delete(i) : opened.add(i); drawPlayers(); } },
      el('div', { className: 'l' }, el('span', { className: 'n' }, p.name + (i === S.me ? ' (você)' : '')), p.bot ? el('small', {}, 'robô') : null, m && !m.bot && m.on ? micIcon(m) : null),
      el('div', { className: 't' }, el('span', {}, el('b', {}, String(p.terr)), ' terr.'), el('span', {}, el('b', {}, String(p.arm)), ' ex.'), el('span', {}, el('b', {}, String(p.cards)), p.cards === 1 ? ' carta' : ' cartas')),
      el('div', { className: 'd' }, p.obj ? p.obj.text + (p.obj.text.startsWith('Destruir') ? '' : ` (${p.obj.prog.join(' de ')})`) : 'Objetivo secreto.', eng ? el('div', {}, 'Tem as Islas Malvinas.') : null, m && !m.bot ? el('div', {}, `${plural(m.wins ?? 0, 'vitória', 'vitórias')} no total`) : null, m && !m.bot && m.id !== meId ? el('u', { role: 'button', onclick: (e) => { e.stopPropagation(); voice.mute.has(m.id) ? voice.mute.delete(m.id) : voice.mute.add(m.id); drawPlayers(); } }, voice.mute.has(m.id) ? 'Voltar a ouvir' : 'Silenciar voz') : null));
    return b;
  }));
}
function bar() {
  const A = $('#acao'); if (!S) return; const put = (...k) => A.replaceChildren(...k.filter((x) => x != null)); const me = mine(), P = (a, b) => el('p', {}, a, b ? el('small', {}, b) : null), bt = (...k) => el('div', { className: 'bt' }, ...k), btn = (t, f, go, dis) => el('button', { className: go ? 'go' : '', disabled: !!dis || waiting, onclick: f }, t);
  A.classList.toggle('espera', !me);
  if (S.phase === 'over') { A.style.display = winShown ? '' : 'none'; put(P(`${S.p[S.winner].name} venceu a partida`), bt(btn('Ver resultado', () => { if ($('#fim').childElementCount) $('#fim').showModal(); }, true))); return; }
  if (!me) { const p = S.p[S.turn], o = S.me >= 0; A.style.display = S.phase === 'over' || document.body.classList.contains('batalha') ? 'none' : ''; put(P(`${p.name} está ${{ reinforce: 'colocando exércitos', attack: 'escolhendo ataques', move: 'deslocando tropas' }[S.phase] || 'jogando'}`, o ? (S.p[S.me].alive ? 'Espere a sua vez. Enquanto isso, dá para conversar e olhar o mapa.' : 'Você está fora, mas pode continuar assistindo.') : 'Você está assistindo.'), o && S.undo === S.me ? bt(btn('Voltar à minha vez', () => act({ a: 'volta' }), true)) : null); return; }
  A.style.display = running ? 'none' : ''; if (running) return;
  const next = () => act({ a: 'next' });
  if (S.pending) { const q = S.pending; put(P(`Você conquistou ${TERR[q.to].name}! Quantos exércitos ocupam?`, q.max > 1 ? 'Pelo menos 1 fica na origem. Com 2 ou 3 você pode continuar atacando de lá.' : `Saindo de ${TERR[q.from].name}`), bt(...Array.from({ length: q.max }, (_, i) => btn(String(i + 1), () => act({ a: 'occupy', n: i + 1 }), i + 1 === q.max)))); return; }
  if (S.phase === 'reinforce') {
    const L = Object.entries(S.pool).filter((x) => x[1] > 0), tot = L.reduce((a, b) => a + b[1], 0), un = Object.keys(S.placed), must = S.cards.length >= 5;
    put(P(tot ? `Coloque ${ex(tot)}` : 'Exércitos colocados', tot ? L.map(([k, v]) => (k === 'any' ? `${v} onde quiser` : `${v} só em ${CONTINENTS[k].name}`)).join(' · ') + '. Toque num território seu.' : S.round === 1 ? 'Na primeira rodada ninguém ataca.' : 'Aperte Próximo para atacar.'),
      tot > 1 ? el('div', { className: 'seg', role: 'group', 'aria-label': 'Exércitos por toque' }, ...[1, 3, 'max'].map((n) => el('button', { className: per === n ? 'on' : '', 'aria-pressed': per === n, onclick: () => { per = n; bar(); } }, n === 'max' ? 'Todos' : '+' + n))) : null,
      bt(un.length ? btn('Desfazer', () => act({ a: 'unplace', t: un.at(-1) })) : null, must ? btn('Trocar cartas', openCards, true) : tot ? null : btn(S.round === 1 ? 'Passar' : 'Próximo', next, true)));
  } else if (S.phase === 'attack') {
    const a = sel && S.t[sel].n, d = dst && S.t[dst].n;
    put(sel && dst ? P(`${TERR[sel].name} (${a}) ataca ${TERR[dst].name} (${d})`, `Chance de conquistar indo até o fim: ${Math.round(chance(a, d) * 100)}%.${a > 2 ? ' Escolha quantos exércitos lutam.' : ''}`) : S.front ? P(`Continuar o ataque a partir de ${TERR[S.front].name}?`, 'Toque num país vermelho ligado a ele, ou passe.') : sel ? P(`${TERR[sel].name} ataca quem?`, 'Toque num país vermelho ligado a ele.') : P('Com qual país você quer atacar?', 'Toque num país seu que esteja piscando, ou passe.'),
      sel && dst && a > 2 ? el('div', { className: 'seg', role: 'group', 'aria-label': 'Exércitos no ataque' }, ...Array.from({ length: Math.min(3, a - 1) }, (_, i) => i + 1).map((n) => { const on = n === Math.min(dice, a - 1, 3); return el('button', { className: on ? 'on' : '', 'aria-pressed': on, title: `Atacar com ${ex(n)}`, onclick: () => { dice = n; bar(); } }, String(n)); })) : null,
      bt(sel && dst ? btn('Atacar', () => go(), true) : null, sel && dst ? btn('Atacar até o fim', () => go(true)) : null, btn('Passar', next)));
  } else {
    if (sel && dst) { const o = el('output', {}, String(amt)), mx = S.movable[sel]; put(P(`De ${TERR[sel].name} para ${TERR[dst].name}`), mx > 1 ? el('input', { type: 'range', min: 1, max: mx, value: amt, 'aria-label': 'Quantos exércitos', oninput: (e) => { amt = +e.target.value; o.textContent = amt; } }) : null, o, bt(btn('Mover', () => { act({ a: 'move', from: sel, to: dst, n: amt }); sel = dst = null; }, true), btn('Cancelar', () => { sel = dst = null; draw(); }))); } else put(P(sel ? `Mover de ${TERR[sel].name} para onde?` : 'Quer mover tropas antes de terminar?', sel ? 'Toque em qualquer país seu, em verde. Os de longe vão de barco.' : 'Toque num território seu e depois em outro seu, mesmo de outro continente. Se não quiser, termine a vez.'), bt(btn('Terminar a vez', next, true)));
  }
}
let warn = null; setInterval(() => { const r = $('#relogio'); if (!S || deadline == null || S.phase === 'over') { r.textContent = ''; return; } const s = Math.max(0, Math.ceil((deadline - Date.now()) / 1000)); r.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; r.classList.toggle('low', s <= 15); if (s <= 10 && s > 0 && mine()) snd.tick(); if (s === 30 && mine() && warn !== deadline) { warn = deadline; toast('Faltam 30 segundos para a sua vez acabar.'); } }, 500);

// ---------- cartas ----------
const FORM = { quadrado: '<rect x="3" y="3" width="18" height="18"/>', triangulo: '<path d="M12 2 22 21H2z"/>', circulo: '<circle cx="12" cy="12" r="10"/>', coringa: '<path d="m12 1 3.2 7.2 7.8.8-5.900 5.200 1.700 7.700L12 18l-6.800 3.900 1.700-7.700L1 9l7.800-.8z"/>' };
const svg = (vb, inner, cls = '') => { const t = el('template'); t.innerHTML = `<svg viewBox="${vb}" class="${cls}" fill="currentColor">${inner}</svg>`; return t.content.firstChild; };
function outline(id) { const ps = B.map.terr[id].polys.slice(0, 12).map((p) => p[0]), xs = ps.flatMap((p) => p.filter((_, i) => !(i & 1))), ys = ps.flatMap((p) => p.filter((_, i) => i & 1)), x = Math.min(...xs), y = Math.min(...ys); return svg(`${x} ${y} ${Math.max(...xs) - x} ${Math.max(...ys) - y}`, ps.map((p) => `<path d="M${p.join(' ')}z"/>`).join('')); }
const okTrade = () => { if (picked.length !== 3) return false; const s = picked.map(cardShape).filter((x) => x !== 'coringa'); return s.length < 3 || new Set(s).size !== 2; };
function openCards() { picked = []; drawCards(); if (!$('#cartas').open) $('#cartas').showModal(); }
function drawCards() {
  const can = mine() && S.phase === 'reinforce' && !running; $('#chint').textContent = S.cards.length ? `Junte 3 figuras iguais ou 3 diferentes para receber ${ex(S.nextTrade)}. Se o território da carta for seu, ele ganha mais 2.${can ? '' : ' A troca é feita no começo da sua jogada.'}` : 'Cada território que você conquistar na sua jogada vale uma carta.';
  $('#mao').replaceChildren(...S.cards.map((c) => el('button', { className: `carta${TERR[c] ? '' : ' curinga'}${S.t[c]?.o === S.me ? ' minha' : ''}`, 'aria-pressed': picked.includes(c), style: TERR[c] ? `--c:${CONTINENTS[TERR[c].cont].cor}` : '', onclick: () => { picked = picked.includes(c) ? picked.filter((x) => x !== c) : [...picked, c].slice(-3); drawCards(); } }, el('span', {}, TERR[c]?.name || 'Coringa'), TERR[c] ? outline(c) : svg('0 0 24 24', FORM.coringa), svg('0 0 24 24', FORM[cardShape(c)], `f ${cardShape(c)}`))));
  $('#trocar').disabled = !can || !okTrade(); $('#trocar').textContent = `Trocar por ${ex(S.nextTrade)}`;
}
$('#bcartas').onclick = openCards; $('#trocar').onclick = () => { act({ a: 'trade', cards: picked }); $('#cartas').close(); };

// ---------- fim ----------
function victory() {
  winShown = true; const w = S.winner, me = w === S.me, p = S.p[w]; snd.win();
  const own = B.ids.filter((t) => S.t[t].o === w); let k = 0; const f = setInterval(() => { if (k++ > 12 || !S) return clearInterval(f); const q = B.at(own[Math.floor(Math.random() * own.length)]); q.y = 4 + Math.random() * 5; B.fx.explode(q, .8, true); snd.boom(.6); }, 330);
  B.home(1500);
  setTimeout(() => { if (!S) return; const d = $('#fim'), st = on.me; d.replaceChildren(el('h2', {}, me ? 'Você venceu!' : `${p.name} venceu`), el('p', { className: 'q' }, p.obj.text), S.me >= 0 && st ? el('div', { className: 'wins' }, el('b', {}, String(st.wins)), el('span', {}, `${st.wins === 1 ? 'vitória sua' : 'vitórias suas'} em ${plural(st.games, 'partida', 'partidas')}`)) : null,
    el('table', {}, el('tr', {}, ...['Jogador', 'Territórios', 'Conquistas', 'Exércitos derrotados', 'Eliminou'].map((x) => el('th', {}, x))), ...[...S.p.keys()].sort((a, b) => (b === w) - (a === w) || S.p[b].terr - S.p[a].terr).map((i) => el('tr', { title: S.p[i].obj.text }, el('td', {}, ...nameTag(i)), ...[S.p[i].terr, S.p[i].st.conq, S.p[i].st.won, S.p[i].st.killed].map((v) => el('td', {}, String(v)))))),
    el('div', { className: 'row end' }, el('button', { onclick: () => d.close() }, 'Ver o mapa'), el('button', { onclick: () => { tx({ t: 'leave' }); left(); } }, 'Sair'), el('button', { className: 'go', onclick: () => tx({ t: 'again' }) }, 'Jogar de novo'))); d.showModal(); bar(); }, 2600);
}

// ---------- ajustes, ajuda, conversa ----------
function applyCfg() { $$('[data-trad]').forEach((b) => { b.classList.toggle('on', cfg.trad); b.setAttribute('aria-pressed', cfg.trad); }); $('[data-cfg=trad]').checked = cfg.trad; snd.setSound(cfg.som); if (B.r) B.setFicha(cfg.peca === 'fichas'); B.autoCam = cfg.cam; B.calm = !cfg.treme; B.autoQ = cfg.q === 'auto'; if (B.r) { const q = cfg.q === 'auto' ? (innerWidth < 820 || (navigator.hardwareConcurrency || 8) <= 4 ? 'media' : 'alta') : cfg.q; if (q !== B.q) B.setQuality(q); } }
$$('[data-cfg]').forEach((x) => { const k = x.dataset.cfg; x.type === 'checkbox' ? (x.checked = cfg[k]) : (x.value = cfg[k]); x.onchange = () => { cfg[k] = x.type === 'checkbox' ? x.checked : x.value; store.set('cfg', cfg); applyCfg(); mandaIdioma(); }; });
$$('[data-open]').forEach((b) => b.addEventListener('click', () => { b.closest('dialog')?.close(); $('#' + b.dataset.open).showModal(); })); $$('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
{ const h = (t, ...p) => [el('h3', {}, t), ...p.map((x) => el('p', {}, x))];
  $('#regras').append(...h('Objetivo', 'Cada jogador recebe um objetivo. Só ele pode ver o seu, e quem cumprir primeiro vence. No fim da partida aparecem todos.'), ...h('Sua vez', 'Colocar: você recebe metade dos seus territórios em exércitos, no mínimo 3, mais o bônus dos continentes que dominar. Na primeira rodada só se colocam exércitos. Começa quem vem depois do último a receber território no sorteio.', 'Atacar: escolha um território seu com 2 ou mais exércitos e depois um inimigo ligado a ele por uma linha. Um exército sempre fica. Cada lado joga até 3 dados, comparados do maior para o menor. Empate é da defesa. Você escolhe se ataca com 1, 2 ou 3 exércitos. Ao conquistar, leva até 3 para lá e deixa pelo menos 1 na origem. Em cada vez há uma só linha de ataque: depois de conquistar, você só continua a partir do país novo, então com 3 seguem no máximo 2 e depois 1. Quando o ataque termina, só dá para mover.', 'Mover: leve tropas entre quaisquer territórios seus, até de um continente a outro. Cada exército anda uma vez.', 'Terminou sem querer? Aperte “Voltar à minha vez” antes que o próximo jogador faça alguma coisa.'), ...h('Bonecos', 'Cada boneco vale 1 exército e todos têm o mesmo tamanho. O número mostra quantos há no território.'), ...h('Islas Malvinas', 'São de quem tem a Argentina e contam como 1 território a mais. Ninguém pode atacá-las: para ficar com elas, tome a Argentina.'), ...h('Cartas', 'Cada território conquistado na jogada vale uma carta, entregue no fim dela. Três figuras iguais ou três diferentes viram exércitos. Com 5 cartas a troca é obrigatória. As trocas valem 4, 6, 8, 10, 12, 15 e depois 5 a mais a cada vez, contando as de todos.', 'Cada carta trocada de um território seu põe mais 2 exércitos nele.', 'Quem elimina um jogador fica com as cartas dele, até completar 5. Se passar, elas são sorteadas.'), ...Object.values(MAPAS).map((M) => el('table', {}, el('caption', {}, M.regiao ? 'Bônus por região, no mapa do Egito Antigo' : M.antigo ? 'Bônus por continente, no mapa do Mundo Antigo' : 'Bônus por continente'), ...contsDe(M.id).map(([, c]) => el('tr', {}, el('td', {}, c.name), el('td', {}, '+' + c.bonus))))), ...h('Câmera', 'Arraste para andar pelo mapa, role ou use dois dedos para aproximar, e arraste com o botão direito para inclinar.')); }
$('#fchat').addEventListener('submit', (e) => { e.preventDefault(); const t = $('#msg').value.trim(); if (t) tx({ t: 'chat', text: t }); $('#msg').value = ''; });
$$('[data-trad]').forEach((b) => { b.onclick = () => { cfg.trad = !cfg.trad; store.set('cfg', cfg); applyCfg(); mandaIdioma(); toast(cfg.trad ? 'Tradução ligada: tudo o que os outros falarem ou escreverem chega no seu idioma.' : 'Tradução desligada.'); }; });
{ let ped = null; const b = $('#instalar'); addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ped = e; b.hidden = false; }); addEventListener('appinstalled', () => { b.hidden = true; }); b.onclick = async () => { const p = ped; ped = null; b.hidden = true; await p?.prompt(); }; }
$('#bchat').onclick = () => { document.body.classList.toggle('chat'); unread = 0; $('#bchat b').textContent = ''; $('#log').scrollTop = 1e9; }; 
addEventListener('pointerdown', () => snd.unlock()); document.addEventListener('visibilitychange', () => { if (!document.hidden) document.title = 'War Online'; });

// ---------- vitrine da tela inicial ----------
let demoOn = false, demoP = Promise.resolve();
const orbit = (dt, T) => { if (!B.demo) return; const a = Math.sin(T * .045) * .55, d = innerWidth < 820 ? 62 : 58, c = B.dc ??= new THREE.Vector3(14, 0, -4); B.cam.position.set(c.x + Math.sin(a) * d, 25 + Math.sin(T * .07) * 5, c.z + Math.cos(a) * d); B.cam.lookAt(c.x - (innerWidth > 1100 ? 3 : 0), 0, c.z); B.ctl.target.set(c.x, 0, c.z); };
function demo() {
  const cs = Object.values(COLORS).map((c) => c.hex).slice(0, 6), own = {}; B.ids.forEach((t) => { own[t] = cs[Math.floor(Math.random() * 6)]; B.setOwner(t, own[t]); B.setCount(t, 2 + Math.floor(Math.random() * 7)); });
  B.demo = true; demoOn = true; B.fly = B.saved = null; const mute = { start() {}, result() {}, round() {}, count() {}, end() {} }, zone = ['franca', 'alemanha', 'polonia', 'moscou', 'egito', 'argelia', 'oriente_medio', 'inglaterra', 'suecia', 'aral'];
  const step = async () => { await wait(900); if (!demoOn || document.hidden) return; const ps = zone.flatMap((a) => NEIGH[a].filter((b) => zone.includes(b) && own[a] !== own[b] && B.n[a] > 3).map((b) => [a, b])), q = ps[Math.floor(Math.random() * ps.length)]; if (!q) return; const [from, to] = q; let a = B.n[from], d = B.n[to]; const rounds = []; while (d > 0 && a > 1 && rounds.length < 4) { const m = Math.min(3, a - 1, d), ld = Math.min(m, Math.random() < .7 ? m : 1); rounds.push({ a: [6], d: [1], la: m - ld, ld }); a -= m - ld; d -= ld; } B.autoCam = false; await playBattle(B, { from, to, a0: B.n[from], d0: B.n[to], rounds, won: d <= 0 }, own[from], own[to], mute); if (d <= 0) own[to] = own[from]; if (demoOn) { B.setCount(from, B.n[from] + 3); B.setCount(to, B.n[to] + 2); } };
  (async () => { while (demoOn) { demoP = step().catch(console.error); await demoP; if (document.hidden) await wait(1000); } })();
}

// ---------- idioma ----------
function poeIdioma(id) { usar(id); snd.setLang(idioma().voz); $$('[data-atual]').forEach((b) => { b.textContent = idioma().nome; }); mandaIdioma(); }
async function pedeIdioma(primeiro) { const id = await escolher((t, v) => { snd.setLang(v); snd.say(t); }, primeiro); store.set('idioma', id); poeIdioma(id); }
$$('[data-idioma]').forEach((b) => b.addEventListener('click', () => { b.closest('dialog')?.close(); pedeIdioma(false); }));
poeIdioma(store.get('idioma', 'pt'));

// guarda o jogo no aparelho, para abrir sem internet
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then((r) => setTimeout(() => {
  const l = [...performance.getEntriesByType('resource').map((e) => e.name), '/', ...['map', 'engine', 'bot', 'salas', 'sorte'].map((x) => `/shared/${x}.js`), ...Object.values(MAPAS).flatMap((m) => [...m.arq, m.foto]), ...(idioma().extra ? [`/js/idiomas/${idioma().id}.js`] : [])].map((u) => new URL(u, location.origin)).filter((u) => u.origin === location.origin && !['/link', '/ws', '/health'].includes(u.pathname)).map((u) => u.pathname);
  r.active?.postMessage({ guarda: [...new Set(l)] });
}, 4000)).catch((e) => console.warn('sem modo offline:', e.message));

homeCor(); drawMic(); window.WAR = { faltam, tr, usar, B, get S() { return S; }, get busy() { return running; } }; // para depuração
B.init((p) => $('#load').style.setProperty('--p', p * 100 + '%')).then(async () => { B.ups.add(orbit); applyCfg(); document.body.classList.remove('loading'); demo(); if (!store.get('idioma')) await pedeIdioma(true); connect(); }).catch((e) => { console.error(e); $('#load b').textContent = 'Este navegador não conseguiu abrir o tabuleiro 3D. Ative a aceleração por hardware ou tente outro navegador.'; });

// os botões de continente ficam sempre logo abaixo da missão, seja qual for o tamanho do texto
new ResizeObserver(() => { const b = $('#obj').getBoundingClientRect(); $('#zonas').style.top = b.height ? `${Math.round(b.bottom) + 8}px` : ''; }).observe($('#obj'));

// Aula rápida antes da partida, ilustrada com pedaços do próprio mapa.
const NS = 'http://www.w3.org/2000/svg', R = '#d8342a', A = '#2a68e0', N = '#77715f';
export function mini(map, { view, cor = {}, n = {}, liga = [], seta, foco = [], ilhas }) {
  const [x, y, w, h] = view, at = (t) => map.terr[t].anchor, o = [`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#20465c"/>`];
  for (const [id, t] of Object.entries(map.terr)) { const [ax, ay] = t.anchor; if (ax < x - 14 || ax > x + w + 14 || ay < y - 14 || ay > y + h + 14) continue; o.push(`<path d="${t.polys.map((p) => 'M' + p[0].map((v) => v.toFixed(2)).join(' ') + 'z').join('')}" fill="${cor[id] || N}" stroke="${foco.includes(id) ? '#fff' : '#14120d'}" stroke-width="${foco.includes(id) ? .5 : .22}"/>`); }
  for (const [a, b, mar] of liga) o.push(`<path d="M${at(a)} L${at(b)}" stroke="#ffd23c" stroke-width=".55" ${mar ? 'stroke-dasharray="1.3 .8"' : ''} fill="none"/>`);
  if (seta) { const [p, q] = seta.map(at), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2 - 5, d = Math.hypot(q[0] - mx, q[1] - my), u = [(q[0] - mx) / d, (q[1] - my) / d], e = [q[0] - u[0] * 1.8, q[1] - u[1] * 1.8]; o.push(`<path d="M${p} Q${mx} ${my} ${e}" stroke="#fff" stroke-width=".9" fill="none"/><path d="M${e[0] + u[0] * 1.8} ${e[1] + u[1] * 1.8} L${e[0] - u[1] * 1.3} ${e[1] + u[0] * 1.3} L${e[0] + u[1] * 1.3} ${e[1] - u[0] * 1.3}z" fill="#fff"/>`); }
  for (const [id, v] of Object.entries(n)) { const [ax, ay] = at(id); o.push(`<circle cx="${ax}" cy="${ay}" r="1.75" fill="#17140e" stroke="#fff" stroke-width=".25"/><text x="${ax}" y="${ay + .75}" font-size="2.1" font-weight="700" text-anchor="middle" fill="#fff">${v}</text>`); }
  if (ilhas) { const [ax, ay] = at('malvinas'); o.push(`<circle cx="${ax}" cy="${ay}" r="2.6" fill="none" stroke="#ffd23c" stroke-width=".4"/><text x="${ax + 3.4}" y="${ay + .7}" font-size="2.1" font-weight="700" fill="#fff">Islas Malvinas</text>`); }
  return `<svg xmlns="${NS}" viewBox="${view.join(' ')}" role="img" aria-hidden="true">${o.join('')}</svg>`;
}
const SUL = [-60, -4, 68, 39], base = { brasil: R, venezuela: R, peru: A, argentina: A, argelia: A, congo: A, sudao: A, egito: R, mexico: A };
const PASSOS = [
  ['Cumpra o seu objetivo', 'Você recebe um objetivo, como conquistar dois continentes ou 24 territórios. Quem cumprir primeiro o seu vence. Ele fica sempre à vista no canto da tela.', { view: [-80, -42, 160, 82], cor: Object.fromEntries('alasca mackenzie groenlandia vancouver ottawa labrador california nova_york mexico argelia egito sudao congo africa_sul madagascar'.split(' ').map((t) => [t, R])) }],
  ['1. Coloque os seus exércitos', 'No começo da sua vez você ganha exércitos. Escolha quantos pôr por toque e toque nos seus territórios. Aproxime pelo nome do continente ou com a roda do mouse. Na primeira rodada só se faz isso.', { view: SUL, cor: base, n: { brasil: '+3', venezuela: '+1' }, foco: ['brasil', 'venezuela'] }],
  ['Veja quem alcança quem', 'As linhas ligam os países que podem se atacar. O Brasil, por exemplo, alcança Venezuela, Peru, Argentina e, pelo mar, a Argélia. Toque num país para ver só as ligações dele.', { view: SUL, cor: base, foco: ['brasil'], liga: [['brasil', 'venezuela'], ['brasil', 'peru'], ['brasil', 'argentina'], ['brasil', 'argelia', 1]] }],
  ['2. Ataque', 'Toque no seu país, que precisa ter 2 exércitos ou mais, e depois no país que quer atacar. Escolha com quantos lutar, de 1 a 3, e aperte Atacar. O maior dado ganha de cada par, e empate é da defesa. Se conquistar, leve até 3 exércitos: nesta vez você só continua atacando de lá.', { view: SUL, cor: base, n: { brasil: 6, argentina: 2 }, foco: ['brasil', 'argentina'], seta: ['brasil', 'argentina'] }],
  ['3. Passe a vez', 'Não quer atacar mais? Aperte Passar. Antes de terminar, você ainda pode mover tropas entre quaisquer países seus, até de outro continente. Cada território conquistado vale uma carta, e 3 cartas viram mais exércitos.', { view: SUL, cor: { ...base, argentina: R }, n: { venezuela: 4, brasil: 2 }, foco: ['venezuela', 'brasil'], seta: ['venezuela', 'brasil'] }],
  ['Islas Malvinas', 'São de quem tem a Argentina e contam como 1 território a mais. Ninguém pode atacá-las: para ficar com elas, conquiste a Argentina.', { view: [-50, 14, 40, 26], cor: { argentina: R, malvinas: R, brasil: A, peru: A }, foco: ['argentina'], ilhas: true }],
];
export function openTutorial(map) {
  const d = document.querySelector('#aula'); let i = 0;
  const btn = (t, f, go) => { const b = document.createElement('button'); b.textContent = t; b.onclick = f; if (go) b.className = 'go'; return b; };
  const draw = () => {
    const [t, x, m] = PASSOS[i], fig = document.createElement('div'), h = document.createElement('h2'), p = document.createElement('p'), r = document.createElement('div'), c = document.createElement('small'), last = i === PASSOS.length - 1;
    fig.className = 'fig'; fig.innerHTML = mini(map, m); h.textContent = t; p.textContent = x; c.textContent = `${i + 1} de ${PASSOS.length}`; r.className = 'row end';
    r.append(c, last ? '' : btn('Pular', () => d.close()), i ? btn('Voltar', () => { i--; draw(); }) : '', btn(last ? 'Entendi, vamos jogar' : 'Próximo', () => { if (last) d.close(); else { i++; draw(); } }, true)); d.replaceChildren(fig, h, p, r); r.lastChild.focus();
  };
  draw(); if (!d.open) d.showModal();
}

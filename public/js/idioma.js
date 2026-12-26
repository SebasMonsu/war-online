// Idioma do jogo. O código escreve em português; aqui cada texto que aparece na tela é trocado pelo do idioma escolhido.
import { TEXTOS, CORES } from './textos.js';

export const IDIOMAS = [
  { id: 'pt', nome: 'Português', voz: 'pt-BR', col: 0 }, { id: 'es', nome: 'Español', voz: 'es-AR', col: 1 },
  { id: 'en', nome: 'English', voz: 'en-US', col: 2 }, { id: 'fr', nome: 'Français', voz: 'fr-FR', col: 3 },
  { id: 'de', nome: 'Deutsch', voz: 'de-DE', col: 4 },
  // estes ficam cada um no seu arquivo, baixado só quando alguém escolhe
  ...[['it', 'Italiano', 'it-IT'], ['zh', '中文', 'zh-CN'], ['hi', 'हिन्दी', 'hi-IN'], ['ar', 'العربية', 'ar-SA'], ['ru', 'Русский', 'ru-RU'], ['ja', '日本語', 'ja-JP'], ['ko', '한국어', 'ko-KR'], ['tr', 'Türkçe', 'tr-TR'], ['id', 'Bahasa Indonesia', 'id-ID'], ['vi', 'Tiếng Việt', 'vi-VN'], ['pl', 'Polski', 'pl-PL'], ['uk', 'Українська', 'uk-UA'], ['nl', 'Nederlands', 'nl-NL']].map(([id, nome, voz]) => ({ id, nome, voz, col: 2, extra: true })),
];
const rows = (s) => s.trim().split('\n').map((l) => l.split(' | '));
const R = rows(TEXTOS), C = rows(CORES), norm = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
let atual = IDIOMAS[0], exact = new Map(), pats = [], cores = new Map();
export const faltam = new Set(); // textos sem tradução, para conferência

/** Troca as tabelas para o idioma atual; o que faltar num idioma extra aparece em inglês. */
function compile() {
  const x = atual.dic, em = (r) => x?.default[r[0]] ?? r[atual.col];
  exact = new Map(); pats = []; cores = new Map(C.map((r, i) => [norm(r[0]), x?.cores[i] ?? r[atual.col]]));
  if (x) for (const [k, v] of Object.entries(x.default)) if (!k.includes('{')) exact.set(k, v);
  for (const r of R) {
    if (!r[0].includes('{')) { exact.set(r[0], em(r)); continue; }
    const kinds = {}, order = []; const re = r[0].split(/(\{[tlcn]?\d\})/).map((p) => { const m = p.match(/^\{([tlcn]?)(\d)\}$/); if (!m) return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); kinds[m[2]] = m[1]; order.push(m[2]); return m[1] === 'n' ? '(\\d+)' : '([^]+?)'; }).join('');
    pats.push({ re: new RegExp(`^${re}$`), kinds, order, out: em(r), w: r[0].replace(/\{.*?\}/g, '').length });
  }
  pats.sort((a, b) => b.w - a.w); // o mais específico primeiro
}
function core(s) {
  const e = exact.get(s); if (e != null) return e;
  if (s.includes(' · ')) return s.split(' · ').map((x) => core(x) ?? x).join(' · ');
  for (const p of pats) {
    const m = p.re.exec(s); if (!m) continue; const v = {};
    p.order.forEach((k, i) => { const x = m[i + 1], t = p.kinds[k]; v[k] = t === 't' ? core(x) ?? x : t === 'l' ? x.split(', ').map((y) => core(y) ?? y).join(', ') : t === 'c' ? (cores.get(norm(x)) ?? x).toLowerCase() : x; });
    return p.out.replace(/\{[tlcn]?(\d)\}/g, (_, k) => v[k]);
  }
  return null;
}
/** Traduz um texto do jogo; o que não conhece (nomes, códigos) volta igual. */
export function tr(s) {
  if (!atual.col || !s || !/\p{L}/u.test(s)) return s;
  const [, a, m, b] = s.match(/^(\s*)([^]*?)(\s*)$/), o = core(m); if (o == null) { faltam.add(m); return s; } return a + o + b;
}
export const trCor = (s) => cores.get(norm(s)) ?? s;
export const idioma = () => atual;

// ---------- tela ----------
const ATR = ['title', 'placeholder', 'aria-label'], src = new WeakMap(), fora = (e) => !e || e.closest('.ch,[translate=no],script,style');
function texto(n) { if (fora(n.parentElement)) return; let r = src.get(n); if (!r || n.data !== r.out) src.set(n, (r = { in: n.data })); r.out = n.parentElement.id === 'cornome' ? trCor(r.in) : tr(r.in); if (n.data !== r.out) n.data = r.out; }
function atributos(e) { if (fora(e)) return; const q = e.parentElement?.classList.contains('cores') ? trCor : tr; let m = src.get(e); if (!m) src.set(e, (m = {})); for (const a of ATR) { const v = e.getAttribute(a); if (v == null) continue; let r = m[a]; if (!r || v !== r.out) r = m[a] = { in: v }; r.out = q(r.in); if (v !== r.out) e.setAttribute(a, r.out); } }
function varre(n) {
  if (n.nodeType === 3) return texto(n); if (n.nodeType !== 1) return; atributos(n);
  const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); while (w.nextNode()) w.currentNode.nodeType === 3 ? texto(w.currentNode) : atributos(w.currentNode);
}
new MutationObserver((l) => { for (const m of l) { if (m.type === 'childList') m.addedNodes.forEach(varre); else if (m.type === 'characterData') texto(m.target); else atributos(m.target); } }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATR });

const aplica = () => { compile(); document.documentElement.lang = atual.voz; document.body.dir = atual.id === 'ar' ? 'rtl' : 'ltr'; varre(document.body); };
export function usar(id) {
  const x = atual = IDIOMAS.find((x) => x.id === id) || IDIOMAS[0]; aplica(); if (!x.extra || x.dic) return Promise.resolve();
  return import(`./idiomas/${x.id}.js`).then((m) => { x.dic = m; if (atual === x) aplica(); }, (e) => console.error('idioma', x.id, e));
}

// ---------- escolha ----------
/** Todos os nomes de cada idioma nas línguas do jogo: “espanhol”, “español”, “Spanish”, “espagnol”. */
for (const x of IDIOMAS) x.nomes = [...new Set([x.nome, ...IDIOMAS.map((y) => { try { return new Intl.DisplayNames([y.id], { type: 'language' }).of(x.id); } catch { return x.id; } })].map(norm))];
const comeca = (x, q) => x.nomes.some((n) => n.startsWith(q));
export const achar = (frase) => { const f = norm(frase); return IDIOMAS.find((x) => x.nomes.some((n) => f.includes(n))) || null; };

/** Abre a escolha e devolve o id escolhido. `falar(texto, voz)` lê a pergunta em voz alta. */
export function escolher(falar, primeiro) {
  const d = document.querySelector('#idioma'), q = d.querySelector('input'), ul = d.querySelector('ul'), mic = d.querySelector('[data-ouvir]'), av = d.querySelector('.hint'), h = d.querySelector('h2');
  const nav = IDIOMAS.find((x) => navigator.language?.toLowerCase().startsWith(x.id)) || IDIOMAS[0];
  if (primeiro) usar(nav.id);
  return new Promise((ok) => {
    let rec = null, feito = false; const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const fim = (x) => { if (feito) return; feito = true; rec?.abort(); d.close(); ok(x.id); };
    const lista = () => { const f = norm(q.value), l = IDIOMAS.filter((x) => !f || comeca(x, f)); ul.replaceChildren(...l.map((x) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.translate = false; b.lang = x.id; b.textContent = x.nome; b.setAttribute('aria-current', String(x === atual)); b.onclick = () => fim(x); li.append(b); return li; })); av.textContent = l.length ? '' : 'Nenhum idioma começa assim.'; return l; };
    q.value = ''; q.oninput = lista; d.querySelector('form').onsubmit = (e) => { e.preventDefault(); const l = lista(); if (q.value && l.length) fim(l[0]); };
    mic.onclick = () => {
      if (!Rec) { av.textContent = 'Este navegador não reconhece a fala. Escreva ou toque num idioma.'; q.focus(); return; }
      if (rec) return rec.stop(); window.speechSynthesis?.cancel(); rec = new Rec(); rec.lang = navigator.language || 'pt-BR'; rec.maxAlternatives = 5; let achou = false;
      rec.onresult = (e) => { for (const a of e.results[0]) { const x = achar(a.transcript); if (x) { achou = true; fim(x); return; } } };
      rec.onend = () => { rec = null; mic.textContent = 'Falar'; mic.classList.remove('on'); if (!achou && !feito) av.textContent = 'Não entendi. Tente de novo ou toque num idioma.'; };
      rec.onerror = () => {}; mic.textContent = 'Ouvindo…'; mic.classList.add('on'); av.textContent = ''; try { rec.start(); } catch { rec.onend(); }
    };
    d.oncancel = (e) => { if (primeiro) e.preventDefault(); }; d.onclose = () => { if (!feito) { feito = true; rec?.abort(); ok(atual.id); } };
    lista(); d.showModal(); mic.focus();
    // o navegador só deixa falar depois de um toque; se bloquear, a pergunta fica escrita na tela
    falar(tr('Que idioma você quer falar?'), atual.voz);
  });
}
compile();

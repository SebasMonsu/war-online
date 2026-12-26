// Ranking permanente: partidas, lutas e vitórias de cada jogador, guardado em data/stats.json. Nunca é zerado; há uma cópia por dia ao lado.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const ZERO = { wins: 0, games: 0, lutas: 0, conq: 0, killed: 0, won: 0, streak: 0, best: 0 }, COPIAS = 30;
const TESTE = createHash('sha256').update('teste-do-ranking-permanente').digest('hex').slice(0, 24); // jogador usado para conferir a hospedagem: nunca aparece na tabela
export class Stats {
  constructor(file) { this.file = file; this.dir = path.join(path.dirname(file), 'copias-ranking'); this.d = this.carrega(); }
  copias() { try { return fs.readdirSync(this.dir).filter((f) => /^ranking-\d{4}-\d\d-\d\d\.json$/.test(f)).sort(); } catch { return []; } }
  /** Lê o ranking; se o arquivo sumiu ou estragou, volta com a cópia boa mais nova. */
  carrega() {
    const le = (f) => { const d = JSON.parse(fs.readFileSync(f, 'utf8')); if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('formato inesperado'); return d; };
    try { return le(this.file); } catch (e) { if (e.code !== 'ENOENT') { console.error('stats.json ilegível, guardando cópia:', e.message); fs.copyFileSync(this.file, this.file + '.ruim'); } }
    for (const f of this.copias().reverse()) try { const d = le(path.join(this.dir, f)); console.log('Ranking recuperado da cópia', f); return d; } catch {}
    return {};
  }
  key(token) { return createHash('sha256').update(token).digest('hex').slice(0, 24); }
  get(token) { return { ...ZERO, ...this.d[this.key(token)] }; }
  record(token, name, won, st) {
    const s = this.get(token);
    s.name = name; s.games++; s.lutas += st.lutas || 0; s.conq += st.conq; s.killed += st.killed; s.won += st.won;
    if (won) { s.wins++; s.streak++; s.best = Math.max(s.best, s.streak); } else s.streak = 0;
    s.last = new Date().toISOString();
    this.d[this.key(token)] = s; this.save();
  }
  save() {
    const tmp = this.file + '.tmp', s = JSON.stringify(this.d); fs.writeFileSync(tmp, s); fs.renameSync(tmp, this.file);
    try { fs.mkdirSync(this.dir, { recursive: true }); fs.writeFileSync(path.join(this.dir, `ranking-${new Date().toISOString().slice(0, 10)}.json`), s); for (const f of this.copias().slice(0, -COPIAS)) fs.rmSync(path.join(this.dir, f)); } catch (e) { console.error('cópia do ranking:', e.message); }
  }
  /** Os `n` primeiros e, se ficar de fora, a linha de quem pergunta. */
  top(n = 10, token) {
    const eu = token && this.key(token), l = Object.entries(this.d).filter(([k]) => k !== TESTE).sort(([, a], [, b]) => b.wins - a.wins || (b.lutas || 0) - (a.lutas || 0) || a.games - b.games);
    return l.map(([k, { name, wins, games, lutas = 0 }], i) => ({ pos: i + 1, name, wins, games, lutas, ...(k === eu ? { eu: true } : {}) })).filter((x) => x.pos <= n || x.eu);
  }
}

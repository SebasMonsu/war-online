// Placar permanente: vitórias e números de cada jogador, guardado em data/stats.json.
import fs from 'node:fs';
import { createHash } from 'node:crypto';

export class Stats {
  constructor(file) { this.file = file; this.d = {}; try { this.d = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') { console.error('stats.json ilegível, guardando cópia:', e.message); fs.copyFileSync(file, file + '.ruim'); } } }
  key(token) { return createHash('sha256').update(token).digest('hex').slice(0, 24); }
  get(token) { const s = this.d[this.key(token)]; return { wins: 0, games: 0, conq: 0, killed: 0, won: 0, streak: 0, best: 0, ...s }; }
  record(token, name, won, st) {
    const s = this.get(token);
    s.name = name; s.games++; s.conq += st.conq; s.killed += st.killed; s.won += st.won;
    if (won) { s.wins++; s.streak++; s.best = Math.max(s.best, s.streak); } else s.streak = 0;
    s.last = new Date().toISOString();
    this.d[this.key(token)] = s; this.save();
  }
  save() { const tmp = this.file + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(this.d)); fs.renameSync(tmp, this.file); }
  top(n = 10) { return Object.values(this.d).sort((a, b) => b.wins - a.wins || a.games - b.games).slice(0, n).map(({ name, wins, games, conq }) => ({ name, wins, games, conq })); }
}

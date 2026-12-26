// Ranking num banco Postgres de fora (DATABASE_URL). Serve para hospedagens que apagam os arquivos, como o plano gratuito do Render.
// O arquivo local vira só uma cópia: cada partida entra no banco uma vez e, se o banco não responder, fica na fila até conseguir.
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { Stats } from './stats.js';

const C = ['wins', 'games', 'lutas', 'conq', 'killed', 'won', 'streak', 'best'];
const CRIA = `create table if not exists war_ranking (k text primary key, name text not null, ${C.map((c) => c + ' integer not null default 0').join(', ')}, last timestamptz not null default now());
create table if not exists war_partidas (id uuid primary key, k text not null, name text not null, venceu boolean not null, lutas integer not null, conq integer not null, killed integer not null, won integer not null, quando timestamptz not null)`;
// Um comando só: ou a partida e a soma entram juntas, ou nada entra. Repetir o mesmo id não soma de novo.
const SOMA = `with p as (insert into war_partidas values ($1,$2,$3,$4,$5,$6,$7,$8,$9) on conflict (id) do nothing returning *)
insert into war_ranking as r (k,name,wins,games,lutas,conq,killed,won,streak,best,last)
select k,name,venceu::int,1,lutas,conq,killed,won,venceu::int,venceu::int,quando from p
on conflict (k) do update set name=excluded.name, wins=r.wins+excluded.wins, games=r.games+1, lutas=r.lutas+excluded.lutas, conq=r.conq+excluded.conq, killed=r.killed+excluded.killed, won=r.won+excluded.won,
streak=case when excluded.wins=1 then r.streak+1 else 0 end, best=greatest(r.best, case when excluded.wins=1 then r.streak+1 else 0 end), last=excluded.last`;
const ANTIGO = `insert into war_ranking (k,name,${C},last) values ($1,$2,${C.map((_, i) => '$' + (i + 3))},$11) on conflict (k) do nothing`;

/** Aceita também o texto colado como num arquivo .env (DATABASE_URL="postgresql://…"). */
export const endereco = (t) => t.match(/postgres(?:ql)?:\/\/[^\s'"]+/)?.[0] ?? t.trim();

export async function conecta(url) {
  const { default: pg } = await import('pg');
  const pool = new pg.Pool({ connectionString: url, max: 2, connectionTimeoutMillis: 15000, query_timeout: 15000, idleTimeoutMillis: 10000 });
  pool.on('error', (e) => console.error('[ranking] conexão caiu:', e.code || e.message)); // o banco dorme sozinho: é normal
  return pool;
}

export class StatsBanco extends Stats {
  constructor(file, db, espera = 15000) {
    super(file); this.db = db; this.espera = espera; this.fila = []; this.pronto = false;
    this.fFila = path.join(path.dirname(file), 'ranking-fila.json'); this.fAntes = path.join(path.dirname(file), 'ranking-importar.json');
    try { this.fila = JSON.parse(fs.readFileSync(this.fFila, 'utf8')); } catch {}
    // ranking que já existia só neste computador: vai para o banco uma única vez
    if (!fs.existsSync(this.fAntes) && !fs.existsSync(this.fAntes + '.feito') && Object.keys(this.d).length) fs.writeFileSync(this.fAntes, JSON.stringify(this.d));
  }
  guardaFila() { try { fs.writeFileSync(this.fFila + '.tmp', JSON.stringify(this.fila)); fs.renameSync(this.fFila + '.tmp', this.fFila); } catch (e) { console.error('[ranking] fila:', e.message); } }
  record(token, name, won, st) {
    super.record(token, name, won, st); // aparece na hora
    this.fila.push([randomUUID(), this.key(token), name, !!won, st.lutas || 0, st.conq, st.killed, st.won, new Date().toISOString()]); this.guardaFila(); this.envia();
  }
  /** Manda o que falta e relê o ranking. Nunca lança erro: tenta de novo sozinho. */
  envia() { return this.indo ??= this.passa().finally(() => { this.indo = null; }); }
  async passa() {
    clearTimeout(this.t);
    try {
      if (!this.pronto) {
        for (const c of CRIA.split(';')) await this.db.query(c);
        if (fs.existsSync(this.fAntes)) { for (const [k, x] of Object.entries(JSON.parse(fs.readFileSync(this.fAntes, 'utf8')))) await this.db.query(ANTIGO, [k, x.name || '?', ...C.map((c) => x[c] || 0), x.last || new Date().toISOString()]); fs.renameSync(this.fAntes, this.fAntes + '.feito'); }
        this.pronto = true;
      }
      let r; do {
        while (this.fila.length) { await this.db.query(SOMA, this.fila[0]); this.fila.shift(); this.guardaFila(); }
        ({ rows: r } = await this.db.query('select * from war_ranking'));
      } while (this.fila.length); // terminou uma partida enquanto lia
      this.d = Object.fromEntries(r.map(({ k, ...x }) => [k, x])); this.save(); return true;
    } catch (e) { console.error(`[ranking] banco não respondeu (${e.code || e.message}); ${this.fila.length} partida(s) na fila`); this.t = setTimeout(() => this.envia(), this.espera); this.t.unref?.(); return false; }
  }
}

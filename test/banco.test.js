// O ranking no banco: soma certo, não conta duas vezes, sobrevive a arquivos apagados e a queda do banco.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { StatsBanco, endereco } from '../game/banco.js';
import { Stats } from '../game/stats.js';
const { PGlite } = await import('@electric-sql/pglite').catch(() => ({}));
const ST = { conq: 3, killed: 1, won: 9, lutas: 7 }, A = 'a'.repeat(20), B = 'b'.repeat(20);
test('ranking no banco', { skip: !PGlite && 'falta @electric-sql/pglite' }, async () => {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'banco-')), pg = new PGlite(); let fora = false, perde = false; const pasta = (n) => { fs.mkdirSync(path.join(raiz, n)); return path.join(raiz, n, 'stats.json'); };
  const db = { query: async (q, p) => { if (fora) throw new Error('fora do ar'); const r = await pg.query(q, p); if (perde) { perde = false; throw new Error('resposta perdida'); } return r; } }, novo = (f) => new StatsBanco(f, db, 1e6);
  const ve = (s, t) => { const x = s.get(t); return [x.wins, x.games, x.lutas, x.streak, x.best]; };
  try {
    const f1 = pasta('um'); new Stats(f1).record(A, 'Ana', true, ST); // ranking antigo, só em arquivo
    let s = novo(f1); assert.ok(await s.envia()); assert.deepEqual(ve(s, A), [1, 1, 7, 1, 1]);
    s.record(A, 'Ana', true, ST); s.record(B, 'Beto', false, ST); await s.envia(); await s.envia(); assert.deepEqual(ve(s, A), [2, 2, 14, 2, 2]);
    s = novo(f1); await s.envia(); assert.deepEqual(ve(s, A), [2, 2, 14, 2, 2]); // reiniciar não importa de novo
    s = novo(pasta('dois')); await s.envia(); assert.deepEqual(ve(s, A), [2, 2, 14, 2, 2]); assert.equal(s.top()[1].name, 'Beto'); // pasta vazia: tudo volta
    fora = true; s.record(A, 'Ana', false, ST); await s.envia(); assert.equal(s.fila.length, 1); assert.deepEqual(ve(s, A), [2, 3, 21, 0, 2]);
    fora = false; s = novo(path.join(raiz, 'dois', 'stats.json')); assert.equal(s.fila.length, 1); perde = false; s.pronto = true; perde = true; assert.equal(await s.envia(), false); // gravou, mas a resposta se perdeu
    await s.envia(); assert.equal(s.fila.length, 0); assert.deepEqual(ve(s, A), [2, 3, 21, 0, 2]); // não somou duas vezes
    assert.equal((await pg.query('select count(*)::int n from war_partidas')).rows[0].n, 3);
  } finally { await pg.close(); fs.rmSync(raiz, { recursive: true, force: true }); }
});
test('endereço do banco colado de vários jeitos', () => {
  const u = 'postgresql://eu:x@a-pooler.neon.tech/db?sslmode=require&channel_binding=require';
  for (const t of [u, ` ${u}\n`, `DATABASE_URL=${u}`, `DATABASE_URL="${u}"\nOUTRA=1`, `'${u}'`]) assert.equal(endereco(t), u);
});

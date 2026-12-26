// O ranking não se perde e nenhum idioma fica com texto faltando.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Stats } from '../game/stats.js';
import { TEXTOS } from '../public/js/textos.js';
const ST = { conq: 3, killed: 1, won: 9, lost: 0, lutas: 7 };
test('ranking: sobrevive a reinício, arquivo estragado e arquivo apagado', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rank-')), f = path.join(dir, 'stats.json');
  try {
    let s = new Stats(f); s.record('a'.repeat(20), 'Ana', true, ST); s.record('b'.repeat(20), 'Beto', false, ST); s.record('a'.repeat(20), 'Ana', true, ST);
    const bom = (x) => { const t = x.top(1, 'b'.repeat(20)); assert.deepEqual(t.map((r) => [r.pos, r.name, r.wins, r.games, r.lutas, !!r.eu]), [[1, 'Ana', 2, 2, 14, false], [2, 'Beto', 0, 1, 7, true]]); };
    s.record('teste-do-ranking-permanente', 'Teste', true, ST); assert.equal(s.top().length, 2); // o jogador de teste não aparece
    bom(new Stats(f)); fs.writeFileSync(f, '{"quebrado'); bom(new Stats(f)); fs.rmSync(f); s = new Stats(f); bom(s);
    fs.writeFileSync(f, JSON.stringify({ x: { name: 'Antigo', wins: 1, games: 2, conq: 0, killed: 0, won: 0 } })); assert.equal(new Stats(f).top()[0].lutas, 0); // dados de antes de contar lutas
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
const buracos = (s) => (s.match(/\{[tlcn]?\d\}/g) || []).sort().join();
test('idiomas: todos os textos existem e têm os mesmos espaços para nomes e números', async () => {
  const R = TEXTOS.trim().split('\n').map((l) => l.split(' | ')); for (const r of R) { assert.equal(r.length, 5, r[0]); for (const x of r) assert.equal(buracos(x), buracos(r[0]), r[0]); }
  const L = fs.readdirSync(new URL('../public/js/idiomas/', import.meta.url)); assert.equal(L.length, 13);
  for (const f of L) { const m = await import('../public/js/idiomas/' + f); assert.equal(m.cores.length, 10); for (const [k] of R) { assert.ok(m.default[k], `${f}: ${k}`); assert.equal(buracos(m.default[k]), buracos(k), `${f}: ${k}`); } }
});

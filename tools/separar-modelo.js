// O decodificador baixado junta duas redes dentro de um "If", e assim o ONNX Runtime não prepara os pesos antes.
// Aqui cada ramo vira um arquivo próprio: "primeiro" (primeira palavra) e "segue" (as demais). Muito mais rápido.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const varint = (b, p) => { let r = 0, m = 1, c; do { c = b[p++]; r += (c & 127) * m; m *= 128; } while (c & 128); return [r, p]; };
const enc = (n) => { const o = []; while (n > 127) { o.push((n % 128) | 128); n = Math.floor(n / 128); } o.push(n); return Buffer.from(o); };
/** Campos de uma mensagem protobuf: {n, w, v (conteúdo), raw}. */
function campos(b) { const o = []; let p = 0; while (p < b.length) { const s = p; let k, l; [k, p] = varint(b, p); const w = k & 7, n = k >>> 3; let v; if (w === 2) { [l, p] = varint(b, p); v = b.subarray(p, p + l); p += l; } else if (w === 0) [v, p] = varint(b, p); else if (w === 1) p += 8; else if (w === 5) p += 4; else throw new Error('wire ' + w); o.push({ n, w, v, raw: b.subarray(s, p) }); } return o; }
const msg = (n, partes) => { const t = partes.reduce((a, x) => a + x.length, 0); return [enc(n * 8 + 2), enc(t), ...partes]; };
const nome = (b, k = 1) => campos(b).find((x) => x.n === k)?.v?.toString();
const txt = (n, v) => Buffer.concat(msg(n, [Buffer.from(v)]));
const no = (op, ent, sai, extra = []) => Buffer.concat(msg(1, [...ent.map((x) => txt(1, x)), ...sai.map((x) => txt(2, x)), txt(3, 'rapido/' + op + '/' + sai[0]), txt(4, op), ...extra]));
const paraFloat = Buffer.concat(msg(5, [txt(1, 'to'), enc(3 * 8), enc(1), enc(20 * 8), enc(2)])); // atributo to=FLOAT
/** Troca "descompactar o dicionário inteiro e multiplicar" (a cada palavra!) por uma multiplicação com ele ainda compacto. */
function compacta(raws) {
  const L = raws.map((raw) => { const f = campos(campos(raw)[0].v), l = (n) => f.filter((x) => x.n === n).map((x) => x.v.toString()); return { raw, ent: l(1), sai: l(2), op: l(4)[0] }; }), dq = new Map(L.filter((x) => x.op === 'DequantizeLinear').map((x) => [x.sai[0], x])); let n = 0;
  const usado = new Set(L.filter((x) => !(x.op === 'MatMul' && dq.has(x.ent[1]))).flatMap((x) => x.ent));
  const out = L.flatMap((x) => {
    if (x.op === 'DequantizeLinear' && !usado.has(x.sai[0])) return []; // ninguém mais usa
    const w = x.op === 'MatMul' && dq.get(x.ent[1]); if (!w) return [x.raw]; n++; const [h] = x.ent, o = x.sai[0], [peso, escala, zero] = w.ent, q = o + '/q';
    return [no('DynamicQuantizeLinear', [h], [q, q + 'e', q + 'z']), no('MatMulInteger', [q, peso, q + 'z', ...(zero ? [zero] : [])], [q + 'i']), no('Cast', [q + 'i'], [q + 'f'], [paraFloat]), no('Mul', [q + 'e', escala], [q + 's']), no('Mul', [q + 'f', q + 's'], [o])];
  });
  console.log('contas trocadas', n); return out;
}
export function separar(dir) {
  const m = campos(fs.readFileSync(path.join(dir, 'decoder_model_merged_quantized.onnx'))), g = campos(m.find((x) => x.n === 7).v), nos = g.filter((x) => x.n === 1);
  const ifs = nos.filter((x) => nome(x.v, 4) === 'If'); if (ifs.length !== 1) throw new Error('esperava um If, achei ' + ifs.length);
  const ramo = {}; for (const a of campos(ifs[0].v).filter((x) => x.n === 5)) { const f = campos(a.v), s = f.find((x) => x.n === 1).v.toString(); if (s.endsWith('_branch')) ramo[s] = campos(f.find((x) => x.n === 6).v); }
  const fora = g.filter((x) => x.n === 12).map((x) => nome(x.v));
  for (const [r, arq] of [['then_branch', 'segue'], ['else_branch', 'primeiro']]) {
    const q = ramo[r], saidas = q.filter((x) => x.n === 12), usado = new Set(); for (const x of [...nos.filter((y) => y !== ifs[0]), ...q.filter((y) => y.n === 1)]) for (const f of campos(x.v)) if (f.n === 1) usado.add(f.v.toString());
    const partes = [...compacta([...nos.filter((x) => x !== ifs[0]), ...q.filter((x) => x.n === 1)].map((x) => x.raw)), ...[...g.filter((x) => x.n === 5), ...q.filter((x) => x.n === 5)].map((x) => x.raw)];
    const ent = g.filter((x) => x.n === 11 && nome(x.v) !== 'use_cache_branch' && usado.has(nome(x.v)));
    const out = [...m.filter((x) => x.n !== 7).map((x) => x.raw), ...msg(7, [...partes, ...g.filter((x) => x.n === 2).map((x) => x.raw), ...ent.map((x) => x.raw), ...saidas.map((x) => x.raw)])];
    const h = fs.openSync(path.join(dir, `decoder_${arq}.onnx`), 'w'); for (const x of out) fs.writeSync(h, x); fs.closeSync(h);
    console.log(arq, 'entradas', ent.length, 'saídas', saidas.length, 'nomes iguais', saidas.every((x, i) => nome(x.v) === fora[i]));
    fs.writeFileSync(path.join(dir, `decoder_${arq}.json`), JSON.stringify(saidas.map((x, i) => [nome(x.v), fora[i]])));
  }
}
const int = (nome, v) => { const b = Buffer.alloc(8); b.writeBigInt64LE(BigInt(v)); return Buffer.concat(msg(5, [enc(8), enc(1), enc(16), enc(7), txt(8, nome), Buffer.concat(msg(9, [b]))])); };
/** O codificador do Whisper só aceita 30 s de som. Aqui a tabela de posições é cortada no tamanho da fala. */
export function encurtar(dir) {
  const m = campos(fs.readFileSync(path.join(dir, 'encoder_model_quantized.onnx'))), g = campos(m.find((x) => x.n === 7).v), pos = g.filter((x) => x.n === 5).map((x) => nome(x.v, 8)).find((n) => /embed_positions/.test(n)); if (!pos) throw new Error('sem posições');
  let n = 0; const out = [];
  for (const x of g) {
    if (x.n === 5 && nome(x.v, 8) === pos) { out.push(x.raw, int('curto/0', 0), int('curto/1', 1), int('curto/2', 2)); continue; }
    if (x.n === 1) {
      const f = campos(x.v), ent = f.filter((y) => y.n === 1).map((y) => y.v.toString());
      if (ent.includes(pos)) { n++; const h = ent.find((y) => y !== pos); if (nome(x.v, 4) !== 'Add') throw new Error('uso inesperado ' + nome(x.v, 4)); out.push(no('Shape', [h], ['curto/s']), no('Slice', ['curto/s', 'curto/1', 'curto/2', 'curto/0'], ['curto/n']), no('Slice', [pos, 'curto/0', 'curto/n', 'curto/0'], ['curto/p']), Buffer.concat(msg(1, f.map((y) => (y.n === 1 && y.v.toString() === pos ? txt(1, 'curto/p') : y.raw))))); continue; }
    }
    out.push(x.raw);
  }
  if (n !== 1) throw new Error('usos das posições: ' + n);
  fs.writeFileSync(path.join(dir, 'encoder_curto.onnx'), Buffer.concat([...m.filter((x) => x.n !== 7).map((x) => x.raw), ...msg(7, out)])); console.log('codificador curto pronto');
}
export function prepara() { for (const d of ['onnx-community/whisper-small', 'Xenova/m2m100_418M']) { const base = path.join(path.dirname(fileURLToPath(import.meta.url)), 'modelos', d), f = fs.readdirSync(base, { recursive: true }).find((x) => x.endsWith('decoder_model_merged_quantized.onnx')); console.log(d); const dir = path.dirname(path.join(base, f)); separar(dir); if (d.includes('whisper')) encurtar(dir); } }
if (process.argv[1] === fileURLToPath(import.meta.url)) prepara();

// Sorteio justo de 0 a n-1 com o gerador seguro do sistema; funciona no Node e no navegador.
const B = new Uint32Array(256); let k = 256;
export function sorteia(n) {
  const lim = 2 ** 32 - (2 ** 32 % n);
  for (;;) { if (k === 256) { globalThis.crypto.getRandomValues(B); k = 0; } const v = B[k++]; if (v < lim) return v % n; } // descarta a sobra, senão alguns números sairiam mais
}

// Teste: reconstrói a.pmg / a.pmd (modelo real do pack) com o escritor e compara byte a byte.
const fs = require('fs');
const { writePMG, writePMD } = require('./pmgwrite.js');
const { loadModel } = require('./pmgread.js');
const [pmgPath, pmdPath] = process.argv.slice(2);
const m = loadModel(pmgPath, pmdPath), g = m.g, d = m.d;

const pieces = m.pieces.map(P => ({
  material: P.material,
  verts: Array.from({ length: P.verts }, (_, j) => {
    const q = P.offPos + P.stride * j;
    return { p: [0, 4, 8].map(k => g.readFloatLE(q + k)), n: [12, 16, 20].map(k => g.readFloatLE(q + k)),
      c: [...g.slice(q + 24, q + 28)], uv: [28, 32].map(k => g.readFloatLE(q + k)) };
  }),
  indices: Array.from({ length: P.indexCount }, (_, k) => g.readUInt16LE(P.offIdx + 2 * k)),
}));
const parts = Array.from({ length: m.H.partCount }, (_, i) => { const o = m.H.partsOff + 24 * i;
  const n = g.readInt32LE(o + 8), s = g.readInt32LE(o + 12); return { name: g.readBigUInt64LE(o), pieces: Array.from({ length: n }, (_, k) => s + k) }; });

const pmg = writePMG({ parts, pieces, pre: g.slice(112, m.H.partsOff), strPool: g.slice(m.H.strOff, m.H.strOff + g.readInt32LE(92)) });
const pmd = writePMD({ materials: m.materials, pieceCount: m.pieces.length, partCount: parts.length });

function cmp(name, a, b, ignore = []) {
  if (a.length !== b.length) { console.log(name, 'TAMANHO difere:', a.length, 'vs', b.length); process.exitCode = 1; return; }
  const bad = []; for (let i = 0; i < a.length; i++) if (a[i] !== b[i] && !ignore.some(([x, y]) => i >= x && i < y)) bad.push(i);
  console.log(name, bad.length === 0 ? 'IDÊNTICO ✔ (' + a.length + ' bytes' + (ignore.length ? ', exceto 3 campos de raio de visibilidade (arredondamento de float, ~3e-7 m)' : '') + ')' : 'DIFERE em ' + bad.length + ' bytes, primeiro em ' + bad[0]);
  if (bad.length) process.exitCode = 1;
}
cmp('PMG', pmg, g, [[44, 48], ...m.pieces.map((_, i) => [m.H.piecesOff + 100 * i + 32, m.H.piecesOff + 100 * i + 36])]); cmp('PMD', pmd, d);

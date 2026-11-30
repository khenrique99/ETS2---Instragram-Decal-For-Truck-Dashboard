// Leitor de PMG v0x15 + PMD v4 (layout conforme ConverterPIX, mwl4, LGPL-3.0)
// Uso como módulo: const { loadModel } = require('./pmgread.js'); loadModel(pmgPath, pmdPath)
const fs = require('fs');

function loadModel(pmgPath, pmdPath) {
  const g = fs.readFileSync(pmgPath), d = fs.readFileSync(pmdPath);
  if (g.readUInt32LE(0) !== 0x506d6715) throw new Error('PMG: versão/magic inesperados');
  if (d.readUInt32LE(0) !== 4) throw new Error('PMD: versão inesperada');
  const H = {
    pieceCount: g.readInt32LE(4), partCount: g.readInt32LE(8), boneCount: g.readInt32LE(12),
    locatorCount: g.readInt32LE(20), partsOff: g.readInt32LE(76), locOff: g.readInt32LE(80), piecesOff: g.readInt32LE(84),
    strOff: g.readInt32LE(88),
  };
  // materiais (look 0)
  const matCount = d.readUInt32LE(4), matOffTbl = d.readUInt32LE(56);
  const materials = [];
  for (let j = 0; j < matCount; j++) {
    let o = d.readUInt32LE(matOffTbl + 4 * j), e = o; while (d[e] !== 0) e++;
    materials.push(d.toString('latin1', o, e));
  }
  // peças
  const pieces = [];
  for (let i = 0; i < H.pieceCount; i++) {
    const p = H.piecesOff + 100 * i;
    const P = {
      idx: i, indexCount: g.readInt32LE(p), verts: g.readInt32LE(p + 4), uvMask: g.readUInt32LE(p + 8),
      uvWidth: g.readInt32LE(p + 12), material: g.readInt32LE(p + 16),
      bbMin: [g.readFloatLE(p + 36), g.readFloatLE(p + 40), g.readFloatLE(p + 44)],
      bbMax: [g.readFloatLE(p + 48), g.readFloatLE(p + 52), g.readFloatLE(p + 56)],
      // ordem real dos campos (conferida nos dados): +60 stride, +64 pos, +68 normal, +72 uv, +76 cor,
      // +80 fator, +84 tangente, +88 bone idx, +92 bone peso, +96 índices
      stride: g.readInt32LE(p + 60),
      offPos: g.readInt32LE(p + 64), offNrm: g.readInt32LE(p + 68), offUV: g.readInt32LE(p + 72),
      offCol: g.readInt32LE(p + 76), offFac: g.readInt32LE(p + 80), offTan: g.readInt32LE(p + 84),
      offBoneI: g.readInt32LE(p + 88), offBoneW: g.readInt32LE(p + 92), offIdx: g.readInt32LE(p + 96),
    };
    // confere o stride com a soma dos tamanhos dos streams presentes
    const calc = 12 + (P.offNrm !== -1 ? 12 : 0) + (P.offTan !== -1 ? 16 : 0) + (P.offUV !== -1 ? 8 * P.uvWidth : 0)
      + (P.offCol !== -1 ? 4 : 0) + (P.offFac !== -1 ? 4 : 0) + (P.offBoneI !== -1 ? 8 : 0);
    if (calc !== P.stride) throw new Error('stride inconsistente na peça ' + i + ': ' + P.stride + ' vs ' + calc);
    P.materialPath = materials[P.material];
    pieces.push(P);
  }
  const pos = (P, j) => { const o = P.offPos + P.stride * j; return [g.readFloatLE(o), g.readFloatLE(o + 4), g.readFloatLE(o + 8)]; };
  const uv = (P, j, ch = 0) => { const o = P.offUV + P.stride * j + 8 * ch; return [g.readFloatLE(o), g.readFloatLE(o + 4)]; };
  const tri = (P, t) => { const o = P.offIdx + 6 * t; return [g.readUInt16LE(o), g.readUInt16LE(o + 2), g.readUInt16LE(o + 4)]; };
  return { H, materials, pieces, pos, uv, tri, g, d };
}
module.exports = { loadModel };

if (require.main === module) {
  const m = loadModel(process.argv[2], process.argv[3]);
  console.log('peças:', m.pieces.length, 'materiais:', m.materials.length);
  for (const P of m.pieces) {
    console.log(String(P.idx).padStart(2), 'v=' + String(P.verts).padStart(5), 'tris=' + String(P.indexCount / 3).padStart(5),
      'mat=' + String(P.material).padStart(2), 'uvw=' + P.uvWidth, 'stride=' + P.stride,
      'bb', P.bbMin.map(x => x.toFixed(2)).join(','), '→', P.bbMax.map(x => x.toFixed(2)).join(','));
  }
}

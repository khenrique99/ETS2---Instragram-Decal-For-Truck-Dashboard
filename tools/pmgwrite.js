// Escritor de PMG v0x15 + PMD v4 para modelos estáticos simples (sem esqueleto, sem locators).
// Layout verificado contra arquivos reais do pack (ver test_pmgwrite.js: reproduz a.pmg/a.pmd byte a byte).
const A = '\0' + '0123456789' + 'abcdefghijklmnopqrstuvwxyz' + '_';
function token(s) { let v = 0n; for (let i = s.length - 1; i >= 0; i--) { const k = A.indexOf(s[i].toLowerCase()); if (k < 0) throw new Error('char inválido em token: ' + s[i]); v = v * 38n + BigInt(k); } return v; }

// pieces: [{ material, verts:[{p:[x,y,z], n:[x,y,z], c:[r,g,b,a], uv:[u,v]}], indices:[...] }]
// parts : [{ name:'partes', pieces:[idx...] }]
// opts.pre : 14 bytes entre o cabeçalho (112) e a 1ª seção (conteúdo não usado pelo carregador; copiado do molde)
// opts.strPool : conteúdo do pool de strings
function writePMG({ parts, pieces, pre, strPool }) {
  const HDR = 112, PRE = pre.length;
  const partsOff = HDR + PRE, partsSize = 24 * parts.length;
  const locOff = partsOff + partsSize, piecesOff = locOff;            // 0 locators
  const strOff = piecesOff + 100 * pieces.length, vtxOff = strOff + strPool.length;
  const STRIDE = 36;
  const vtxSize = pieces.reduce((s, p) => s + p.verts.length * STRIDE, 0);
  const idxOff = vtxOff + vtxSize, idxSize = pieces.reduce((s, p) => s + p.indices.length * 2, 0);
  const buf = Buffer.alloc(idxOff + idxSize);

  // caixa e esfera envolventes (centro = meio da caixa; "diag" = distância do centro ao vértice mais distante)
  const bbOf = list => { const mn = [1e30, 1e30, 1e30], mx = [-1e30, -1e30, -1e30]; for (const v of list) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], v.p[k]); mx[k] = Math.max(mx[k], v.p[k]); } return { mn, mx, c: mn.map((x, k) => (x + mx[k]) / 2) }; };
  const diagOf = (list, c) => Math.max(...list.map(v => Math.hypot(v.p[0] - c[0], v.p[1] - c[1], v.p[2] - c[2])));
  const all = pieces.flatMap(p => p.verts), BB = bbOf(all), diag = diagOf(all, BB.c);

  buf.writeUInt32LE(0x506d6715, 0);
  buf.writeInt32LE(pieces.length, 4); buf.writeInt32LE(parts.length, 8); buf.writeInt32LE(0, 12); buf.writeInt32LE(0, 16); buf.writeInt32LE(0, 20);
  BB.c.forEach((x, k) => buf.writeFloatLE(x, 32 + 4 * k)); buf.writeFloatLE(diag, 44);
  BB.mn.forEach((x, k) => buf.writeFloatLE(x, 48 + 4 * k)); BB.mx.forEach((x, k) => buf.writeFloatLE(x, 60 + 4 * k));
  buf.writeInt32LE(partsOff, 72); buf.writeInt32LE(partsOff, 76); buf.writeInt32LE(locOff, 80); buf.writeInt32LE(piecesOff, 84);
  buf.writeInt32LE(strOff, 88); buf.writeInt32LE(strPool.length, 92);
  buf.writeInt32LE(vtxOff, 96); buf.writeInt32LE(vtxSize, 100); buf.writeInt32LE(idxOff, 104); buf.writeInt32LE(idxSize, 108);
  pre.copy(buf, HDR);

  parts.forEach((pt, i) => {
    const o = partsOff + 24 * i; buf.writeBigUInt64LE(typeof pt.name === 'bigint' ? pt.name : token(pt.name), o);
    buf.writeInt32LE(pt.pieces.length, o + 8); buf.writeInt32LE(pt.pieces[0], o + 12); buf.writeInt32LE(0, o + 16); buf.writeInt32LE(0, o + 20);
  });
  strPool.copy(buf, strOff);

  let vo = vtxOff, io = idxOff;
  pieces.forEach((P, i) => {
    const o = piecesOff + 100 * i, bb = bbOf(P.verts), dg = diagOf(P.verts, bb.c);
    buf.writeInt32LE(P.indices.length, o); buf.writeInt32LE(P.verts.length, o + 4); buf.writeUInt32LE(0xfffffff0, o + 8);
    buf.writeInt32LE(1, o + 12); buf.writeInt32LE(P.material, o + 16);
    bb.c.forEach((x, k) => buf.writeFloatLE(x, o + 20 + 4 * k)); buf.writeFloatLE(dg, o + 32);
    bb.mn.forEach((x, k) => buf.writeFloatLE(x, o + 36 + 4 * k)); bb.mx.forEach((x, k) => buf.writeFloatLE(x, o + 48 + 4 * k));
    buf.writeInt32LE(STRIDE, o + 60); buf.writeInt32LE(vo, o + 64); buf.writeInt32LE(vo + 12, o + 68); buf.writeInt32LE(vo + 28, o + 72);
    buf.writeInt32LE(vo + 24, o + 76); for (const k of [80, 84, 88, 92]) buf.writeInt32LE(-1, o + k); buf.writeInt32LE(io, o + 96);
    P.verts.forEach((v, j) => { const q = vo + STRIDE * j;
      v.p.forEach((x, k) => buf.writeFloatLE(x, q + 4 * k)); v.n.forEach((x, k) => buf.writeFloatLE(x, q + 12 + 4 * k));
      v.c.forEach((x, k) => buf.writeUInt8(x, q + 24 + k)); v.uv.forEach((x, k) => buf.writeFloatLE(x, q + 28 + 4 * k)); });
    P.indices.forEach((x, j) => buf.writeUInt16LE(x, io + 2 * j));
    vo += P.verts.length * STRIDE; io += P.indices.length * 2;
  });
  return buf;
}

// materials: ['/caminho/arquivo.mat', ...]; partCount: nº de partes (cada uma com o atributo 'visible'=1)
function writePMD({ materials, pieceCount, partCount, look = 'default', variant = 'default' }) {
  const L = 1, V = 1, M = materials.length, P = partCount, AT = partCount;
  const lookOff = 64, varOff = lookOff + 8 * L, linkOff = varOff + 8 * V, defOff = linkOff + 8 * P;
  const valOff = defOff + 16 * AT, valSize = 4 * AT, matTbl = valOff + V * valSize, matData = matTbl + 4 * L * M;
  const strs = materials.map(s => Buffer.from(s + '\0', 'latin1')), blockSize = strs.reduce((s, b) => s + b.length, 0);
  const buf = Buffer.alloc(matData + blockSize);
  [4, M, L, pieceCount, V, P, AT, valSize, blockSize, lookOff, varOff, linkOff, valOff, defOff, matTbl, matData].forEach((x, i) => buf.writeUInt32LE(x, 4 * i));
  buf.writeBigUInt64LE(token(look), lookOff); buf.writeBigUInt64LE(token(variant), varOff);
  for (let i = 0; i < P; i++) { buf.writeInt32LE(i, linkOff + 8 * i); buf.writeInt32LE(i + 1, linkOff + 8 * i + 4); }
  for (let i = 0; i < AT; i++) { const o = defOff + 16 * i; buf.writeBigUInt64LE(token('visible'), o); buf.writeInt32LE(0, o + 8); buf.writeInt32LE(4 * i, o + 12); }
  for (let i = 0; i < AT; i++) buf.writeInt32LE(1, valOff + 4 * i);
  let o = matData; for (let i = 0; i < M; i++) { buf.writeUInt32LE(o, matTbl + 4 * i); strs[i].copy(buf, o); o += strs[i].length; }
  return buf;
}
module.exports = { token, writePMG, writePMD };

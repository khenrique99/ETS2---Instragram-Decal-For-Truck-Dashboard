/* ===== modelo 3D do adesivo + arquivos do mod (sem DOM; funciona no navegador e no Node) ===== */

/* Geometria 24_gt no referencial steering_w; o arquivo-base usa set_dashbrd só como entrada do construtor local. */
const PATCH = /*PATCH_JSON*/null/*END_PATCH_JSON*/;   // projeção do olho (make_patch2.js) + ponto de fixação set_dashbrd

/* ---- tokens do SCS (base 38) ---- */
const TOKEN_ALPHA = '\0' + '0123456789' + 'abcdefghijklmnopqrstuvwxyz' + '_';
function scsToken(s) {
  let v = 0n;
  for (let i = s.length - 1; i >= 0; i--) { const k = TOKEN_ALPHA.indexOf(s[i].toLowerCase()); if (k < 0) throw new Error('caractere inválido no token: ' + s[i]); v = v * 38n + BigInt(k); }
  return v;
}

/* ---- escritor de PMG v0x15 (modelo estático: 1+ peças, sem esqueleto/locators). Layout validado byte a byte contra a.pmg do pack ---- */
const PMG_PRE = Uint8Array.from([0, 0, 0, 0, 6, 0, 0, 0, 0x36, 0xc8, 0xfd, 0x19, 0xbf, 0]);   // 14 bytes entre cabeçalho e 1ª seção (copiados de modelo real)
const PMG_STR = Uint8Array.from([0, 0x61, 0x72, 0x74, 0x65, 0x73]);                           // pool de strings (sem locators: não usado)
function writePMG({ parts, pieces }) {
  const HDR = 112, STRIDE = 36;
  const partsOff = HDR + PMG_PRE.length, locOff = partsOff + 24 * parts.length, piecesOff = locOff;
  const strOff = piecesOff + 100 * pieces.length, vtxOff = strOff + PMG_STR.length;
  const vtxSize = pieces.reduce((s, p) => s + p.verts.length * STRIDE, 0), idxOff = vtxOff + vtxSize;
  const idxSize = pieces.reduce((s, p) => s + p.indices.length * 2, 0);
  const out = new Uint8Array(idxOff + idxSize), dv = new DataView(out.buffer);
  const bbOf = list => { const mn = [1e30, 1e30, 1e30], mx = [-1e30, -1e30, -1e30]; for (const v of list) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], v.p[k]); mx[k] = Math.max(mx[k], v.p[k]); } return { mn, mx, c: mn.map((x, k) => (x + mx[k]) / 2) }; };
  const diagOf = (list, c) => Math.max(...list.map(v => Math.hypot(v.p[0] - c[0], v.p[1] - c[1], v.p[2] - c[2])));
  const all = pieces.flatMap(p => p.verts), BB = bbOf(all), diag = diagOf(all, BB.c);
  const L = (o, v) => dv.setInt32(o, v, true), F = (o, v) => dv.setFloat32(o, v, true);
  dv.setUint32(0, 0x506d6715, true); L(4, pieces.length); L(8, parts.length); L(12, 0); L(16, 0); L(20, 0);
  BB.c.forEach((x, k) => F(32 + 4 * k, x)); F(44, diag); BB.mn.forEach((x, k) => F(48 + 4 * k, x)); BB.mx.forEach((x, k) => F(60 + 4 * k, x));
  L(72, partsOff); L(76, partsOff); L(80, locOff); L(84, piecesOff); L(88, strOff); L(92, PMG_STR.length);
  L(96, vtxOff); L(100, vtxSize); L(104, idxOff); L(108, idxSize);
  out.set(PMG_PRE, HDR); out.set(PMG_STR, strOff);
  parts.forEach((pt, i) => { const o = partsOff + 24 * i; dv.setBigUint64(o, scsToken(pt.name), true); L(o + 8, pt.pieces.length); L(o + 12, pt.pieces[0]); L(o + 16, 0); L(o + 20, 0); });
  let vo = vtxOff, io = idxOff;
  pieces.forEach((P, i) => {
    const o = piecesOff + 100 * i, bb = bbOf(P.verts), dg = diagOf(P.verts, bb.c);
    L(o, P.indices.length); L(o + 4, P.verts.length); dv.setUint32(o + 8, 0xfffffff0, true); L(o + 12, 1); L(o + 16, P.material);
    bb.c.forEach((x, k) => F(o + 20 + 4 * k, x)); F(o + 32, dg); bb.mn.forEach((x, k) => F(o + 36 + 4 * k, x)); bb.mx.forEach((x, k) => F(o + 48 + 4 * k, x));
    L(o + 60, STRIDE); L(o + 64, vo); L(o + 68, vo + 12); L(o + 72, vo + 28); L(o + 76, vo + 24);
    for (const k of [80, 84, 88, 92]) L(o + k, -1); L(o + 96, io);
    P.verts.forEach((v, j) => { const q = vo + STRIDE * j;
      v.p.forEach((x, k) => F(q + 4 * k, x)); v.n.forEach((x, k) => F(q + 12 + 4 * k, x));
      v.c.forEach((x, k) => { out[q + 24 + k] = x; }); v.uv.forEach((x, k) => F(q + 28 + 4 * k, x)); });
    P.indices.forEach((x, j) => dv.setUint16(io + 2 * j, x, true));
    vo += P.verts.length * STRIDE; io += P.indices.length * 2;
  });
  return out;
}

/* ---- escritor de PMD v4 (1 look, 1 variante, atributo 'visible' por parte). Validado byte a byte contra a.pmd ---- */
function writePMD({ materials, pieceCount, partCount }) {
  const L = 1, V = 1, M = materials.length, P = partCount, AT = partCount;
  const lookOff = 64, varOff = lookOff + 8 * L, linkOff = varOff + 8 * V, defOff = linkOff + 8 * P;
  const valOff = defOff + 16 * AT, valSize = 4 * AT, matTbl = valOff + V * valSize, matData = matTbl + 4 * L * M;
  const strs = materials.map(s => enc.encode(s + '\0')), blockSize = strs.reduce((s, b) => s + b.length, 0);
  const out = new Uint8Array(matData + blockSize), dv = new DataView(out.buffer);
  [4, M, L, pieceCount, V, P, AT, valSize, blockSize, lookOff, varOff, linkOff, valOff, defOff, matTbl, matData].forEach((x, i) => dv.setUint32(4 * i, x, true));
  dv.setBigUint64(lookOff, scsToken('default'), true); dv.setBigUint64(varOff, scsToken('default'), true);
  for (let i = 0; i < P; i++) { dv.setInt32(linkOff + 8 * i, i, true); dv.setInt32(linkOff + 8 * i + 4, i + 1, true); }
  for (let i = 0; i < AT; i++) { const o = defOff + 16 * i; dv.setBigUint64(o, scsToken('visible'), true); dv.setInt32(o + 8, 0, true); dv.setInt32(o + 12, 4 * i, true); }
  for (let i = 0; i < AT; i++) dv.setInt32(valOff + 4 * i, 1, true);
  let o = matData; for (let i = 0; i < M; i++) { dv.setUint32(matTbl + 4 * i, o, true); out.set(strs[i], o); o += strs[i].length; }
  return out;
}

/* ---- geometria: mapa de projeção no referencial do volante; conversão final para o slot de acessório ---- */
/* Cada ponto amostrado é relativo ao locator real do volante. O arquivo-base passa por set_dashbrd apenas
   para fornecer as coordenadas que o construtor final integra ao interior. */
const RATIO = 4;                                              // textura 1024x256
const BAND = { tTop: 0.0155, tBottom: -0.0300, sMax: 0.145 };  // região contínua da peça de plástico (ver make_patch2.js)
function patchPoint(s, t, P = PATCH) {
  const fs = Math.min(P.ns - 1.0001, Math.max(0, (s - P.s0) / P.ds)), ft = Math.min(P.nt - 1.0001, Math.max(0, (t - P.t0) / P.dt));
  const i = Math.floor(fs), j = Math.floor(ft), tx = fs - i, ty = ft - j, g = (a, b) => P.pos[b * P.ns + a];
  const local = [0, 1, 2].map(k => (g(i, j)[k] * (1 - tx) + g(i + 1, j)[k] * tx) * (1 - ty) + (g(i, j + 1)[k] * (1 - tx) + g(i + 1, j + 1)[k] * tx) * ty);
  const R = quatMat(P.steering.quat), origin = P.steering.pos;
  return [0, 1, 2].map(k => R[k][0] * local[0] + R[k][1] * local[1] + R[k][2] * local[2] + origin[k]);
}
function quatMat(q) { const [w, x, y, z] = q;
  return [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]]; }
const mulT = (R, v) => [0, 1, 2].map(i => R[0][i] * v[0] + R[1][i] * v[1] + R[2][i] * v[2]);   // R^T · v  (mundo → local do ponto de fixação)
const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* limites permitidos para a largura w: devolve a altura h, o deslocamento lateral máximo e a faixa de t do centro */
function stickerLimits(w, band = BAND) {
  const h = w / RATIO;
  return { h, xRange: Math.max(0, band.sMax - w / 2), tLo: band.tBottom + h / 2, tHi: band.tTop - h / 2 };
}
/* width (m no plano), xoff (m, + = direita), yfrac (0 = embaixo … 1 = em cima) */
function buildStickerMesh({ width = 0.14, xoff = 0, yfrac = 0.5, patch = PATCH, band = BAND } = {}) {
  const lim = stickerLimits(width, band); if (lim.tHi < lim.tLo) throw new Error('adesivo largo demais para a área');
  const cs = Math.max(-lim.xRange, Math.min(lim.xRange, xoff)), ct = lim.tLo + (lim.tHi - lim.tLo) * Math.max(0, Math.min(1, yfrac));
  const R = quatMat(patch.locator.quat), pos = patch.locator.pos, eye = patch.eye, lift = 0.0025, hs = 0.003;
  const nu = Math.max(4, Math.round(width / 0.008)), nv = 12, H = width / RATIO, verts = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const s = cs - width / 2 + width * i / nu, t = ct + H / 2 - H * j / nv, P = patchPoint(s, t, patch);
    let n = vcross(vsub(patchPoint(s + hs, t, patch), patchPoint(s - hs, t, patch)), vsub(patchPoint(s, t + hs, patch), patchPoint(s, t - hs, patch)));
    const l = Math.hypot(...n); n = n.map(q => q / l); if (vdot(n, vsub(eye, P)) < 0) n = n.map(q => -q);   // normal voltada para o olho
    const w = [P[0] + n[0] * lift, P[1] + n[1] * lift, P[2] + n[2] * lift];
    verts.push({ p: mulT(R, vsub(w, pos)), n: mulT(R, n), c: [255, 255, 255, 255], uv: [i / nu, j / nv] });
  }
  const id = (i, j) => j * (nu + 1) + i, indices = [];
  const tri = (a, b, c) => { // convenção do jogo (conferida em modelos reais): cross(e1,e2)·normal < 0
    const A = verts[a].p, B = verts[b].p, C = verts[c].p, cr = vcross(vsub(B, A), vsub(C, A));
    if (vdot(cr, verts[a].n) > 0) indices.push(a, c, b); else indices.push(a, b, c); };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { tri(id(i, j), id(i + 1, j), id(i, j + 1)); tri(id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)); }
  return { verts, indices, center: [cs, ct], width, height: H };
}

/* ---- .tobj binário (2D). 'flags' = 16 bytes a partir do offset 24; molde: texturas reais do pack ---- */
const TOBJ_DECAL = [2, 0, 1, 1, 1, 0, 2, 2, 0, 1, 0, 0, 0, 1, 0, 0];   // adesivo_dont_toxe (clamp, diffuse)
const TOBJ_ICON = [2, 0, 3, 3, 3, 0, 2, 0, 0, 1, 0, 0, 0, 1, 0, 0];    // /material/ui/accessory/tcd.tobj
function makeTobj(ddsPath, flags = TOBJ_DECAL) {
  const p = enc.encode(ddsPath), buf = new Uint8Array(48 + p.length), dv = new DataView(buf.buffer);
  dv.setUint32(0, 0x70B10A01, true); dv.setUint32(20, 1, true); buf.set(flags, 24);
  dv.setBigUint64(40, BigInt(p.length), true); buf.set(p, 48); return buf;
}

/* ---- arquivos do mod ---- */
const MOD_DIR = 'vehicle/truck/upgrade/interior_decors/insta_sticker_wheel';
const ICON_DIR = 'material/ui/accessory';
const ICON_NAME = 'insta_tag_wheel';
const MOD_ID = 'instawheel';
const HOOKUP_ID = MOD_ID;
const CRLF = a => a.join('\r\n') + '\r\n';
function buildModFiles(rgba, w, h, handle, icon, opts = {}) {
  handle = cleanHandle(handle);
  if (!handle) throw new Error('Digite um usuário válido.');
  const mesh = buildStickerMesh(opts);
  const pmg = writePMG({ parts: [{ name: 'insta_tag', pieces: [0] }], pieces: [{ material: 0, verts: mesh.verts, indices: mesh.indices }] });
  const pmd = writePMD({ materials: ['/' + MOD_DIR + '/insta_tag.mat'], pieceCount: 1, partCount: 1 });
  const mat = CRLF(['effect : "eut2.dif.spec.add.env.over.rfx" {', '\tadditional_ambient : 0.000000', '\tdiffuse : { 1.000000 , 1.000000 , 1.000000 }',
    '\tenv_factor : { 1.000000 , 1.000000 , 1.000000 }', '\tfresnel : { 0.200000 , 0.900000 }', '\treflection : 0.000000', '\tshininess : 10.000000',
    '\tspecular : { 0.022201 , 0.022201 , 0.022201 }', '\ttexture : "texture_base" {', '\t\tsource : "/' + MOD_DIR + '/insta_tag.tobj"', '\t\tu_address : clamp', '\t\tv_address : clamp', '\t}',
    '\ttexture : "texture_reflection" {', '\t\tsource : "/material/environment/soft_reflection/soft_reflection.tobj"', '\t\tmip_filter : none', '\t\tu_address : clamp', '\t\tv_address : clamp', '\t\tw_address : clamp', '\t}', '}']);
  const iconMat = CRLF(['material : "ui"', '{', '\ttexture : "' + ICON_NAME + '.tobj"', '\ttexture_name : "texture"', '}']);
  const storage = CRLF(['SiiNunit', '{', '@include "addon_hookups/' + HOOKUP_ID + '.sii"', '}']);
  const hookup = CRLF(['accessory_hookup_int_data : ' + HOOKUP_ID + '.addon_hookup', '{', '\tname: "Instagram @' + handle + ' (volante)"', '\ticon: "' + ICON_NAME + '"', '\tpart_type: aftermarket',
    '\tmodel: "/' + MOD_DIR + '/insta_tag.pmd"', '\tsuitable_for[]: "set_dashbrd"', '\tprice: 100', '\tunlock: 0', '}']);
  const manifest = CRLF(['SiiNunit', '{', 'mod_package : .' + MOD_ID + ' {', '\tpackage_version: "0.3"', '\tdisplay_name: "[BASE - NAO ATIVAR] Insta Sticker FH5 - @' + handle + '"',
    '\tauthor: "Insta Sticker Generator"', '\tdescription_file: "readme.txt"', '\tmp_mod_optional: true', '}', '}']);
  const readme = CRLF(['ARQUIVO-BASE: nao ative este SCS no jogo.',
    'Use tools\\build_fixed_interior.ps1 para integrar o adesivo ao interior 24_gt e criar o mod fixo.',
    'Ative somente Insta_Sticker_Fixo_' + handle + '.scs depois do pack FH5.']);
  return [
    { name: 'manifest.sii', data: enc.encode(manifest) },
    { name: 'readme.txt', data: enc.encode(readme) },
    { name: 'def/vehicle/addon_hookup_storage.' + HOOKUP_ID + '.sii', data: enc.encode(storage) },
    { name: 'def/vehicle/addon_hookups/' + HOOKUP_ID + '.sii', data: enc.encode(hookup) },
    { name: MOD_DIR + '/insta_tag.pmd', data: pmd },
    { name: MOD_DIR + '/insta_tag.pmg', data: pmg },
    { name: MOD_DIR + '/insta_tag.mat', data: enc.encode(mat) },
    { name: MOD_DIR + '/insta_tag.tobj', data: makeTobj('/' + MOD_DIR + '/insta_tag.dds', TOBJ_DECAL) },
    { name: MOD_DIR + '/insta_tag.dds', data: makeDDS(rgba, w, h) },
    { name: ICON_DIR + '/' + ICON_NAME + '.mat', data: enc.encode(iconMat) },
    { name: ICON_DIR + '/' + ICON_NAME + '.tobj', data: makeTobj('/' + ICON_DIR + '/' + ICON_NAME + '.dds', TOBJ_ICON) },
    { name: ICON_DIR + '/' + ICON_NAME + '.dds', data: makeDDS(icon.rgba, icon.w, icon.h) },
  ];
}

const FIXED_INTERIOR_PMG = 'vehicle/truck/volvo_fh_2021/tonho_nunes/interior/24_gt.pmg';
const FIXED_INTERIOR_PMD = 'vehicle/truck/volvo_fh_2021/tonho_nunes/interior/24_gt.pmd';
const CITY_MASK = (1n << 64n) - 1n;
const CITY_K0 = 0xc3a5c85c97cb3127n, CITY_K1 = 0xb492b66fbe98f273n, CITY_K2 = 0x9ae16a3b2f90404fn;
const CITY_K3 = 0xc949d7c7509e6557n, CITY_KM = 0x9ddfea08eb382d69n;

function u64add(a, b) { return (a + b) & CITY_MASK; }
function u64mul(a, b) { return (a * b) & CITY_MASK; }
function cityRot(v, n) { v &= CITY_MASK; return n === 0 ? v : ((v >> BigInt(n)) | (v << BigInt(64 - n))) & CITY_MASK; }
function citySmix(v) { return v ^ (v >> 47n); }
function readU64(bytes, offset) { return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getBigUint64(offset, true); }
function readU32(bytes, offset) { return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(offset, true); }
function readI32(bytes, offset) { return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getInt32(offset, true); }
function writeI32(bytes, offset, value) { new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).setInt32(offset, value, true); }
function writeU32(bytes, offset, value) { new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).setUint32(offset, value, true); }
function readF32(bytes, offset) { return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getFloat32(offset, true); }
function writeF32(bytes, offset, value) { new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).setFloat32(offset, value, true); }

function cityHash16(u, v, mul) {
  let a = u64mul(u ^ v, mul); a ^= a >> 47n;
  let b = u64mul(v ^ a, mul); b ^= b >> 47n;
  return u64mul(b, mul);
}
function cityHash0to16(bytes) {
  const len = bytes.length, L = BigInt(len), dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (len > 8) return cityHash16(dv.getBigUint64(0, true), cityRot(u64add(dv.getBigUint64(len - 8, true), L), len), CITY_KM) ^ dv.getBigUint64(len - 8, true);
  if (len >= 4) {
    const a = BigInt(dv.getUint32(0, true)), b = BigInt(dv.getUint32(len - 4, true));
    return cityHash16(u64add(L, a << 3n), b, CITY_KM);
  }
  if (len > 0) {
    const a = BigInt(bytes[0]), b = BigInt(bytes[len >> 1]), c = BigInt(bytes[len - 1]);
    const y = a + (b << 8n), z = L + (c << 2n);
    return u64mul(citySmix(u64mul(y, CITY_K2) ^ u64mul(z, CITY_K3)), CITY_K2);
  }
  return CITY_K2;
}
function cityHash17to32(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), len = bytes.length, L = BigInt(len);
  const a = u64mul(dv.getBigUint64(0, true), CITY_K1), b = dv.getBigUint64(8, true);
  const c = u64mul(dv.getBigUint64(len - 8, true), CITY_K2), d = u64mul(dv.getBigUint64(len - 16, true), CITY_K0);
  const first = u64add(u64add(cityRot(u64add(a - b, 0n), 43), cityRot(c, 30)), d);
  const second = u64add(u64add(a, cityRot(b ^ CITY_K3, 20)) - c, L);
  return cityHash16(first, second, CITY_KM);
}
function cityHash33to64(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), len = bytes.length, L = BigInt(len);
  let z = dv.getBigUint64(24, true);
  let a = u64add(dv.getBigUint64(0, true), u64mul(u64add(L, dv.getBigUint64(len - 16, true)), CITY_K0));
  let b = cityRot(u64add(a, z), 52), c = cityRot(a, 37);
  a = u64add(a, dv.getBigUint64(8, true)); c = u64add(c, cityRot(a, 7));
  a = u64add(a, dv.getBigUint64(16, true));
  const vf = u64add(a, z), vs = u64add(u64add(b, cityRot(a, 31)), c);
  a = u64add(dv.getBigUint64(16, true), dv.getBigUint64(len - 32, true));
  z = dv.getBigUint64(len - 8, true); b = cityRot(u64add(a, z), 52); c = cityRot(a, 37);
  a = u64add(a, dv.getBigUint64(len - 24, true)); c = u64add(c, cityRot(a, 7));
  a = u64add(a, dv.getBigUint64(len - 16, true));
  const wf = u64add(a, z), ws = u64add(u64add(b, cityRot(a, 31)), c);
  const r = citySmix(u64add(u64mul(u64add(vf, ws), CITY_K2), u64mul(u64add(wf, vs), CITY_K0)));
  return u64mul(citySmix(u64add(u64mul(r, CITY_K0), vs)), CITY_K2);
}
function cityHashPath(path) {
  const bytes = enc.encode(path);
  if (bytes.length > 64) throw new Error('Caminho HashFS maior que o suportado pelo gerador.');
  return bytes.length <= 16 ? cityHash0to16(bytes) : bytes.length <= 32 ? cityHash17to32(bytes) : cityHash33to64(bytes);
}
function decodeScsToken(value) {
  const alphabet = '\0' + '0123456789' + 'abcdefghijklmnopqrstuvwxyz' + '_';
  let result = '';
  while (value > 0n) { result += alphabet[Number(value % 38n)]; value /= 38n; }
  return result;
}
async function readHashFsEntry(packFile, path) {
  if (typeof DecompressionStream !== 'function') throw new Error('Este navegador não oferece descompressão HashFS; use o Chrome ou Edge atualizado.');
  const maxOutput = path.endsWith('.pmg') ? 64 * 1024 * 1024 : 4 * 1024 * 1024;
  const header = new Uint8Array(await packFile.slice(0, 20).arrayBuffer());
  if (header.length !== 20) throw new Error('Arquivo do pack FH5 inválido ou incompleto.');
  const count = readU32(header, 12), tableOffset = readU32(header, 16), tableLength = count * 32;
  if (!count || count > 100000 || tableOffset + tableLength > packFile.size) throw new Error('Índice HashFS do pack inválido.');
  const table = new Uint8Array(await packFile.slice(tableOffset, tableOffset + tableLength).arrayBuffer());
  const wanted = cityHashPath(path), dv = new DataView(table.buffer, table.byteOffset, table.byteLength);
  for (let i = 0; i < count; i++) {
    const o = 32 * i;
    if (dv.getBigUint64(o, true) !== wanted) continue;
    const offsetBig = dv.getBigUint64(o + 8, true), flags = dv.getUint32(o + 16, true), size = dv.getUint32(o + 28, true);
    const offset = Number(offsetBig);
    if (!Number.isSafeInteger(offset) || offset + size > packFile.size) throw new Error('Entrada HashFS fora dos limites do pack.');
    const bytes = new Uint8Array(await packFile.slice(offset, offset + size).arrayBuffer());
    if ((flags & 2) === 0) {
      if (bytes.length > maxOutput) throw new Error('Arquivo do interior excede o limite esperado: ' + path);
      return bytes;
    }
    if (bytes.length < 6) throw new Error('Entrada HashFS compactada truncada: ' + path);
    try {
      const rawDeflate = bytes.subarray(2, bytes.length - 4);
      const reader = new Blob([rawDeflate]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
      const chunks = [];
      let total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.length;
        if (total > maxOutput) {
          await reader.cancel();
          throw new Error('Descompressão excedeu o limite de tamanho para ' + path + '.');
        }
        chunks.push(value);
      }
      const output = new Uint8Array(total);
      let cursor = 0;
      for (const chunk of chunks) { output.set(chunk, cursor); cursor += chunk.length; }
      return output;
    } catch (error) {
      throw new Error('Não foi possível descomprimir ' + path + ' do pack FH5: ' + error.message);
    }
  }
  throw new Error('O arquivo selecionado não contém ' + path + '. Selecione o pack FH5 correto.');
}
function rotationMatrix(q) {
  const [w, x, y, z] = q;
  return [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
    [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
    [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]];
}
function rotateVector(matrix, v) {
  return [matrix[0][0] * v[0] + matrix[0][1] * v[1] + matrix[0][2] * v[2],
    matrix[1][0] * v[0] + matrix[1][1] * v[1] + matrix[1][2] * v[2],
    matrix[2][0] * v[0] + matrix[2][1] * v[1] + matrix[2][2] * v[2]];
}
function findPmgPart(pmg, name) {
  const count = readI32(pmg, 8), offset = readI32(pmg, 76);
  let found = -1;
  for (let i = 0; i < count; i++) {
    if (decodeScsToken(readU64(pmg, offset + 24 * i)) !== name) continue;
    if (found !== -1) throw new Error('Parte duplicada no PMG: ' + name);
    found = i;
  }
  if (found < 0) throw new Error('Parte não encontrada no interior: ' + name);
  return found;
}
function findPmgLocator(pmg, name, optional = false) {
  const count = readI32(pmg, 20), offset = readI32(pmg, 80);
  let found = null;
  for (let i = 0; i < count; i++) {
    const o = offset + 44 * i;
    if (decodeScsToken(readU64(pmg, o)) !== name) continue;
    if (found) throw new Error('Locator duplicado no interior: ' + name);
    found = {
      pos: [readF32(pmg, o + 8), readF32(pmg, o + 12), readF32(pmg, o + 16)],
      quat: [readF32(pmg, o + 24), readF32(pmg, o + 28), readF32(pmg, o + 32), readF32(pmg, o + 36)]
    };
  }
  if (!found && !optional) throw new Error('Locator necessário não encontrado no interior: ' + name);
  return found;
}
function isPmdPartVisible(pmd, part) {
  const variants = readI32(pmd, 16), parts = readI32(pmd, 20), attrs = readI32(pmd, 24);
  const valSize = readI32(pmd, 28), valOff = readI32(pmd, 48), defOff = readI32(pmd, 52), linkOff = readI32(pmd, 44);
  if (part < 0 || part >= parts) throw new Error('Parte fora dos limites do PMD.');
  const first = readI32(pmd, linkOff + 8 * part), last = readI32(pmd, linkOff + 8 * part + 4);
  for (let a = first; a < last && a < attrs; a++) {
    const o = defOff + 16 * a;
    if (decodeScsToken(readU64(pmd, o)) !== 'visible') continue;
    const valueOffset = readI32(pmd, o + 12);
    for (let v = 0; v < variants; v++) if (readI32(pmd, valOff + v * valSize + valueOffset) === 0) return false;
    return true;
  }
  return false;
}
const MAX_STICKER_WHEEL_DIST = 0.3;   // m; nos interiores medidos o adesivo fica a ~0,24 m do locator do volante
function mergeFixedPmg(basePmg, stickerPmg, basePmd, material, target = {}) {
  const partName = target.part || 'part_24', hookupName = target.hookup || 'set_dashbrd';
  if (readU32(basePmg, 0) !== 0x506d6715 || readU32(stickerPmg, 0) !== 0x506d6715) throw new Error('Versão PMG inesperada.');
  const baseCount = readI32(basePmg, 4), partIndex = findPmgPart(basePmg, partName);
  const partsOff = readI32(basePmg, 76), piecesOff = readI32(basePmg, 84), strOff = readI32(basePmg, 88);
  const strSize = readI32(basePmg, 92), vtxOff = readI32(basePmg, 96), vtxSize = readI32(basePmg, 100);
  const idxOff = readI32(basePmg, 104), idxSize = readI32(basePmg, 108);
  if (readI32(basePmg, 8) !== readI32(basePmd, 20) || readI32(basePmd, 12) !== baseCount) throw new Error('Contagens PMG/PMD incompatíveis.');
  if (!isPmdPartVisible(basePmd, partIndex)) throw new Error('A parte ' + partName + ' não está visível em todas as variantes.');
  const partEntry = partsOff + 24 * partIndex, partCount = readI32(basePmg, partEntry + 8), totalParts = readI32(basePmg, 8);
  const at = readI32(basePmg, partEntry + 12) + partCount;   // a nova peça entra logo após a última peça da parte (as seguintes deslocam 1)
  if (at > baseCount) throw new Error('Intervalo de peças inválido na parte ' + partName + '.');
  if (readI32(stickerPmg, 4) !== 1) throw new Error('A malha do adesivo deve conter exatamente uma peça.');
  const sourcePiece = readI32(stickerPmg, 84), verts = readI32(stickerPmg, sourcePiece + 4);
  const indices = readI32(stickerPmg, sourcePiece), stride = readI32(stickerPmg, sourcePiece + 60);
  const sourceVtxOff = readI32(stickerPmg, 96), sourceIdxOff = readI32(stickerPmg, 104);
  const sourceVtxSize = readI32(stickerPmg, 100), sourceIdxSize = readI32(stickerPmg, 108);
  if (stride !== 36 || sourceVtxSize !== verts * stride || sourceIdxSize !== indices * 2) throw new Error('Layout de vértices do adesivo inesperado.');
  const posRel = readI32(stickerPmg, sourcePiece + 64) - sourceVtxOff;
  const nrmRel = readI32(stickerPmg, sourcePiece + 68) - sourceVtxOff;
  if (posRel < 0 || nrmRel < 0) throw new Error('Streams de posição/normais inválidos.');
  const newVerts = stickerPmg.slice(sourceVtxOff, sourceVtxOff + sourceVtxSize);
  const locator = findPmgLocator(basePmg, hookupName), matrix = rotationMatrix(locator.quat);
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < verts; i++) {
    const o = i * stride, p = [readF32(newVerts, o + posRel), readF32(newVerts, o + posRel + 4), readF32(newVerts, o + posRel + 8)];
    const world = rotateVector(matrix, p).map((v, k) => v + locator.pos[k]);
    world.forEach((v, k) => { writeF32(newVerts, o + posRel + 4 * k, v); mn[k] = Math.min(mn[k], v); mx[k] = Math.max(mx[k], v); });
    const n = rotateVector(matrix, [readF32(newVerts, o + nrmRel), readF32(newVerts, o + nrmRel + 4), readF32(newVerts, o + nrmRel + 8)]);
    n.forEach((v, k) => writeF32(newVerts, o + nrmRel + 4 * k, v));
  }
  const newIndices = stickerPmg.slice(sourceIdxOff, sourceIdxOff + sourceIdxSize);
  const newPieceHeadersOff = piecesOff + 100 * at, newStrOff = strOff + 100, newVtxOff = vtxOff + 100;
  const newIdxOff = idxOff + 100 + sourceVtxSize, newPieceVtxOff = vtxOff + vtxSize + 100;
  const newPieceIdxOff = idxOff + idxSize + 100 + sourceVtxSize;
  const output = new Uint8Array(basePmg.length + 100 + sourceVtxSize + sourceIdxSize);
  output.set(basePmg.subarray(0, piecesOff));
  writeI32(output, partEntry + 8, partCount + 1);
  for (let j = 0; j < totalParts; j++) {
    const first = readI32(basePmg, partsOff + 24 * j + 12);
    if (j !== partIndex && first >= at) writeI32(output, partsOff + 24 * j + 12, first + 1);
  }
  for (let i = 0; i < baseCount; i++) {
    const src = piecesOff + 100 * i, o = piecesOff + 100 * (i < at ? i : i + 1);
    output.set(basePmg.subarray(src, src + 100), o);
    for (let f = 64; f <= 92; f += 4) { const value = readI32(output, o + f); if (value !== -1) writeI32(output, o + f, value + 100); }
    const indexOffset = readI32(output, o + 96);
    if (indexOffset !== -1) writeI32(output, o + 96, indexOffset + 100 + sourceVtxSize);
  }
  const piece = stickerPmg.slice(sourcePiece, sourcePiece + 100);
  writeI32(piece, 16, material); writeI32(piece, 60, stride);
  writeI32(piece, 64, newPieceVtxOff); writeI32(piece, 68, newPieceVtxOff + 12);
  writeI32(piece, 72, newPieceVtxOff + 28); writeI32(piece, 76, newPieceVtxOff + 24);
  for (let f = 80; f <= 92; f += 4) writeI32(piece, f, -1);
  writeI32(piece, 96, newPieceIdxOff);
  const center = mn.map((v, k) => (v + mx[k]) * 0.5);
  let radius = 0;
  for (let i = 0; i < verts; i++) {
    const o = i * stride + posRel;
    const dx = readF32(newVerts, o) - center[0], dy = readF32(newVerts, o + 4) - center[1], dz = readF32(newVerts, o + 8) - center[2];
    radius = Math.max(radius, Math.hypot(dx, dy, dz));
  }
  const wheel = findPmgLocator(basePmg, 'steering_w', true);
  if (wheel && Math.hypot(...center.map((v, k) => v - wheel.pos[k])) > MAX_STICKER_WHEEL_DIST) throw new Error('A medição do adesivo não corresponde a este interior (adesivo longe do volante).');
  center.forEach((v, k) => { writeF32(piece, 20 + 4 * k, v); writeF32(piece, 36 + 4 * k, mn[k]); writeF32(piece, 48 + 4 * k, mx[k]); });
  writeF32(piece, 32, radius); output.set(piece, newPieceHeadersOff);
  output.set(basePmg.subarray(strOff, strOff + strSize), newStrOff);
  output.set(basePmg.subarray(vtxOff, vtxOff + vtxSize), newVtxOff);
  output.set(newVerts, newVtxOff + vtxSize);
  output.set(basePmg.subarray(idxOff, idxOff + idxSize), newIdxOff);
  output.set(newIndices, newIdxOff + idxSize);
  writeI32(output, 4, baseCount + 1); writeI32(output, 88, newStrOff);
  writeI32(output, 96, newVtxOff); writeI32(output, 100, vtxSize + sourceVtxSize);
  writeI32(output, 104, newIdxOff); writeI32(output, 108, idxSize + sourceIdxSize);
  const globalMin = [0, 1, 2].map(k => Math.min(readF32(basePmg, 48 + 4 * k), mn[k]));
  const globalMax = [0, 1, 2].map(k => Math.max(readF32(basePmg, 60 + 4 * k), mx[k]));
  const globalCenter = globalMin.map((v, k) => (v + globalMax[k]) * 0.5);
  globalMin.forEach((v, k) => { writeF32(output, 48 + 4 * k, v); writeF32(output, 60 + 4 * k, globalMax[k]); writeF32(output, 32 + 4 * k, globalCenter[k]); });
  let globalRadius = 0;
  for (let mask = 0; mask < 8; mask++) {
    const corner = [0, 1, 2].map(k => ((mask >> k) & 1) ? globalMax[k] : globalMin[k]);
    globalRadius = Math.max(globalRadius, Math.hypot(...corner.map((v, k) => v - globalCenter[k])));
  }
  writeF32(output, 44, globalRadius);
  return output;
}
function materialPathFromPmd(pmd, material) {
  const count = readI32(pmd, 4), table = readI32(pmd, 56);
  if (material < 0 || material >= count) throw new Error('Índice de material inválido no PMD.');
  const offset = readI32(pmd, table + 4 * material);
  let end = offset;
  while (end < pmd.length && pmd[end] !== 0) end++;
  if (end === pmd.length) throw new Error('Caminho de material sem terminador no PMD.');
  return new TextDecoder().decode(pmd.subarray(offset, end));
}
function mergeFixedPmd(basePmd, newMaterial) {
  if (readU32(basePmd, 0) !== 4) throw new Error('Versão PMD inesperada.');
  const mats = readI32(basePmd, 4), looks = readI32(basePmd, 8), pieces = readI32(basePmd, 12);
  const table = readI32(basePmd, 56), data = readI32(basePmd, 60), block = readI32(basePmd, 32);
  if (data + block !== basePmd.length) throw new Error('Bloco de materiais PMD inesperado.');
  for (let i = 0; i < mats; i++) if (materialPathFromPmd(basePmd, i) === newMaterial) throw new Error('Material do adesivo já existe no interior.');
  const text = enc.encode(newMaterial + '\0'), delta = looks * 4, newData = data + delta, newBlock = block + text.length;
  const output = new Uint8Array(basePmd.length + delta + text.length);
  output.set(basePmd.subarray(0, table));
  for (let look = 0; look < looks; look++) {
    for (let m = 0; m < mats; m++) writeU32(output, table + 4 * (look * (mats + 1) + m), readU32(basePmd, table + 4 * (look * mats + m)) + delta);
    writeU32(output, table + 4 * (look * (mats + 1) + mats), newData + block);
  }
  output.set(basePmd.subarray(data, data + block), newData);
  output.set(text, newData + block);
  writeI32(output, 4, mats + 1); writeI32(output, 12, pieces + 1); writeI32(output, 32, newBlock); writeI32(output, 60, newData);
  return output;
}
/* Lê do pack (HashFS) os arquivos-base do interior e monta o mod fixo. Usado pelo gerador.html (pack escolhido pelo usuário). */
async function buildFixedModFiles(packFile, rgba, w, h, handle, icon, opts = {}) {
  const basePmg = await readHashFsEntry(packFile, FIXED_INTERIOR_PMG);
  const basePmd = await readHashFsEntry(packFile, FIXED_INTERIOR_PMD);
  return buildFixedModFilesFromBase(basePmg, basePmd, rgba, w, h, handle, icon, opts);
}
/* Monta o mod fixo a partir dos bytes do interior (24_gt.pmg/.pmd) — origem do arquivo-base é problema do chamador (pack local, pasta do servidor…). */
/* Caminhão fixo do FH5 (24_gt): usa a medição embutida (PATCH/BAND). */
const FH5_TRUCK = { part: 'part_24', hookup: 'set_dashbrd', label: 'FH5', readme: ['Adesivo fixo no interior 24_gt do FH5. Não é item de loja e não ocupa o encaixe das canecas.', 'Ative este mod depois do Pack Acessorios dos Volvo FH5.'] };
function buildFixedModFilesFromBase(basePmg, basePmd, rgba, w, h, handle, icon, opts = {}) {
  return buildTruckModFiles(FH5_TRUCK, [{ pmgPath: FIXED_INTERIOR_PMG, pmdPath: FIXED_INTERIOR_PMD, pmg: basePmg, pmd: basePmd }], rgba, w, h, handle, icon, opts);
}
/* truck: { part, hookup, label, readme[], patch?, band? }; interiors: [{ pmgPath, pmdPath, pmg, pmd, patch?, band? }].
   Cada interior pode ter a própria medição (patch/band), pois cabines diferentes têm painéis diferentes; sem ela vale a do caminhão. */
function buildTruckModFiles(truck, interiors, rgba, w, h, handle, icon, opts = {}) {
  handle = cleanHandle(handle);
  if (!handle) throw new Error('Digite um usuário válido.');
  if (!interiors.length) throw new Error('Nenhum interior informado.');
  const cache = new Map();   // uma geração por medição distinta (a textura é a mesma em todas)
  const generate = it => {
    const patch = it.patch || truck.patch || PATCH, band = it.band || truck.band || BAND, key = JSON.stringify([patch.locator, patch.pos.length, patch.pos[0], band]);
    if (!cache.has(key)) cache.set(key, buildModFiles(rgba, w, h, handle, icon, { ...opts, patch, band }));
    return cache.get(key);
  };
  const pick = (generated, path) => {
    const file = generated.find(entry => entry.name === path);
    if (!file) throw new Error('Arquivo gerado ausente: ' + path);
    return file.data;
  };
  const target = { part: truck.part, hookup: truck.hookup };
  const manifest = CRLF(['SiiNunit', '{', 'mod_package : .instafixed {', '	package_version: "0.1"',
    '	display_name: "Insta Sticker ' + truck.label + ' (fixo) - @' + handle + '"', '	author: "Insta Sticker Generator"',
    '	description_file: "readme.txt"', '	mp_mod_optional: true', '}', '}']);
  const files = [
    { name: 'manifest.sii', data: enc.encode(manifest) },
    { name: 'readme.txt', data: enc.encode(CRLF(truck.readme)) }
  ];
  let shared = null;
  for (const it of interiors) {
    const generated = generate(it);
    shared = shared || generated;
    const stickerPmg = pick(generated, MOD_DIR + '/insta_tag.pmg'), material = materialPathFromPmd(pick(generated, MOD_DIR + '/insta_tag.pmd'), 0);
    files.push({ name: it.pmgPath, data: mergeFixedPmg(it.pmg, stickerPmg, it.pmd, readI32(it.pmd, 4), target) });
    files.push({ name: it.pmdPath, data: mergeFixedPmd(it.pmd, material) });
  }
  for (const name of ['insta_tag.mat', 'insta_tag.tobj', 'insta_tag.dds']) files.push({ name: MOD_DIR + '/' + name, data: pick(shared, MOD_DIR + '/' + name) });
  return files;
}

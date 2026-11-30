/* ===== modelo 3D do adesivo + arquivos do mod (sem DOM; funciona no navegador e no Node) ===== */

/* Dados medidos no interior do FH5 (pack): relevo da faixa sob a tela do painel e o ponto de fixação set_dashbrd. */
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

/* ---- geometria: mapa de projeção do olho do motorista → malha do adesivo, em coordenadas do ponto de fixação ---- */
/* O adesivo é um retângulo no plano virtual diante do olho (s→direita, t→cima, em metros a PATCH.d do olho); cada vértice vai
   para onde o raio do olho toca o painel. Assim ele parece reto de onde o motorista senta e dobra na quina rampa/faixa. */
const RATIO = 4;                                              // textura 1024x256
const BAND = { tTop: 0.0155, tBottom: -0.0300, sMax: 0.145 };  // região contínua da peça de plástico (ver make_patch2.js)
function patchPoint(s, t) {
  const P = PATCH, fs = Math.min(P.ns - 1.0001, Math.max(0, (s - P.s0) / P.ds)), ft = Math.min(P.nt - 1.0001, Math.max(0, (t - P.t0) / P.dt));
  const i = Math.floor(fs), j = Math.floor(ft), tx = fs - i, ty = ft - j, g = (a, b) => P.pos[b * P.ns + a];
  return [0, 1, 2].map(k => (g(i, j)[k] * (1 - tx) + g(i + 1, j)[k] * tx) * (1 - ty) + (g(i, j + 1)[k] * (1 - tx) + g(i + 1, j + 1)[k] * tx) * ty);
}
function quatMat(q) { const [w, x, y, z] = q;
  return [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]]; }
const mulT = (R, v) => [0, 1, 2].map(i => R[0][i] * v[0] + R[1][i] * v[1] + R[2][i] * v[2]);   // R^T · v  (mundo → local do ponto de fixação)
const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* limites permitidos para a largura w: devolve a altura h, o deslocamento lateral máximo e a faixa de t do centro */
function stickerLimits(w) {
  const h = w / RATIO;
  return { h, xRange: Math.max(0, BAND.sMax - w / 2), tLo: BAND.tBottom + h / 2, tHi: BAND.tTop - h / 2 };
}
/* width (m no plano), xoff (m, + = direita), yfrac (0 = embaixo … 1 = em cima) */
function buildStickerMesh({ width = 0.14, xoff = 0, yfrac = 0.5 } = {}) {
  const lim = stickerLimits(width); if (lim.tHi < lim.tLo) throw new Error('adesivo largo demais para a área');
  const cs = Math.max(-lim.xRange, Math.min(lim.xRange, xoff)), ct = lim.tLo + (lim.tHi - lim.tLo) * Math.max(0, Math.min(1, yfrac));
  const R = quatMat(PATCH.locator.quat), pos = PATCH.locator.pos, eye = PATCH.eye, lift = 0.0025, hs = 0.003;
  const nu = Math.max(4, Math.round(width / 0.008)), nv = 12, H = width / RATIO, verts = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const s = cs - width / 2 + width * i / nu, t = ct + H / 2 - H * j / nv, P = patchPoint(s, t);
    let n = vcross(vsub(patchPoint(s + hs, t), patchPoint(s - hs, t)), vsub(patchPoint(s, t + hs), patchPoint(s, t - hs)));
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
const MOD_DIR = 'vehicle/truck/upgrade/interior_decors/insta_sticker';
const ICON_DIR = 'material/ui/accessory';
const CRLF = a => a.join('\r\n') + '\r\n';
function buildModFiles(rgba, w, h, handle, icon, opts = {}) {
  const mesh = buildStickerMesh(opts);
  const pmg = writePMG({ parts: [{ name: 'insta_tag', pieces: [0] }], pieces: [{ material: 0, verts: mesh.verts, indices: mesh.indices }] });
  const pmd = writePMD({ materials: ['/' + MOD_DIR + '/insta_tag.mat'], pieceCount: 1, partCount: 1 });
  const mat = CRLF(['effect : "eut2.dif.spec.add.env.over.rfx" {', '\tadditional_ambient : 0.000000', '\tdiffuse : { 1.000000 , 1.000000 , 1.000000 }',
    '\tenv_factor : { 1.000000 , 1.000000 , 1.000000 }', '\tfresnel : { 0.200000 , 0.900000 }', '\treflection : 0.000000', '\tshininess : 10.000000',
    '\tspecular : { 0.022201 , 0.022201 , 0.022201 }', '\ttexture : "texture_base" {', '\t\tsource : "/' + MOD_DIR + '/insta_tag.tobj"', '\t\tu_address : clamp', '\t\tv_address : clamp', '\t}',
    '\ttexture : "texture_reflection" {', '\t\tsource : "/material/environment/soft_reflection/soft_reflection.tobj"', '\t\tmip_filter : none', '\t\tu_address : clamp', '\t\tv_address : clamp', '\t\tw_address : clamp', '\t}', '}']);
  const iconMat = CRLF(['material : "ui"', '{', '\ttexture : "insta_tag.tobj"', '\ttexture_name : "texture"', '}']);
  const storage = CRLF(['SiiNunit', '{', '@include "addon_hookups/instasticker.sii"', '}']);
  const hookup = CRLF(['accessory_hookup_int_data : insta_tag.addon_hookup', '{', '\tname: "Instagram @' + handle + '"', '\ticon: "insta_tag"', '\tpart_type: aftermarket',
    '\tmodel: "/' + MOD_DIR + '/insta_tag.pmd"', '\tsuitable_for[]: "set_dashbrd"', '\tprice: 100', '\tunlock: 0', '}']);
  const manifest = CRLF(['SiiNunit', '{', 'mod_package : .package_name {', '\tpackage_version: "0.2"', '\tdisplay_name: "Insta Sticker FH5 - @' + handle + '"',
    '\tauthor: "Insta Sticker Generator"', '\tdescription_file: "readme.txt"', '\tmp_mod_optional: true', '}', '}']);
  const readme = CRLF(['Adesivo Instagram @' + handle + ' para o painel do Volvo FH5 (Pack Acessorios dos Volvos).',
    'Ative DEPOIS do pack. Na loja de tuning: Decoracao interior > painel (mesmo encaixe dos enfeites do painel).',
    'Ocupa o encaixe do painel (set_dashbrd): nao use junto com outro enfeite do painel.']);
  return [
    { name: 'manifest.sii', data: enc.encode(manifest) },
    { name: 'readme.txt', data: enc.encode(readme) },
    { name: 'def/vehicle/addon_hookup_storage.instasticker.sii', data: enc.encode(storage) },
    { name: 'def/vehicle/addon_hookups/instasticker.sii', data: enc.encode(hookup) },
    { name: MOD_DIR + '/insta_tag.pmd', data: pmd },
    { name: MOD_DIR + '/insta_tag.pmg', data: pmg },
    { name: MOD_DIR + '/insta_tag.mat', data: enc.encode(mat) },
    { name: MOD_DIR + '/insta_tag.tobj', data: makeTobj('/' + MOD_DIR + '/insta_tag.dds', TOBJ_DECAL) },
    { name: MOD_DIR + '/insta_tag.dds', data: makeDDS(rgba, w, h) },
    { name: ICON_DIR + '/insta_tag.mat', data: enc.encode(iconMat) },
    { name: ICON_DIR + '/insta_tag.tobj', data: makeTobj('/' + ICON_DIR + '/insta_tag.dds', TOBJ_ICON) },
    { name: ICON_DIR + '/insta_tag.dds', data: makeDDS(icon.rgba, icon.w, icon.h) },
  ];
}

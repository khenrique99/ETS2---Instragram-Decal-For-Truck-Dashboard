// Renderizador simples (CPU) da cabine do FH5 + adesivo. Saída: PNG.
// Uso: node render.js <pack.scs> <24_slp.pmg> <24_slp.pmd> <sticker.png> <out.png> <view: driver|close|wide> [--nosticker]
const fs = require('fs'), zlib = require('zlib');
const { loadModel } = require('./pmgread.js');
const { city64 } = require('./city.js');
const [packPath, pmgPath, pmdPath, stickerPath, outPath, view = 'driver'] = process.argv.slice(2);
const NOSTICKER = process.argv.includes('--nosticker');

/* ---------- PNG (decodificar o adesivo / codificar a saída) ---------- */
function crc32(buf) { let c, crc = 0xffffffff; for (let n = 0; n < buf.length; n++) { c = (crc ^ buf[n]) & 255; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; } return (crc ^ 0xffffffff) >>> 0; }
function chunk(type, data) { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length, 0); b.write(type, 4, 'latin1'); data.copy(b, 8); b.writeUInt32BE(crc32(b.slice(4, 8 + data.length)), 8 + data.length); return b; }
function encodePNG(w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]);
}
function decodePNG(buf) {
  let o = 8, w, h, ct, idat = [];
  while (o < buf.length) { const len = buf.readUInt32BE(o), type = buf.toString('latin1', o + 4, o + 8), d = buf.slice(o + 8, o + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; if (d[8] !== 8 || d[12] !== 0) throw new Error('PNG não suportado'); }
    if (type === 'IDAT') idat.push(d); o += 12 + len; }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : (() => { throw new Error('tipo de cor PNG não suportado'); })();
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, out = Buffer.alloc(w * h * 4);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], line = Buffer.from(raw.slice(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? line[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      let v = line[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c); }
      line[i] = v & 255;
    }
    for (let x = 0; x < w; x++) { const s = x * bpp, d = (y * w + x) * 4; out[d] = line[s]; out[d + 1] = line[s + 1]; out[d + 2] = line[s + 2]; out[d + 3] = bpp === 4 ? line[s + 3] : 255; }
    prev = line;
  }
  return { w, h, data: out };
}

/* ---------- modelo + materiais ---------- */
const m = loadModel(pmgPath, pmdPath);
const fdp = fs.openSync(packPath, 'r'), hd = Buffer.alloc(20); fs.readSync(fdp, hd, 0, 20, 0);
const cnt = hd.readUInt32LE(12), st = hd.readUInt32LE(16), tb = Buffer.alloc(cnt * 32); fs.readSync(fdp, tb, 0, tb.length, st);
const tmap = new Map(); for (let i = 0; i < cnt; i++) tmap.set(tb.readBigUInt64LE(i * 32), i);
function packFile(p) { const i = tmap.get(city64(p)); if (i === undefined) return null; const o = i * 32, off = Number(tb.readBigUInt64LE(o + 8)), fl = tb.readUInt32LE(o + 16), cs = tb.readUInt32LE(o + 28);
  const b = Buffer.alloc(cs); fs.readSync(fdp, b, 0, cs, off); return (fl & 2) ? zlib.inflateSync(b) : b; }

// cor por tipo de material (não temos as texturas do jogo base: são só aproximações por nome)
const RULES = [
  [/dashboard\.tobj/, [18, 70, 110], 'tela'], [/gps\.tobj/, [20, 50, 80], 'tela'],
  [/glass|black_0|shadow/, null], [/truckpaint/, [150, 150, 155]],
  [/brushed_aluminium/, [150, 152, 158]], [/gloss_black/, [18, 18, 22]], [/fh_?1?6?_?trim|trim_progresive/, [125, 125, 130]],
  [/plastic_hard/, [38, 38, 42]], [/plastic_struc_beige|plastic_desert/, [150, 140, 120]], [/plastic_struc/, [48, 48, 52]], [/plastic_c/, [56, 56, 60]],
  [/volvo_shapes_green/, [60, 90, 60]], [/volvo_shapes_blue/, [60, 80, 120]], [/volvo_shapes/, [44, 44, 48]],
  [/details/, [66, 66, 72]], [/button_icons/, [160, 160, 165]], [/rubber/, [24, 24, 28]],
  [/floor|carpet/, [30, 30, 34]], [/door_floor/, [46, 46, 50]], [/roof_fabric/, [168, 162, 150]], [/wall_fabric/, [96, 94, 88]],
  [/fabric_bed|curtain/, [122, 116, 104]], [/seatbelt/, [28, 28, 30]], [/table_decor/, [150, 140, 120]], [/fh16_decal/, [34, 34, 38]], [/door_vents/, [50, 50, 54]],
];
const matColor = m.materials.map(p => {
  const t = (packFile(p.slice(1)) || Buffer.alloc(0)).toString('utf8');
  const hay = [...t.matchAll(/(?:effect|material)\s*:\s*"([^"]+)"|source\s*:\s*"([^"]+)"/g)].map(x => x[1] || x[2]).join(' ');
  if (/shadowonly/.test(hay)) return null;
  for (const [re, col] of RULES) if (re.test(hay)) return col;
  return [70, 70, 75];
});

// peças desenhadas: part_24 (49..75, comum) + variante p_fh16_24 (0..19)
const USE = [...Array(20).keys(), ...Array.from({ length: 27 }, (_, i) => 49 + i)];
const tris = []; // {a,b,c (xyz), col, n}
for (const pi of USE) {
  const P = m.pieces[pi], col = matColor[P.material]; if (!col) continue;
  for (let t = 0; t < P.indexCount / 3; t++) { const ix = m.tri(P, t); tris.push({ v: ix.map(k => m.pos(P, k)), col, pi }); }
}

/* ---------- adesivo: quadrilátero apoiado na superfície medida ---------- */
const stk = NOSTICKER ? null : decodePNG(fs.readFileSync(stickerPath));
// POSIÇÃO ESTIMADA: a coluna de direção NÃO está neste modelo (é do jogo base). Centro e inclinação via variáveis de ambiente.
const env = (k, d) => process.env[k] !== undefined ? parseFloat(process.env[k]) : d;
const STK = { w: env('ST_W', 0.12), h: env('ST_W', 0.12) / 4, cx: env('ST_X', 0.0), cy: env('ST_Y', -0.54), cz: env('ST_Z', -0.74) };
let tilt = env('ST_TILT', 35) * Math.PI / 180;            // 0 = vertical (de frente p/ o motorista), 90 = deitado
let n = [0, Math.sin(tilt), Math.cos(tilt)];             // normal: para cima e para o motorista (+z)
let vdir = [0, -Math.cos(tilt), Math.sin(tilt)];         // "para baixo" no plano do adesivo
let udir = [1, 0, 0];
// ST_RAY=px,py : apoia o adesivo na superfície real do modelo que o olho do motorista vê naquele pixel (câmera 'zoom' 1400x860)
if (process.env.ST_RAY) {
  const [px, py] = process.env.ST_RAY.split(',').map(Number);
  const A = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], D = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const N = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };
  const eye = [0.0, -0.02, 0.30], at0 = [0.0, -0.485, -0.82], f0 = 700 / Math.tan(16 * Math.PI / 360);
  const fw = N(A(at0, eye)), rt = N(X(fw, [0, 1, 0])), up = X(rt, fw);
  const dir = N([0, 1, 2].map(k => fw[k] + rt[k] * (px - 700) / f0 - up[k] * (py - 430) / f0));
  let best = null;
  for (const t of tris) {                                   // Möller–Trumbore, dupla face
    const e1 = A(t.v[1], t.v[0]), e2 = A(t.v[2], t.v[0]), p = X(dir, e2), det = D(e1, p); if (Math.abs(det) < 1e-12) continue;
    const tv = A(eye, t.v[0]), u = D(tv, p) / det; if (u < 0 || u > 1) continue;
    const q = X(tv, e1), v = D(dir, q) / det; if (v < 0 || u + v > 1) continue;
    const dist = D(e2, q) / det; if (dist > 0.05 && (!best || dist < best.dist)) best = { dist, n: N(X(e1, e2)), pi: t.pi };
  }
  if (!best) throw new Error('raio não acertou nada');
  const hit = [0, 1, 2].map(k => eye[k] + dir[k] * best.dist);
  n = D(best.n, dir) > 0 ? best.n.map(x => -x) : best.n;   // normal voltada para o olho
  udir = N(X([0, 1, 0], n)); vdir = X(udir, n);
  STK.cx = hit[0]; STK.cy = hit[1]; STK.cz = hit[2];
  console.log('raio acertou peça', best.pi, 'em', hit.map(x => x.toFixed(3)).join(','), 'normal', n.map(x => x.toFixed(2)).join(','), 'dist', best.dist.toFixed(3));
}
const at = (cx, cy, cz, du, dv, lift) => [0, 1, 2].map(k => [cx, cy, cz][k] + udir[k] * du + vdir[k] * dv + n[k] * lift);
const sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => at(STK.cx, STK.cy, STK.cz, a * STK.w / 2, b * STK.h / 2, 0.002));
// placa escura estimada da tampa da coluna (um pouco maior que o adesivo)
const plate = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => at(STK.cx, STK.cy, STK.cz, a * STK.w * 0.75, b * STK.h * 1.9, 0));

/* ---------- câmera ---------- */
const VIEWS = {
  driver: { eye: [0.0, -0.02, 0.30], at: [0.0, -0.46, -0.82], fov: 58, W: 1400, H: 860 },
  close: { eye: [0.28, -0.12, -0.28], at: [0.0, -0.46, -0.80], fov: 38, W: 1400, H: 860 },
  zoom: { eye: [0.0, -0.02, 0.30], at: [0.0, -0.485, -0.82], fov: 16, W: 1400, H: 860 },
  wide: { eye: [0.55, 0.10, 0.45], at: [0.2, -0.40, -0.85], fov: 62, W: 1400, H: 860 },
};
const V = VIEWS[view]; const SS = 2, W = V.W * SS, H = V.H * SS;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const fwd = norm(sub(V.at, V.eye)), right = norm(cross(fwd, [0, 1, 0])), up = cross(right, fwd);
const f = (W / 2) / Math.tan(V.fov * Math.PI / 360), NEAR = 0.03;
const toCam = p => { const d = sub(p, V.eye); return [dot(d, right), dot(d, up), dot(d, fwd)]; };

const BIAS = process.env.ST_BIAS ? parseFloat(process.env.ST_BIAS) : (process.env.STK_MODEL ? 0.0005 : 0.03);
const color = Buffer.alloc(W * H * 3), zbuf = new Float32Array(W * H).fill(Infinity);
for (let i = 0; i < W * H; i++) { color[i * 3] = 24; color[i * 3 + 1] = 26; color[i * 3 + 2] = 30; }
const L = norm([-0.35, 0.85, 0.45]);

function clipNear(poly) { // poly: array de {c:[x,y,z], uv:[u,v]|null}; recorta z>=NEAR
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], ain = a.c[2] >= NEAR, bin = b.c[2] >= NEAR;
    if (ain) out.push(a);
    if (ain !== bin) { const t = (NEAR - a.c[2]) / (b.c[2] - a.c[2]);
      out.push({ c: [a.c[0] + (b.c[0] - a.c[0]) * t, a.c[1] + (b.c[1] - a.c[1]) * t, NEAR], uv: a.uv ? [a.uv[0] + (b.uv[0] - a.uv[0]) * t, a.uv[1] + (b.uv[1] - a.uv[1]) * t] : null }); }
  }
  return out;
}
function drawTri(P3, shade, flat, tex) {
  // P3: 3 vértices em câmera [{c,uv}]; shade: fator de luz; flat: cor base; tex: textura opcional
  const poly = clipNear(P3); if (poly.length < 3) return;
  for (let k = 1; k < poly.length - 1; k++) {
    const T = [poly[0], poly[k], poly[k + 1]];
    const s = T.map(q => [W / 2 + f * q.c[0] / q.c[2], H / 2 - f * q.c[1] / q.c[2], 1 / q.c[2]]);
    const minx = Math.max(0, Math.floor(Math.min(s[0][0], s[1][0], s[2][0]))), maxx = Math.min(W - 1, Math.ceil(Math.max(s[0][0], s[1][0], s[2][0])));
    const miny = Math.max(0, Math.floor(Math.min(s[0][1], s[1][1], s[2][1]))), maxy = Math.min(H - 1, Math.ceil(Math.max(s[0][1], s[1][1], s[2][1])));
    const den = (s[1][1] - s[2][1]) * (s[0][0] - s[2][0]) + (s[2][0] - s[1][0]) * (s[0][1] - s[2][1]); if (Math.abs(den) < 1e-12) continue;
    for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) {
      const px = x + 0.5, py = y + 0.5;
      const l0 = ((s[1][1] - s[2][1]) * (px - s[2][0]) + (s[2][0] - s[1][0]) * (py - s[2][1])) / den;
      const l1 = ((s[2][1] - s[0][1]) * (px - s[2][0]) + (s[0][0] - s[2][0]) * (py - s[2][1])) / den, l2 = 1 - l0 - l1;
      if (l0 < 0 || l1 < 0 || l2 < 0) continue;
      const iz = l0 * s[0][2] + l1 * s[1][2] + l2 * s[2][2], z = 1 / iz, idx = y * W + x;
      if (z >= zbuf[idx] + (tex ? BIAS : 0)) continue; // adesivo acompanha a curvatura da superfície
      let r, g, b;
      if (tex) {
        const u = (l0 * T[0].uv[0] * s[0][2] + l1 * T[1].uv[0] * s[1][2] + l2 * T[2].uv[0] * s[2][2]) * z;
        const v = (l0 * T[0].uv[1] * s[0][2] + l1 * T[1].uv[1] * s[1][2] + l2 * T[2].uv[1] * s[2][2]) * z;
        const tx = Math.min(tex.w - 1, Math.max(0, Math.floor(u * tex.w))), ty = Math.min(tex.h - 1, Math.max(0, Math.floor(v * tex.h))), ti = (ty * tex.w + tx) * 4;
        const a = tex.data[ti + 3] / 255; if (a < 0.02) continue;
        const sh = 0.55 + 0.45 * shade; r = color[idx * 3] * (1 - a) + tex.data[ti] * sh * a; g = color[idx * 3 + 1] * (1 - a) + tex.data[ti + 1] * sh * a; b = color[idx * 3 + 2] * (1 - a) + tex.data[ti + 2] * sh * a;
        if (a > 0.5) zbuf[idx] = z;
      } else { r = flat[0] * shade; g = flat[1] * shade; b = flat[2] * shade; zbuf[idx] = z; }
      color[idx * 3] = Math.min(255, r); color[idx * 3 + 1] = Math.min(255, g); color[idx * 3 + 2] = Math.min(255, b);
    }
  }
}

for (const t of tris) {
  const nrm = norm(cross(sub(t.v[1], t.v[0]), sub(t.v[2], t.v[0])));
  const vd = norm(sub(V.eye, t.v[0])); const facing = Math.abs(dot(nrm, vd));
  const nn = dot(nrm, vd) < 0 ? nrm.map(x => -x) : nrm;
  const shade = 0.28 + 0.42 * Math.max(0, dot(nn, L)) + 0.30 * facing;
  drawTri(t.v.map(p => ({ c: toCam(p), uv: null })), shade, t.col, null);
}
if (stk && !process.argv.includes('--noplate')) {
  const P2 = plate.map(toCam), shp = 0.5 + 0.5 * Math.max(0, dot(n, L)), pc = [44, 44, 49];
  drawTri(P2.slice(0, 3).map(c => ({ c, uv: null })), shp, pc, null);
  drawTri([P2[0], P2[2], P2[3]].map(c => ({ c, uv: null })), shp, pc, null);
}
if (stk && process.env.STK_MODEL) {                 // desenha o .pmg GERADO pelo mod (posição vinda do ponto de fixação)
  const [mp, md] = process.env.STK_MODEL.split('|'), sm = loadModel(mp, md), P = sm.pieces[0];
  const pj = JSON.parse(fs.readFileSync(__dirname + '/patch.json', 'utf8')).locator, [qw, qx, qy, qz] = pj.quat;
  const Rm = [[1 - 2 * (qy * qy + qz * qz), 2 * (qx * qy - qw * qz), 2 * (qx * qz + qw * qy)], [2 * (qx * qy + qw * qz), 1 - 2 * (qx * qx + qz * qz), 2 * (qy * qz - qw * qx)], [2 * (qx * qz - qw * qy), 2 * (qy * qz + qw * qx), 1 - 2 * (qx * qx + qy * qy)]];
  const toW = l => [0, 1, 2].map(i => Rm[i][0] * l[0] + Rm[i][1] * l[1] + Rm[i][2] * l[2] + pj.pos[i]);
  for (let t = 0; t < P.indexCount / 3; t++) {
    const ix = sm.tri(P, t), V3 = ix.map(k => ({ c: toCam(toW(sm.pos(P, k))), uv: sm.uv(P, k) }));
    const q = P.offPos + P.stride * ix[0], ln = [12, 16, 20].map(k => sm.g.readFloatLE(q + k)), wn = [0, 1, 2].map(i => Rm[i][0] * ln[0] + Rm[i][1] * ln[1] + Rm[i][2] * ln[2]);
    drawTri(V3, 0.55 + 0.45 * Math.max(0, dot(wn, L)), null, stk);
  }
}
if (stk && !process.env.STK_MODEL) {
  const uv =[[0, 0], [1, 0], [1, 1], [0, 1]], C = sq.map(toCam), sh = 0.55 + 0.45 * Math.max(0, dot(n, L));
  drawTri([{ c: C[0], uv: uv[0] }, { c: C[1], uv: uv[1] }, { c: C[2], uv: uv[2] }], sh, null, stk);
  drawTri([{ c: C[0], uv: uv[0] }, { c: C[2], uv: uv[2] }, { c: C[3], uv: uv[3] }], sh, null, stk);
}

// reduz 2x2 → 1
const w1 = V.W, h1 = V.H, out = Buffer.alloc(w1 * h1 * 3);
for (let y = 0; y < h1; y++) for (let x = 0; x < w1; x++) for (let c = 0; c < 3; c++) {
  let s = 0; for (let dy = 0; dy < SS; dy++) for (let dx = 0; dx < SS; dx++) s += color[((y * SS + dy) * W + x * SS + dx) * 3 + c];
  out[(y * w1 + x) * 3 + c] = s / (SS * SS);
}
fs.writeFileSync(outPath, encodePNG(w1, h1, out));
console.log('ok', outPath, 'triângulos:', tris.length);

/* ===== núcleo: sem dependência de DOM (testável no Node) ===== */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
function crc32(buf) { let c = 0xFFFFFFFF; for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }

const enc = new TextEncoder();

/* Cadeia de mipmaps (média 2x2 ponderada pelo alfa, para não escurecer as bordas) */
function mipChain(rgba, w, h) {
  const levels = [{ w, h, data: rgba }];
  while (w > 1 || h > 1) {
    const prev = levels[levels.length - 1];
    const nw = Math.max(1, w >> 1), nh = Math.max(1, h >> 1);
    const out = new Uint8ClampedArray(nw * nh * 4);
    for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
      let sr = 0, sg = 0, sb = 0, sa = 0;
      for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
        const px = Math.min(2 * x + dx, w - 1), py = Math.min(2 * y + dy, h - 1);
        const i = (py * w + px) * 4, a = prev.data[i + 3];
        sr += prev.data[i] * a; sg += prev.data[i + 1] * a; sb += prev.data[i + 2] * a; sa += a;
      }
      const o = (y * nw + x) * 4;
      if (sa > 0) { out[o] = sr / sa; out[o + 1] = sg / sa; out[o + 2] = sb / sa; }
      out[o + 3] = sa / 4;
    }
    levels.push({ w: nw, h: nh, data: out });
    w = nw; h = nh;
  }
  return levels;
}

function to565(r, g, b) { return ((r >> 3) << 11) | ((g >> 2) << 5) | (b >> 3); }
function from565(c) {
  let r = (c >> 11) & 31, g = (c >> 5) & 63, b = c & 31;
  return [(r << 3) | (r >> 2), (g << 2) | (g >> 4), (b << 3) | (b >> 2)];
}

/* Um nível em DXT5 (blocos de 16 bytes) */
function encodeDXT5(level) {
  const { w, h, data } = level;
  const bw = Math.max(1, Math.ceil(w / 4)), bh = Math.max(1, Math.ceil(h / 4));
  const out = new Uint8Array(bw * bh * 16);
  const px = new Array(16);
  let o = 0;
  for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) {
    for (let i = 0; i < 16; i++) {
      const x = Math.min(bx * 4 + (i & 3), w - 1), y = Math.min(by * 4 + (i >> 2), h - 1);
      const s = (y * w + x) * 4;
      px[i] = [data[s], data[s + 1], data[s + 2], data[s + 3]];
    }
    /* alfa */
    let amin = 255, amax = 0;
    for (const p of px) { if (p[3] < amin) amin = p[3]; if (p[3] > amax) amax = p[3]; }
    const a0 = amax, a1 = amin;
    const pal = [a0, a1];
    if (a0 > a1) for (let k = 1; k <= 6; k++) pal.push(((7 - k) * a0 + k * a1) / 7);
    else { for (let k = 1; k <= 4; k++) pal.push(((5 - k) * a0 + k * a1) / 5); pal.push(0, 255); }
    let lo = 0, hi = 0;
    for (let i = 0; i < 16; i++) {
      let best = 0, bd = 1e9;
      for (let k = 0; k < 8; k++) { const d = Math.abs(px[i][3] - pal[k]); if (d < bd) { bd = d; best = k; } }
      if (i < 8) lo |= best << (3 * i); else hi |= best << (3 * (i - 8));
    }
    out[o] = a0; out[o + 1] = a1;
    out[o + 2] = lo & 255; out[o + 3] = (lo >> 8) & 255; out[o + 4] = (lo >> 16) & 255;
    out[o + 5] = hi & 255; out[o + 6] = (hi >> 8) & 255; out[o + 7] = (hi >> 16) & 255;
    /* cor (ignora pixels quase transparentes para não sujar as bordas) */
    let use = px.filter(p => p[3] >= 16); if (!use.length) use = px;
    let mn = [255, 255, 255], mx = [0, 0, 0];
    for (const p of use) for (let c = 0; c < 3; c++) { if (p[c] < mn[c]) mn[c] = p[c]; if (p[c] > mx[c]) mx[c] = p[c]; }
    const inset = mx.map((v, c) => (v - mn[c]) >> 4);
    let c0 = to565(mx[0] - inset[0], mx[1] - inset[1], mx[2] - inset[2]);
    let c1 = to565(mn[0] + inset[0], mn[1] + inset[1], mn[2] + inset[2]);
    if (c0 < c1) { const t = c0; c0 = c1; c1 = t; }
    out[o + 8] = c0 & 255; out[o + 9] = c0 >> 8; out[o + 10] = c1 & 255; out[o + 11] = c1 >> 8;
    let bits = 0;
    if (c0 !== c1) {
      const C0 = from565(c0), C1 = from565(c1);
      const cp = [C0, C1, C0.map((v, c) => (2 * v + C1[c]) / 3), C0.map((v, c) => (v + 2 * C1[c]) / 3)];
      for (let i = 0; i < 16; i++) {
        let best = 0, bd = 1e9;
        for (let k = 0; k < 4; k++) {
          const d = (px[i][0] - cp[k][0]) ** 2 + (px[i][1] - cp[k][1]) ** 2 + (px[i][2] - cp[k][2]) ** 2;
          if (d < bd) { bd = d; best = k; }
        }
        bits |= best << (2 * i);
      }
    }
    out[o + 12] = bits & 255; out[o + 13] = (bits >> 8) & 255; out[o + 14] = (bits >> 16) & 255; out[o + 15] = (bits >>> 24) & 255;
    o += 16;
  }
  return out;
}

/* Arquivo .dds completo (DXT5 + mipmaps) */
function makeDDS(rgba, w, h) {
  const levels = mipChain(rgba, w, h).map(encodeDXT5);
  const total = levels.reduce((s, l) => s + l.length, 0);
  const buf = new Uint8Array(128 + total);
  const dv = new DataView(buf.buffer);
  dv.setUint32(0, 0x20534444, true);               // "DDS "
  dv.setUint32(4, 124, true);
  dv.setUint32(8, 0x1 | 0x2 | 0x4 | 0x1000 | 0x20000 | 0x80000, true);
  dv.setUint32(12, h, true); dv.setUint32(16, w, true);
  dv.setUint32(20, levels[0].length, true);
  dv.setUint32(28, levels.length, true);
  dv.setUint32(76, 32, true);                       // DDS_PIXELFORMAT.size
  dv.setUint32(80, 4, true);                        // DDPF_FOURCC
  buf.set(enc.encode('DXT5'), 84);
  dv.setUint32(108, 0x1000 | 0x8 | 0x400000, true); // caps
  let off = 128; for (const l of levels) { buf.set(l, off); off += l.length; }
  return buf;
}

/* ZIP sem compressão (formato aceito pelo jogo) */
function makeZip(files) {
  const parts = [], central = [];
  let offset = 0;
  const dosDate = ((2026 - 1980) << 9) | (11 << 5) | 30, dosTime = 0;
  for (const f of files) {
    const name = enc.encode(f.name), data = f.data, crc = crc32(data);
    const lh = new Uint8Array(30 + name.length), d = new DataView(lh.buffer);
    d.setUint32(0, 0x04034b50, true); d.setUint16(4, 20, true); d.setUint16(6, 0x0800, true); d.setUint16(8, 0, true);
    d.setUint16(10, dosTime, true); d.setUint16(12, dosDate, true); d.setUint32(14, crc, true);
    d.setUint32(18, data.length, true); d.setUint32(22, data.length, true); d.setUint16(26, name.length, true);
    lh.set(name, 30);
    const ch = new Uint8Array(46 + name.length), c = new DataView(ch.buffer);
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
    c.setUint16(12, dosTime, true); c.setUint16(14, dosDate, true); c.setUint32(16, crc, true);
    c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true);
    c.setUint32(42, offset, true); ch.set(name, 46);
    parts.push(lh, data); central.push(ch); offset += lh.length + data.length;
  }
  const cdSize = central.reduce((s, c) => s + c.length, 0);
  const end = new Uint8Array(22), e = new DataView(end.buffer);
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
  e.setUint32(12, cdSize, true); e.setUint32(16, offset, true);
  const all = [...parts, ...central, end];
  const out = new Uint8Array(all.reduce((s, p) => s + p.length, 0));
  let o = 0; for (const p of all) { out.set(p, o); o += p.length; }
  return out;
}

function cleanHandle(s) { return String(s || '').replace(/^@+/, '').replace(/[^A-Za-z0-9._]/g, '').slice(0, 30); }

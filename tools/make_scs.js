// Gera o .scs pelo mesmo núcleo do gerador.html. Uso: node make_scs.js <sticker.png 1024x256> <saida.scs> <usuario> [largura_mm] [x_mm] [altura_%]
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'gerador.html'), 'utf8');
const m = { exports: {} }; new Function('module', html.match(/<script id="core">([\s\S]*?)<\/script>/)[1])(m); const C = m.exports;

function decodePNG(buf) {
  let o = 8, w, h, ct, idat = [];
  while (o < buf.length) { const len = buf.readUInt32BE(o), type = buf.toString('latin1', o + 4, o + 8), d = buf.slice(o + 8, o + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; if (d[8] !== 8 || d[12] !== 0) throw new Error('PNG não suportado'); }
    if (type === 'IDAT') idat.push(d); o += 12 + len; }
  const bpp = ct === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, out = new Uint8ClampedArray(w * h * 4);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], line = Buffer.from(raw.slice(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    for (let i = 0; i < stride; i++) { const a = i >= bpp ? line[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0; let v = line[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1; else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c); }
      line[i] = v & 255; }
    for (let x = 0; x < w; x++) { const s = x * bpp, d = (y * w + x) * 4; out[d] = line[s]; out[d + 1] = line[s + 1]; out[d + 2] = line[s + 2]; out[d + 3] = bpp === 4 ? line[s + 3] : 255; }
    prev = line;
  }
  return { w, h, data: out };
}

const [pngPath, outPath, handle, wmm = '140', xmm = '0', hpct = '100'] = process.argv.slice(2);
const img = decodePNG(fs.readFileSync(pngPath)); if (img.w !== 1024 || img.h !== 256) throw new Error('o PNG deve ser 1024x256');
const lv = C.mipChain(img.data, 1024, 256)[2];                                    // 256x64 (ícone da loja)
const files = C.buildModFiles(img.data, 1024, 256, C.cleanHandle(handle), { rgba: lv.data, w: lv.w, h: lv.h }, { width: +wmm / 1000, xoff: +xmm / 1000, yfrac: +hpct / 100 });
fs.writeFileSync(outPath, Buffer.from(C.makeZip(files)));
console.log('gerado', outPath, fs.statSync(outPath).size, 'bytes,', files.length, 'arquivos');

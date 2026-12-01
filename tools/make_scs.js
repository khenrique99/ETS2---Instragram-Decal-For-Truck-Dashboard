// Gera o .scs pelo mesmo núcleo do gerador.html. Uso: node make_scs.js <sticker.png 1024x256> <saida.scs> <usuario> [largura_mm] [x_mm] [altura_%]
const fs = require('fs'), path = require('path');
const { decodePNG } = require('./png.js');
const TRUCK = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'trucks', 'volvo_fh5', 'truck.json'), 'utf8')), PATCH = TRUCK.interiors[0].patch, BAND = TRUCK.band;   // medição do FH5
const html = fs.readFileSync(path.join(__dirname, '..', 'gerador.html'), 'utf8');
const m = { exports: {} }; new Function('module', html.match(/<script id="core">([\s\S]*?)<\/script>/)[1])(m); const C = m.exports;

const [pngPath, outPath, handle, wmm = '140', xmm = '0', hpct = '100'] = process.argv.slice(2);
const img = decodePNG(fs.readFileSync(pngPath)); if (img.w !== 1024 || img.h !== 256) throw new Error('o PNG deve ser 1024x256');
const lv = C.mipChain(img.data, 1024, 256)[2];                                    // 256x64 (ícone da loja)
const files = C.buildModFiles(img.data, 1024, 256, C.cleanHandle(handle), { rgba: lv.data, w: lv.w, h: lv.h }, { width: +wmm / 1000, xoff: +xmm / 1000, yfrac: +hpct / 100, patch: PATCH, band: BAND });
fs.mkdirSync(require("path").dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, Buffer.from(C.makeZip(files)));
console.log('gerado', outPath, fs.statSync(outPath).size, 'bytes,', files.length, 'arquivos');

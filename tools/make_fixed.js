// Gera o mod fixo (.scs) lendo o interior-base da pasta do projeto (sem pedir o pack ao usuário).
// Uso: node tools/make_fixed.js <pasta_caminhao> <sticker.png 1024x256> <saida.scs> <usuario> [largura_mm] [x_mm] [altura_%]
//   ex.: node tools/make_fixed.js trucks/volvo_fh5 tools/sticker_b.png dist/teste.scs usuario 140 0 100
const fs = require('fs'), path = require('path');
const { decodePNG } = require('./png.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'gerador.html'), 'utf8');
const m = { exports: {} }; new Function('module', html.match(/<script id="core">([\s\S]*?)<\/script>/)[1])(m); const C = m.exports;

const [truckDir, pngPath, outPath, handle, wmm = '140', xmm = '0', hpct = '100'] = process.argv.slice(2);
if (!truckDir || !pngPath || !outPath || !handle) throw new Error('Uso: node tools/make_fixed.js <pasta_caminhao> <sticker.png> <saida.scs> <usuario> [largura_mm] [x_mm] [altura_%]');
const basePmg = new Uint8Array(fs.readFileSync(path.join(truckDir, 'interior.pmg')));
const basePmd = new Uint8Array(fs.readFileSync(path.join(truckDir, 'interior.pmd')));
const img = decodePNG(fs.readFileSync(pngPath)); if (img.w !== 1024 || img.h !== 256) throw new Error('o PNG deve ser 1024x256');
const lv = C.mipChain(img.data, 1024, 256)[2];
const files = C.buildFixedModFilesFromBase(basePmg, basePmd, img.data, 1024, 256, handle, { rgba: lv.data, w: lv.w, h: lv.h },
  { width: +wmm / 1000, xoff: +xmm / 1000, yfrac: +hpct / 100 });
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, Buffer.from(C.makeZip(files)));
console.log('gerado', outPath, fs.statSync(outPath).size, 'bytes,', files.length, 'arquivos');

// Gera o mod fixo (.scs) lendo o(s) interior(es)-base da pasta do projeto (sem pedir o pack ao usuário).
// Uso: node tools/make_fixed.js <pasta_caminhao> <sticker.png 1024x256> <saida.scs> <usuario> [largura_mm] [x_mm] [altura_%]
//   ex.: node tools/make_fixed.js trucks/volvo_fh5   tools/sticker_b.png dist/fh5.scs   usuario 140 0 100
//        node tools/make_fixed.js trucks/scania_ntg  tools/sticker_b.png dist/ntg.scs   usuario 140 0 100
// Pasta com truck.json (ex.: scania_ntg): usa a medição, a parte e os interiores descritos nele.
// Pasta sem truck.json (FH5): interior.pmg/.pmd + medição embutida no núcleo.
const fs = require('fs'), path = require('path');
const { decodePNG } = require('./png.js');
const html = fs.readFileSync(path.join(__dirname, '..', 'gerador.html'), 'utf8');
const m = { exports: {} }; new Function('module', html.match(/<script id="core">([\s\S]*?)<\/script>/)[1])(m); const C = m.exports;

const [truckDir, pngPath, outPath, handle, wmm = '140', xmm = '0', hpct = '100'] = process.argv.slice(2);
if (!truckDir || !pngPath || !outPath || !handle) throw new Error('Uso: node tools/make_fixed.js <pasta_caminhao> <sticker.png> <saida.scs> <usuario> [largura_mm] [x_mm] [altura_%]');
const read = f => new Uint8Array(fs.readFileSync(path.join(truckDir, f)));
const img = decodePNG(fs.readFileSync(pngPath)); if (img.w !== 1024 || img.h !== 256) throw new Error('o PNG deve ser 1024x256');
const lv = C.mipChain(img.data, 1024, 256)[2], icon = { rgba: lv.data, w: lv.w, h: lv.h };
const opts = { width: +wmm / 1000, xoff: +xmm / 1000, yfrac: +hpct / 100 };

const cfgPath = path.join(truckDir, 'truck.json');
let files;
if (fs.existsSync(cfgPath)) {
  const truck = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  const interiors = truck.interiors.map(it => ({ pmgPath: it.pmg, pmdPath: it.pmd, pmg: read(it.file + '.pmg'), pmd: read(it.file + '.pmd'), patch: it.patch, band: it.band }));
  files = C.buildTruckModFiles(truck, interiors, img.data, 1024, 256, handle, icon, opts);
} else {
  files = C.buildFixedModFilesFromBase(read('interior.pmg'), read('interior.pmd'), img.data, 1024, 256, handle, icon, opts);
}
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, Buffer.from(C.makeZip(files)));
console.log('gerado', outPath, fs.statSync(outPath).size, 'bytes,', files.length, 'arquivos');

// Emenda tools/core_model.js (+ patch.json) dentro do núcleo de ../gerador.html. Idempotente (usa marcadores).
const fs = require('fs'), path = require('path');
const htmlPath = path.join(__dirname, '..', 'gerador.html');
let html = fs.readFileSync(htmlPath, 'utf8');
const patch = fs.readFileSync(path.join(__dirname, 'patch2.json'), 'utf8').trim();
let model = fs.readFileSync(path.join(__dirname, 'core_model.js'), 'utf8').replace('/*PATCH_JSON*/null/*END_PATCH_JSON*/', patch);
const B = '/*MODEL_BEGIN*/', E = '/*MODEL_END*/';
const EXPORTS = "if (typeof module !== 'undefined') module.exports = { crc32, mipChain, encodeDXT5, makeDDS, makeTobj, makeZip, cleanHandle, buildModFiles, buildFixedModFiles, buildFixedModFilesFromBase, buildTruckModFiles, readHashFsEntry, mergeFixedPmg, mergeFixedPmd, cityHashPath, buildStickerMesh, stickerLimits, writePMG, writePMD, scsToken, patchPoint, quatMat, PATCH, BAND, RATIO };";

if (html.includes(B)) {
  html = html.slice(0, html.indexOf(B) + B.length) + '\n' + model + '\n' + html.slice(html.indexOf(E));
} else {
  // 1ª vez: remove o makeTobj e o buildModFiles antigos e insere o bloco novo antes do module.exports
  const s1 = html.indexOf('/* .tobj binário'), e1 = html.indexOf('/* ZIP sem compressão');
  if (s1 < 0 || e1 < 0) throw new Error('âncoras do makeTobj não encontradas');
  html = html.slice(0, s1) + html.slice(e1);
  const s2 = html.indexOf('/* Monta os arquivos do mod'), e2 = html.indexOf('if (typeof module');
  if (s2 < 0 || e2 < 0) throw new Error('âncoras do buildModFiles não encontradas');
  html = html.slice(0, s2) + B + '\n' + model + '\n' + E + '\n' + html.slice(e2);
}
html = html.replace(/if \(typeof module[^\n]*\n/, EXPORTS + '\n');
fs.writeFileSync(htmlPath, html);
console.log('gerador.html atualizado:', html.length, 'bytes');

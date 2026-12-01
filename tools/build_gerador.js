// Emenda tools/core_base.js (DDS, ZIP, cleanHandle), tools/core_pack.js (leitura do pack do usuário) e tools/core_model.js (malha, PMG/PMD, mod) dentro do núcleo de ../gerador.html. Idempotente (usa marcadores).
const fs = require('fs'), path = require('path');
const htmlPath = path.join(__dirname, '..', 'gerador.html');
let html = fs.readFileSync(htmlPath, 'utf8');
let model = fs.readFileSync(path.join(__dirname, 'core_model.js'), 'utf8');
const B = '/*MODEL_BEGIN*/', E = '/*MODEL_END*/';
const BB = '/*BASE_BEGIN*/', BE = '/*BASE_END*/';
const base = fs.readFileSync(path.join(__dirname, 'core_base.js'), 'utf8') + '\n' + fs.readFileSync(path.join(__dirname, 'core_pack.js'), 'utf8');
if (!html.includes(BB)) throw new Error('marcadores BASE_BEGIN/BASE_END ausentes no gerador.html');
html = html.slice(0, html.indexOf(BB) + BB.length) + '\n' + base + html.slice(html.indexOf(BE));
const EXPORTS = "if (typeof module !== 'undefined') module.exports = { crc32, mipChain, encodeDXT5, makeDDS, makeTobj, makeZip, cleanHandle, buildModFiles, buildTruckModFiles, readHashFsEntry, hasHashFsEntry, cityHashPath, mergeFixedPmg, mergeFixedPmd, buildStickerMesh, stickerLimits, writePMG, writePMD, scsToken, patchPoint, quatMat, RATIO };";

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

// Gera o núcleo como módulo ES (para o site React/Next): core_base.js + core_pack.js + core_model.js + "export { ... }".
// Uso: node tools/build_core_esm.js <saida.mjs>     ex.: node tools/build_core_esm.js web/src/core/core.mjs
// Não editar a saída à mão: a fonte é tools/core_base.js, core_pack.js e core_model.js.
const fs = require('fs'), path = require('path');

const EXPORTS = ['cleanHandle', 'makeZip', 'mipChain', 'makeDDS', 'buildTruckModFiles', 'readHashFsEntry', 'hasHashFsEntry', 'cityHashPath', 'buildModFiles', 'buildStickerMesh', 'stickerLimits',
  'mergeFixedPmg', 'mergeFixedPmd', 'writePMG', 'writePMD', 'patchPoint', 'RATIO'];
const out = process.argv[2];
if (!out) throw new Error('Uso: node tools/build_core_esm.js <saida.mjs>');

const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n/g, '\n');
const src = '// GERADO por tools/build_core_esm.js a partir de tools/core_base.js, core_pack.js e core_model.js. Não editar.\n'
  + read('core_base.js') + '\n' + read('core_pack.js') + '\n' + read('core_model.js') + '\nexport { ' + EXPORTS.join(', ') + ' };\n';
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, src);
console.log('núcleo ES gerado:', out, src.length, 'bytes,', EXPORTS.length, 'exports');

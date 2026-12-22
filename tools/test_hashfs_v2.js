// Testa a leitura seletiva do base_vehicle.scs com um arquivo real do jogo.
// Uso: node tools/test_hashfs_v2.js <base_vehicle.scs>
const fs = require('fs');
const os = require('os');
const path = require('path');
const { loadModel } = require('./pmgread.js');

const archivePath = process.argv[2];
if (!archivePath) throw new Error('Uso: node tools/test_hashfs_v2.js <base_vehicle.scs>');
const html = fs.readFileSync(path.join(__dirname, '..', 'gerador.html'), 'utf8');
const coreScript = html.match(/<script id="core">([\s\S]*?)<\/script>/);
if (!coreScript) throw new Error('Núcleo do gerador não encontrado em gerador.html.');
const coreModule = { exports: {} };
new Function('module', coreScript[1])(coreModule);
const core = coreModule.exports;

const fd = fs.openSync(archivePath, 'r');
const archive = {
  size: fs.fstatSync(fd).size,
  slice(start, end) {
    const bytes = Buffer.alloc(end - start);
    if (fs.readSync(fd, bytes, 0, bytes.length, start) !== bytes.length) throw new Error('Leitura incompleta do arquivo .scs.');
    return new Blob([bytes]);
  }
};
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ets2-hashfs-v2-'));
const ok = (condition, message) => {
  console.log('  ' + (condition ? '✔ ' : '✘ ') + message);
  if (!condition) throw new Error(message);
};

(async () => {
  let checked = 0;
  try {
    for (const id of ['volvo_fh3', 'volvo_fh4']) {
      const truckDir = path.join(__dirname, '..', 'trucks', id);
      const truck = JSON.parse(fs.readFileSync(path.join(truckDir, 'truck.json'), 'utf8'));
      for (const interior of truck.interiors) {
        const modelPaths = {};
        for (const extension of ['pmg', 'pmd']) {
          const innerPath = interior[extension];
          ok(await core.hasHashFsEntry(archive, innerPath), id + ' contém ' + innerPath);
          const bytes = Buffer.from(await core.readHashFsEntry(archive, innerPath));
          const localPath = path.join(truckDir, interior.file + '.' + extension);
          if (fs.existsSync(localPath)) ok(bytes.equals(fs.readFileSync(localPath)), innerPath + ' coincide com a extração local');
          modelPaths[extension] = path.join(temp, interior.file + '.' + extension);
          fs.writeFileSync(modelPaths[extension], bytes);
          checked++;
        }
        const model = loadModel(modelPaths.pmg, modelPaths.pmd);
        ok(model.pieces.length > 0 && model.H.partCount > 0, id + ' abre o modelo ' + interior.file);
      }
    }
    ok(!(await core.hasHashFsEntry(archive, 'vehicle/arquivo_inexistente.pmg')), 'caminho ausente não aparece no índice');
    console.log('TUDO OK: ' + checked + ' arquivos de modelo lidos do HashFS v2.');
  } finally {
    fs.closeSync(fd);
    fs.rmSync(temp, { recursive: true, force: true });
  }
})().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});

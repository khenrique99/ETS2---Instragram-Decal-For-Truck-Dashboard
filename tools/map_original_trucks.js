const fs = require('fs');
const path = require('path');
const { city64 } = require('./city.js');

const docsDir = process.argv[2] || 'C:/Users/kelvi/OneDrive/Documentos/Euro Truck Simulator 2';
const gameDir = process.argv[3] || 'C:/Program Files (x86)/Steam/steamapps/common/Euro Truck Simulator 2';
const output = process.argv[4] || 'dist/original-truck-interiors.json';

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...walk(full));
    else if (entry.name === 'game.sii') found.push(full);
  }
  return found;
}

const interiors = new Set();
for (const save of walk(docsDir)) {
  const text = fs.readText ? fs.readText(save) : fs.readFileSync(save, 'utf8');
  for (const match of text.matchAll(/data_path:\s*"\/def\/vehicle\/truck\/([^"]+\/interior\/[^"]+\.sii)"/g)) {
    interiors.add(match[1]);
  }
}

function readIndex(pack) {
  const fd = fs.openSync(pack, 'r');
  const size = fs.fstatSync(fd).size;
  const header = Buffer.alloc(20);
  fs.readSync(fd, header, 0, 20, 0);
  if (header.toString('latin1', 0, 4) !== 'SCS#') {
    fs.closeSync(fd);
    return null;
  }
  const count = header.readUInt32LE(12);
  const tableAt = header.readUInt32LE(16);
  if (!count || tableAt + count * 32 > size) {
    fs.closeSync(fd);
    return null;
  }
  const table = Buffer.alloc(count * 32);
  fs.readSync(fd, table, 0, table.length, tableAt);
  fs.closeSync(fd);
  const hashes = new Set();
  for (let i = 0; i < count; i++) hashes.add(table.readBigUInt64LE(i * 32).toString());
  return hashes;
}

const packs = fs.existsSync(gameDir)
  ? fs.readdirSync(gameDir).filter(name => name.toLowerCase().endsWith('.scs')).map(name => path.join(gameDir, name))
  : [];
const modDir = path.join(docsDir, 'mod');
if (fs.existsSync(modDir)) {
  packs.push(...fs.readdirSync(modDir).filter(name => name.toLowerCase().endsWith('.scs')).map(name => path.join(modDir, name)));
}

const indexes = packs.map(pack => ({ pack, hashes: readIndex(pack) })).filter(item => item.hashes);
const report = [...interiors].sort().map(defPath => {
  const siiPath = `def/vehicle/truck/${defPath}`;
  const archiveMatches = indexes.filter(item => item.hashes.has(city64(siiPath).toString()) || item.hashes.has(city64(`/${siiPath}`).toString()));
  const pmgBase = defPath.replace(/\/interior\/[^/]+\.sii$/, '/interior');
  const interiorName = path.posix.basename(defPath, '.sii');
  const pmgCandidates = [
    `vehicle/truck/${pmgBase}/model/${interiorName}.pmg`,
    `vehicle/truck/${pmgBase}/${interiorName}.pmg`,
    `vehicle/truck/${pmgBase}/model.pmg`
  ];
  const pmgMatches = pmgCandidates.map(candidate => ({
    candidate,
    packs: indexes.filter(item => item.hashes.has(city64(candidate).toString())).map(item => path.basename(item.pack))
  }));
  return {
    interior: defPath,
    siiPacks: archiveMatches.map(item => path.basename(item.pack)),
    pmgCandidates: pmgMatches.filter(match => match.packs.length)
  };
});

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify({ generatedAt: new Date().toISOString(), docsDir, gameDir, interiors: report }, null, 2));
console.log(`Inventariados ${report.length} interiores. Relatorio: ${output}`);

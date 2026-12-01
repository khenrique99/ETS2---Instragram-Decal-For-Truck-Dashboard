// Extrai do pack do caminhão (HashFS v1) só os arquivos de interior usados como base do mod, para a pasta do projeto.
// Uso: node tools/extract_truck.js <pack.scs> <pasta_destino>
//   Se <pasta_destino>/truck.json existir, extrai cada item de "interiors" como <file>.pmg/<file>.pmd.
//   Sem truck.json: FH5 (24_gt) → interior.pmg / interior.pmd.
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { city64 } = require('./city.js');

const [pack, destDir] = process.argv.slice(2);
if (!pack || !destDir) throw new Error('Uso: node tools/extract_truck.js <pack.scs> <pasta_destino>');
const cfgPath = path.join(destDir, 'truck.json');
const jobs = fs.existsSync(cfgPath)
  ? JSON.parse(fs.readFileSync(cfgPath, 'utf8')).interiors.flatMap(it => [[it.pmg, it.file + '.pmg'], [it.pmd, it.file + '.pmd']])
  : [['vehicle/truck/volvo_fh_2021/tonho_nunes/interior/24_gt.pmg', 'interior.pmg'], ['vehicle/truck/volvo_fh_2021/tonho_nunes/interior/24_gt.pmd', 'interior.pmd']];   // = FIXED_INTERIOR_PMG/PMD

const fd = fs.openSync(pack, 'r'), size = fs.fstatSync(fd).size, hdr = Buffer.alloc(20);
fs.readSync(fd, hdr, 0, 20, 0);
const count = hdr.readUInt32LE(12), tableAt = hdr.readUInt32LE(16);
if (hdr.toString('latin1', 0, 4) !== 'SCS#' || !count || tableAt + count * 32 > size) throw new Error('Arquivo não é um pack HashFS válido.');
const table = Buffer.alloc(count * 32); fs.readSync(fd, table, 0, table.length, tableAt);

function extract(inner, outName) {
  const want = city64(inner);
  for (let i = 0; i < count; i++) {
    const o = i * 32;
    if (table.readBigUInt64LE(o) !== want) continue;
    const off = Number(table.readBigUInt64LE(o + 8)), flags = table.readUInt32LE(o + 16), csize = table.readUInt32LE(o + 28);
    if (off + csize > size) throw new Error('Entrada fora dos limites do pack: ' + inner);
    const raw = Buffer.alloc(csize); fs.readSync(fd, raw, 0, csize, off);
    const data = (flags & 2) ? zlib.inflateSync(raw) : raw;
    fs.mkdirSync(destDir, { recursive: true });
    fs.writeFileSync(path.join(destDir, outName), data);
    console.log('ok', inner, '→', path.join(destDir, outName), data.length, 'bytes');
    return;
  }
  throw new Error('Não encontrado no pack: ' + inner);
}
for (const [inner, outName] of jobs) extract(inner, outName);

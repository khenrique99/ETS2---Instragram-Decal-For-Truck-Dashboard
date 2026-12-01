// Extrai do pack do caminhão (HashFS v1) só os dois arquivos de interior usados como base do mod, para a pasta do projeto.
// Uso: node tools/extract_truck.js <pack.scs> <pasta_destino>   ex.: node tools/extract_truck.js "Pack.scs" trucks/volvo_fh5
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { city64 } = require('./city.js');

const INTERIOR = 'vehicle/truck/volvo_fh_2021/tonho_nunes/interior/24_gt';   // mesmo caminho de FIXED_INTERIOR_PMG/PMD em core_model.js
const [pack, destDir] = process.argv.slice(2);
if (!pack || !destDir) throw new Error('Uso: node tools/extract_truck.js <pack.scs> <pasta_destino>');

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
extract(INTERIOR + '.pmg', 'interior.pmg');
extract(INTERIOR + '.pmd', 'interior.pmd');

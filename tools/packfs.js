// Leitor mínimo de pacotes .scs para as ferramentas de desenvolvimento (Node, sem dependências).
// Lê HashFS v1 (packs do Tonho Nunes) e ZIP (mods comuns). HashFS v2 (jogo base atual: def.scs, vehicle.scs…)
// só é DETECTADO: o pacote volta com supported=false e o motivo, para a ferramenta avisar em vez de ler lixo.
//
// openPack(arquivo) → { file, name, format, supported, reason?, has(caminho), read(caminho), list(pasta), close() }
//   caminho: dentro do pack, com ou sem "/" inicial (ex.: "def/vehicle/truck/volvo.fh_2021/interior/gt_dyn.sii")
//   read → Buffer | null (já descomprimido);  list → { dirs: [...], files: [...] } | null
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { city64 } = require('./city.js');

// HashFS v1: cabeçalho = magic(4) versão(2) sal(2) método(4) nº de entradas(4) início da tabela(4)
const HASHFS_HEADER_SIZE = 20;
const HASHFS_ENTRY_SIZE = 32; // hash(8) offset(8) flags(4) crc(4) tamanho(4) tamanho comprimido(4)
const HASHFS_FLAG_COMPRESSED = 2;
const HASHFS_FLAG_DIRECTORY = 1; // a entrada é a listagem de uma pasta: uma linha por item, "*" antes das subpastas

const ZIP_LOCAL_SIG = 0x04034b50;
const ZIP_CENTRAL_SIG = 0x02014b50;
const ZIP_END_SIG = 0x06054b50;
const ZIP_END_MAX_SCAN = 0xffff + 22; // comentário máximo + registro final
const ZIP_METHOD_STORED = 0;
const ZIP_METHOD_DEFLATE = 8;

function cleanPath(inner) {
  return inner.replace(/\\/g, '/').replace(/^\/+/, '').replace(/\/+$/, '');
}

function parseDirectoryListing(buffer) {
  const lines = buffer.toString('utf8').split('\n').map(line => line.replace(/\r$/, '')).filter(Boolean);
  return {
    dirs: lines.filter(line => line[0] === '*').map(line => line.slice(1)),
    files: lines.filter(line => line[0] !== '*')
  };
}

function readAt(fd, offset, length, what) {
  const buffer = Buffer.alloc(length);
  const got = fs.readSync(fd, buffer, 0, length, offset);
  if (got !== length) throw new Error(`Leitura incompleta de ${what}: esperado ${length} bytes, veio ${got}.`);
  return buffer;
}

function unsupportedPack(file, fd, format, reason) {
  return { file, name: path.basename(file), format, supported: false, reason, has: () => false, read: () => null, list: () => null, close: () => fs.closeSync(fd) };
}

function openHashFs1(file, fd, size, header) {
  const count = header.readUInt32LE(12);
  const tableAt = header.readUInt32LE(16);
  if (!count || tableAt + count * HASHFS_ENTRY_SIZE > size) throw new Error(`Índice HashFS inválido em ${file}.`);
  const table = readAt(fd, tableAt, count * HASHFS_ENTRY_SIZE, 'a tabela de entradas');
  const entries = new Map();
  for (let i = 0; i < count; i++) {
    const at = i * HASHFS_ENTRY_SIZE;
    entries.set(table.readBigUInt64LE(at), {
      offset: Number(table.readBigUInt64LE(at + 8)),
      flags: table.readUInt32LE(at + 16),
      compressedSize: table.readUInt32LE(at + 28)
    });
  }
  const find = inner => entries.get(city64(cleanPath(inner))) || null;
  const read = inner => {
    const entry = find(inner);
    if (!entry) return null;
    if (entry.offset + entry.compressedSize > size) throw new Error(`Entrada fora dos limites do pack: ${inner}`);
    const raw = readAt(fd, entry.offset, entry.compressedSize, inner);
    return entry.flags & HASHFS_FLAG_COMPRESSED ? zlib.inflateSync(raw) : raw;
  };
  return {
    file, name: path.basename(file), format: 'hashfs1', supported: true,
    has: inner => find(inner) !== null,
    read,
    list: inner => {
      const entry = find(inner);
      return entry && entry.flags & HASHFS_FLAG_DIRECTORY ? parseDirectoryListing(read(inner)) : null;
    },
    close: () => fs.closeSync(fd)
  };
}

function openZip(file, fd, size) {
  const scan = Math.min(size, ZIP_END_MAX_SCAN);
  const tail = readAt(fd, size - scan, scan, 'o fim do ZIP');
  let end = -1;
  for (let i = tail.length - 22; i >= 0; i--) {
    if (tail.readUInt32LE(i) === ZIP_END_SIG) { end = i; break; }
  }
  if (end < 0) throw new Error(`ZIP sem registro final: ${file}`);
  const total = tail.readUInt16LE(end + 10);
  const centralSize = tail.readUInt32LE(end + 12);
  const centralAt = tail.readUInt32LE(end + 16);
  if (total === 0xffff || centralSize === 0xffffffff || centralAt === 0xffffffff) {
    return unsupportedPack(file, fd, 'zip64', 'ZIP64 não é suportado por esta ferramenta.');
  }
  const central = readAt(fd, centralAt, centralSize, 'o diretório central do ZIP');
  const entries = new Map();
  for (let at = 0, i = 0; i < total; i++) {
    if (central.readUInt32LE(at) !== ZIP_CENTRAL_SIG) throw new Error(`Diretório central do ZIP corrompido: ${file}`);
    const nameLength = central.readUInt16LE(at + 28);
    const extraLength = central.readUInt16LE(at + 30);
    const commentLength = central.readUInt16LE(at + 32);
    const name = cleanPath(central.toString('utf8', at + 46, at + 46 + nameLength)).toLowerCase();
    entries.set(name, { method: central.readUInt16LE(at + 10), compressedSize: central.readUInt32LE(at + 20), localAt: central.readUInt32LE(at + 42) });
    at += 46 + nameLength + extraLength + commentLength;
  }
  const find = inner => entries.get(cleanPath(inner).toLowerCase()) || null;
  const read = inner => {
    const entry = find(inner);
    if (!entry) return null;
    const local = readAt(fd, entry.localAt, 30, `o cabeçalho local de ${inner}`);
    if (local.readUInt32LE(0) !== ZIP_LOCAL_SIG) throw new Error(`Cabeçalho local do ZIP corrompido: ${inner}`);
    const dataAt = entry.localAt + 30 + local.readUInt16LE(26) + local.readUInt16LE(28);
    const raw = readAt(fd, dataAt, entry.compressedSize, inner);
    if (entry.method === ZIP_METHOD_STORED) return raw;
    if (entry.method === ZIP_METHOD_DEFLATE) return zlib.inflateRawSync(raw);
    throw new Error(`Método de compressão ${entry.method} não suportado: ${inner}`);
  };
  return {
    file, name: path.basename(file), format: 'zip', supported: true,
    has: inner => find(inner) !== null,
    read,
    list: inner => {
      const prefix = cleanPath(inner).toLowerCase();
      const start = prefix ? `${prefix}/` : '';
      const dirs = new Set();
      const files = [];
      for (const name of entries.keys()) {
        if (!name.startsWith(start) || name === start) continue;
        const rest = name.slice(start.length);
        const slash = rest.indexOf('/');
        if (slash < 0) files.push(rest);
        else if (rest.slice(slash + 1)) dirs.add(rest.slice(0, slash));
      }
      return dirs.size || files.length ? { dirs: [...dirs], files } : null;
    },
    close: () => fs.closeSync(fd)
  };
}

function openPack(file) {
  const fd = fs.openSync(file, 'r');
  try {
    const size = fs.fstatSync(fd).size;
    if (size < HASHFS_HEADER_SIZE) return unsupportedPack(file, fd, 'desconhecido', 'Arquivo pequeno demais para ser um pack.');
    const header = readAt(fd, 0, HASHFS_HEADER_SIZE, 'o cabeçalho');
    if (header.toString('latin1', 0, 4) === 'SCS#') {
      const version = header.readUInt16LE(4);
      if (version === 1) return openHashFs1(file, fd, size, header);
      return unsupportedPack(file, fd, `hashfs${version}`, `HashFS v${version} ainda não é lido (tabela de entradas comprimida; falta o leitor).`);
    }
    if (header.readUInt32LE(0) === ZIP_LOCAL_SIG) return openZip(file, fd, size);
    return unsupportedPack(file, fd, 'desconhecido', 'Formato não reconhecido (nem HashFS nem ZIP).');
  } catch (error) {
    fs.closeSync(fd);
    throw error;
  }
}

module.exports = { openPack };

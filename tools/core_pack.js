/* ===== leitura de pack SCS (HashFS v1) — navegador e Node; só o índice e as entradas pedidas, nunca o pack inteiro ===== */
/* O pack é um arquivo do USUÁRIO (File/Blob); nada dele é enviado a lugar nenhum nem guardado no repositório. */
const CITY_MASK = (1n << 64n) - 1n;
const CITY_K0 = 0xc3a5c85c97cb3127n, CITY_K1 = 0xb492b66fbe98f273n, CITY_K2 = 0x9ae16a3b2f90404fn;
const CITY_K3 = 0xc949d7c7509e6557n, CITY_KM = 0x9ddfea08eb382d69n;

function u64add(a, b) { return (a + b) & CITY_MASK; }
function u64mul(a, b) { return (a * b) & CITY_MASK; }
function cityRot(v, n) { v &= CITY_MASK; return n === 0 ? v : ((v >> BigInt(n)) | (v << BigInt(64 - n))) & CITY_MASK; }
function citySmix(v) { return v ^ (v >> 47n); }
function cityHash16(u, v, mul) {
  let a = u64mul(u ^ v, mul); a ^= a >> 47n;
  let b = u64mul(v ^ a, mul); b ^= b >> 47n;
  return u64mul(b, mul);
}
function cityHash0to16(bytes) {
  const len = bytes.length, L = BigInt(len), dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (len > 8) return cityHash16(dv.getBigUint64(0, true), cityRot(u64add(dv.getBigUint64(len - 8, true), L), len), CITY_KM) ^ dv.getBigUint64(len - 8, true);
  if (len >= 4) {
    const a = BigInt(dv.getUint32(0, true)), b = BigInt(dv.getUint32(len - 4, true));
    return cityHash16(u64add(L, a << 3n), b, CITY_KM);
  }
  if (len > 0) {
    const a = BigInt(bytes[0]), b = BigInt(bytes[len >> 1]), c = BigInt(bytes[len - 1]);
    const y = a + (b << 8n), z = L + (c << 2n);
    return u64mul(citySmix(u64mul(y, CITY_K2) ^ u64mul(z, CITY_K3)), CITY_K2);
  }
  return CITY_K2;
}
function cityHash17to32(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), len = bytes.length, L = BigInt(len);
  const a = u64mul(dv.getBigUint64(0, true), CITY_K1), b = dv.getBigUint64(8, true);
  const c = u64mul(dv.getBigUint64(len - 8, true), CITY_K2), d = u64mul(dv.getBigUint64(len - 16, true), CITY_K0);
  const first = u64add(u64add(cityRot(u64add(a - b, 0n), 43), cityRot(c, 30)), d);
  const second = u64add(u64add(a, cityRot(b ^ CITY_K3, 20)) - c, L);
  return cityHash16(first, second, CITY_KM);
}
function cityHash33to64(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), len = bytes.length, L = BigInt(len);
  let z = dv.getBigUint64(24, true);
  let a = u64add(dv.getBigUint64(0, true), u64mul(u64add(L, dv.getBigUint64(len - 16, true)), CITY_K0));
  let b = cityRot(u64add(a, z), 52), c = cityRot(a, 37);
  a = u64add(a, dv.getBigUint64(8, true)); c = u64add(c, cityRot(a, 7));
  a = u64add(a, dv.getBigUint64(16, true));
  const vf = u64add(a, z), vs = u64add(u64add(b, cityRot(a, 31)), c);
  a = u64add(dv.getBigUint64(16, true), dv.getBigUint64(len - 32, true));
  z = dv.getBigUint64(len - 8, true); b = cityRot(u64add(a, z), 52); c = cityRot(a, 37);
  a = u64add(a, dv.getBigUint64(len - 24, true)); c = u64add(c, cityRot(a, 7));
  a = u64add(a, dv.getBigUint64(len - 16, true));
  const wf = u64add(a, z), ws = u64add(u64add(b, cityRot(a, 31)), c);
  const r = citySmix(u64add(u64mul(u64add(vf, ws), CITY_K2), u64mul(u64add(wf, vs), CITY_K0)));
  return u64mul(citySmix(u64add(u64mul(r, CITY_K0), vs)), CITY_K2);
}
function cityHashPath(path) {
  const bytes = enc.encode(path);
  if (bytes.length > 64) throw new Error('Caminho HashFS maior que o suportado pelo gerador.');
  return bytes.length <= 16 ? cityHash0to16(bytes) : bytes.length <= 32 ? cityHash17to32(bytes) : cityHash33to64(bytes);
}

const HASHFS_MAX_ENTRIES = 1000000, HASHFS_MAX_PMG = 64 * 1024 * 1024, HASHFS_MAX_OTHER = 4 * 1024 * 1024;
const hashFsIndexCache = new WeakMap();   // pack (File/Blob) -> índice já lido

/* Lê e valida o cabeçalho (magic "SCS#", hash CITY) e a tabela de entradas (32 B cada). */
async function readHashFsIndex(packFile) {
  if (hashFsIndexCache.has(packFile)) return hashFsIndexCache.get(packFile);
  const header = new Uint8Array(await packFile.slice(0, 20).arrayBuffer());
  const isScs = header.length === 20 && header[0] === 0x53 && header[1] === 0x43 && header[2] === 0x53 && header[3] === 0x23;   // "SCS#"
  const isCity = isScs && header[8] === 0x43 && header[9] === 0x49 && header[10] === 0x54 && header[11] === 0x59;               // "CITY"
  if (!isScs) throw new Error('Este arquivo não é um pack .scs do jogo.');
  if (!isCity) throw new Error('Formato de pack .scs não suportado (esperado HashFS com CityHash).');
  const count = readU32(header, 12), tableOffset = readU32(header, 16), tableLength = count * 32;
  if (!count || count > HASHFS_MAX_ENTRIES || tableOffset + tableLength > packFile.size) throw new Error('Índice do pack inválido.');
  const table = new Uint8Array(await packFile.slice(tableOffset, tableOffset + tableLength).arrayBuffer());
  const index = { count, dv: new DataView(table.buffer, table.byteOffset, table.byteLength) };
  hashFsIndexCache.set(packFile, index);
  return index;
}
/* { offset, flags, size } da entrada ou null. Só consulta o índice. */
async function findHashFsEntry(packFile, path) {
  const { count, dv } = await readHashFsIndex(packFile), wanted = cityHashPath(path);
  for (let i = 0; i < count; i++) {
    const o = 32 * i;
    if (dv.getBigUint64(o, true) !== wanted) continue;
    const offset = Number(dv.getBigUint64(o + 8, true)), flags = dv.getUint32(o + 16, true), size = dv.getUint32(o + 28, true);
    if (!Number.isSafeInteger(offset) || offset + size > packFile.size) throw new Error('Entrada do pack fora dos limites: ' + path);
    return { offset, flags, size };
  }
  return null;
}
async function hasHashFsEntry(packFile, path) { return (await findHashFsEntry(packFile, path)) !== null; }

/* Bytes (descomprimidos) de um arquivo do pack. Descompressão com limite de tamanho. */
async function readHashFsEntry(packFile, path) {
  if (typeof DecompressionStream !== 'function') throw new Error('Este navegador não oferece descompressão; use o Chrome ou Edge atualizado.');
  const maxOutput = path.endsWith('.pmg') ? HASHFS_MAX_PMG : HASHFS_MAX_OTHER;
  const entry = await findHashFsEntry(packFile, path);
  if (!entry) throw new Error('O arquivo selecionado não contém ' + path + '. Selecione o pack do caminhão escolhido.');
  const bytes = new Uint8Array(await packFile.slice(entry.offset, entry.offset + entry.size).arrayBuffer());
  if ((entry.flags & 2) === 0) {
    if (bytes.length > maxOutput) throw new Error('Arquivo do interior excede o limite esperado: ' + path);
    return bytes;
  }
  if (bytes.length < 6) throw new Error('Entrada compactada truncada: ' + path);
  const rawDeflate = bytes.subarray(2, bytes.length - 4);   // sem o cabeçalho zlib (2 B) e o adler32 (4 B)
  const reader = new Blob([rawDeflate]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > maxOutput) { await reader.cancel(); throw new Error('Descompressão excedeu o limite de tamanho para ' + path + '.'); }
      chunks.push(value);
    }
  } catch (error) {
    if (/limite de tamanho/.test(error.message)) throw error;
    throw new Error('Não foi possível descomprimir ' + path + ' do pack: ' + error.message);
  }
  const output = new Uint8Array(total);
  let cursor = 0;
  for (const chunk of chunks) { output.set(chunk, cursor); cursor += chunk.length; }
  return output;
}

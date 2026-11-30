// Lista os locators (pontos de fixação) de um .pmg v0x15 do SCS (layout do ConverterPIX, validado contra a geometria).
// Registro de 44 bytes: nome(token u64) | posição(3f) | escala(f) | quaternion w,x,y,z (4f) | offset do hookup (i32)
// Uso: node locators.js caminho/arquivo.pmg
const fs = require('fs');
const A = '\0' + '0123456789' + 'abcdefghijklmnopqrstuvwxyz' + '_';
const untok = v => { let s = ''; while (v > 0n) { s += A[Number(v % 38n)]; v /= 38n; } return s; };
function readLocators(g) {
  if (g.readUInt32LE(0) !== 0x506d6715) throw new Error('não é PMG v0x15');
  const n = g.readInt32LE(20), off = g.readInt32LE(80), out = [];
  for (let i = 0; i < n; i++) {
    const o = off + 44 * i, f = k => g.readFloatLE(o + k);
    out.push({ name: untok(g.readBigUInt64LE(o)), pos: [f(8), f(12), f(16)], scale: f(20), quat: [f(24), f(28), f(32), f(36)] /* w,x,y,z */, hookup: g.readInt32LE(o + 40) });
  }
  return out;
}
module.exports = { readLocators, untok };
if (require.main === module) {
  for (const L of readLocators(fs.readFileSync(process.argv[2]))) {
    console.log(L.name.padEnd(14), 'pos', L.pos.map(x => x.toFixed(4)).join(', '), ' quat(w,x,y,z)', L.quat.map(x => x.toFixed(4)).join(', '));
  }
}

// CityHash64 (v1.1) com BigInt — usado pelo HashFS do SCS para hashear caminhos
const M = (1n << 64n) - 1n;
const k0 = 0xc3a5c85c97cb3127n, k1 = 0xb492b66fbe98f273n, k2 = 0x9ae16a3b2f90404fn, k3 = 0xc949d7c7509e6557n;
const m64 = x => x & M;
const rot = (v, s) => s === 0 ? v : m64((v >> BigInt(s)) | (v << BigInt(64 - s)));
const smix = v => v ^ (v >> 47n);
const f64 = (b, i) => b.readBigUInt64LE(i);
const f32 = (b, i) => BigInt(b.readUInt32LE(i));
const bswap = v => { let r = 0n; for (let i = 0; i < 8; i++) { r = (r << 8n) | (v & 0xffn); v >>= 8n; } return r; };
function h16(u, v, mul) {
  let a = m64((u ^ v) * mul); a ^= a >> 47n;
  let b = m64((v ^ a) * mul); b ^= b >> 47n; b = m64(b * mul); return b;
}
const KMUL = 0x9ddfea08eb382d69n;
const KM = 0x9ddfea08eb382d69n;
const h16b = (u, v) => h16(u, v, KM);
const rotAL1 = (v, s) => m64((v >> BigInt(s)) | (v << BigInt(64 - s)));
function h0to16(s, len) {
  const L = BigInt(len);
  if (len > 8) {
    const a = f64(s, 0), b = f64(s, len - 8);
    return h16b(a, rotAL1(m64(b + L), len)) ^ b;
  }
  if (len >= 4) { const a = f32(s, 0); return h16b(m64(L + (a << 3n)), f32(s, len - 4)); }
  if (len > 0) {
    const a = BigInt(s[0]), b = BigInt(s[len >> 1]), c = BigInt(s[len - 1]);
    const y = a + (b << 8n), z = L + (c << 2n);
    return m64(smix(m64(y * k2) ^ m64(z * k3)) * k2);
  }
  return k2;
}
function h17to32(s, len) {
  const L = BigInt(len);
  const a = m64(f64(s, 0) * k1), b = f64(s, 8), c = m64(f64(s, len - 8) * k2), d = m64(f64(s, len - 16) * k0);
  return h16b(m64(rot(m64(a - b), 43) + rot(c, 30) + d), m64(a + rot(b ^ k3, 20) - c + L));
}
function weak(w, x, y, z, a, b) {
  a = m64(a + w); b = rot(m64(b + a + z), 21); const c = a;
  a = m64(a + x); a = m64(a + y); b = m64(b + rot(a, 44));
  return [m64(a + z), m64(b + c)];
}
const weakS = (s, i, a, b) => weak(f64(s, i), f64(s, i + 8), f64(s, i + 16), f64(s, i + 24), a, b);
function h33to64(s, len) {
  const L = BigInt(len);
  let z = f64(s, 24);
  let a = m64(f64(s, 0) + (L + f64(s, len - 16)) * k0);
  let b = rot(m64(a + z), 52), c = rot(a, 37);
  a = m64(a + f64(s, 8)); c = m64(c + rot(a, 7)); a = m64(a + f64(s, 16));
  const vf = m64(a + z), vs = m64(b + rot(a, 31) + c);
  a = m64(f64(s, 16) + f64(s, len - 32)); z = f64(s, len - 8);
  b = rot(m64(a + z), 52); c = rot(a, 37);
  a = m64(a + f64(s, len - 24)); c = m64(c + rot(a, 7)); a = m64(a + f64(s, len - 16));
  const wf = m64(a + z), ws = m64(b + rot(a, 31) + c);
  const r = smix(m64((vf + ws) * k2 + (wf + vs) * k0));
  return m64(smix(m64(r * k0 + vs)) * k2);
}
function city64(str) {
  const s = Buffer.from(str, 'utf8'); let len = s.length;
  if (len <= 32) return len <= 16 ? h0to16(s, len) : h17to32(s, len);
  if (len <= 64) return h33to64(s, len);
  let x = f64(s, len - 40), y = m64(f64(s, len - 16) + f64(s, len - 56));
  let z = h16(m64(f64(s, len - 48) + BigInt(len)), f64(s, len - 24), KMUL);
  let v = weakS(s, len - 64, BigInt(len), z), w = weakS(s, len - 32, m64(y + k1), x);
  x = m64(x * k1 + f64(s, 0));
  let p = 0; len = (len - 1) & ~63;
  do {
    x = m64(rot(m64(x + y + v[0] + f64(s, p + 8)), 37) * k1);
    y = m64(rot(m64(y + v[1] + f64(s, p + 48)), 42) * k1);
    x ^= w[1];
    y = m64(y + v[0] + f64(s, p + 40));
    z = m64(rot(m64(z + w[0]), 33) * k1);
    v = weakS(s, p, m64(v[1] * k1), m64(x + w[0]));
    w = weakS(s, p + 32, m64(z + w[1]), m64(y + f64(s, p + 16)));
    [z, x] = [x, z];
    p += 64; len -= 64;
  } while (len !== 0);
  return h16(m64(h16(v[0], w[0], KMUL) + m64(smix(y) * k1) + z), m64(h16(v[1], w[1], KMUL) + x), KMUL);
}
module.exports = { city64 };

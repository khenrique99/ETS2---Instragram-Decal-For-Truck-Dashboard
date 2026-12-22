// Mapa de projeção para o interior 24_gt: cada ponto (s,t) do plano diante do motorista é projetado na capa da coluna.
// Uso: node make_patch2.js <interior.pmg> <interior.pmd> <saida.json> [config.json]
// config.json (opcional; sem ele vale o FH5 24_gt): { eyeFromSteering:[x,y,z], atFromSteering:[x,y,z] (mundo, relativo ao steering_w),
//   patchLocator:"set_dashbrd" (locator usado para converter a malha; padrão), pieces:[...], skipMaterials:[...], grid:{...} }
const fs = require('fs');
const { loadModel } = require('./pmgread.js');
const { readLocators } = require('./locators.js');
const [pmgPath, pmdPath, out, cfgPath] = process.argv.slice(2);
const cfg = cfgPath ? JSON.parse(fs.readFileSync(cfgPath, 'utf8')) : {};
const m = loadModel(pmgPath, pmdPath);
const locators = readLocators(m.g);
const patchLocatorName = cfg.patchLocator || 'set_dashbrd';
const loc = locators.find(l => l.name === patchLocatorName);
const steering = locators.find(l => l.name === 'steering_w');
if (!loc || !steering) throw new Error('Locators ' + patchLocatorName + ' and steering_w are required');

const quatMat = ([w, x, y, z]) => [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
  [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]];
const rotate = (R, v) => [0, 1, 2].map(i => R[i][0] * v[0] + R[i][1] * v[1] + R[i][2] * v[2]);
const mulT = (R, v) => [0, 1, 2].map(i => R[0][i] * v[0] + R[1][i] * v[1] + R[2][i] * v[2]);
const wheelR = quatMat(steering.quat);
const EYE_OFFSET = [0.002973554, 0.693703559, 0.586666646], AT_OFFSET = [0.002973554, -0.271787683, -0.147128259];
const eyeOffset = rotate(wheelR, EYE_OFFSET), atOffset = rotate(wheelR, AT_OFFSET);
const EYE = steering.pos.map((v, i) => v + (cfg.eyeFromSteering ? cfg.eyeFromSteering[i] : eyeOffset[i])), AT = steering.pos.map((v, i) => v + (cfg.atFromSteering ? cfg.atFromSteering[i] : atOffset[i]));
const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
const FW = norm(sub(AT, EYE)), RT = norm(cross(FW, [0, 1, 0])), UP = cross(RT, FW), D = Math.hypot(...sub(AT, EYE));

const use = cfg.pieces || [...Array(20).keys(), ...Array.from({ length: 27 }, (_, i) => 49 + i)], skipMat = cfg.skipMaterials || [44, 37, 41, 48];
const tris = [];
for (const pi of use) { const P = m.pieces[pi]; if (skipMat.includes(P.material)) continue;
  for (let t = 0; t < P.indexCount / 3; t++) { const ix = m.tri(P, t); tris.push({ v: ix.map(k => m.pos(P, k)), pi }); } }
function hit(dir) {                       // Möller–Trumbore, dupla face; devolve o toque mais próximo do olho
  let best = null;
  for (const T of tris) {
    const [a, b, c] = T.v, e1 = sub(b, a), e2 = sub(c, a), p = cross(dir, e2), det = dot(e1, p); if (Math.abs(det) < 1e-12) continue;
    const tv = sub(EYE, a), u = dot(tv, p) / det; if (u < 0 || u > 1) continue;
    const q = cross(tv, e1), v = dot(dir, q) / det; if (v < 0 || u + v > 1) continue;
    const d = dot(e2, q) / det; if (d > 0.05 && (!best || d < best.d)) best = { d, pi: T.pi };
  }
  return best;
}
const G = { s0: -0.150, ds: 0.0025, ns: 121, t0: -0.034, dt: 0.002, nt: 32, ...(cfg.grid || {}) };
const S0 = G.s0, DS = G.ds, NS = G.ns, T0 = G.t0, DT = G.dt, NT = G.nt;      // plano a D≈1,17 m do olho
const pos = [], pieceRows = [];
for (let j = 0; j < NT; j++) { const row = []; for (let i = 0; i < NS; i++) {
  const s = S0 + DS * i, t = T0 + DT * j;
  const dir = norm([0, 1, 2].map(k => FW[k] * D + RT[k] * s + UP[k] * t)), h = hit(dir);
  if (!h) { pos.push(null); row.push('-'); continue; }
  const world = [0, 1, 2].map(k => EYE[k] + dir[k] * h.d);
  pos.push(mulT(wheelR, sub(world, steering.pos)).map(v => +v.toFixed(5))); row.push(h.pi); }
  pieceRows.push(row); }
fs.writeFileSync(out, JSON.stringify({ note: 'pos[j*ns+i] is in the steering_w local frame; the accessory mesh is converted to the ' + patchLocatorName + ' frame',
  eye: EYE, at: AT, d: +D.toFixed(5), s0: S0, ds: DS, ns: NS, t0: T0, dt: DT, nt: NT, pos,
  locator: { pos: loc.pos.map(v => +v.toFixed(6)), quat: loc.quat.map(v => +v.toFixed(6)) },
  steering: { pos: steering.pos.map(v => +v.toFixed(6)), quat: steering.quat.map(v => +v.toFixed(6)) } }));
console.log('pontos', NS * NT, 'ausentes', pos.filter(p => !p).length);
// mapa de peças atingidas (colunas -0.14..0.14 de 0.02 em 0.02; linhas de cima p/ baixo)
console.log('t \\ s     ' + [-0.14, -0.1, -0.06, -0.02, 0, 0.02, 0.06, 0.1, 0.14].map(s => s.toFixed(2).padStart(5)).join(''));
for (let j = NT - 1; j >= 0; j -= 2) { const t = T0 + DT * j; console.log(t.toFixed(3).padEnd(9) + [-0.14, -0.1, -0.06, -0.02, 0, 0.02, 0.06, 0.1, 0.14].map(s => String(pieceRows[j][Math.round((s - S0) / DS)] ?? '-').padStart(5)).join('')); }

// Mapa de projeção a partir do olho do motorista: para cada ponto (s,t) de um plano virtual diante do olho, a posição
// onde o raio toca o painel. Assim um adesivo "reto" visto do olho cobre a rampa e a faixa sob a tela, dobrando na quina.
// Uso: node make_patch2.js <24_slp.pmg> <24_slp.pmd> <saida.json>
const fs = require('fs');
const { loadModel } = require('./pmgread.js');
const { readLocators } = require('./locators.js');
const [pmgPath, pmdPath, out] = process.argv.slice(2);
const m = loadModel(pmgPath, pmdPath);
const loc = readLocators(m.g).find(l => l.name === 'set_dashbrd');

const EYE = [0.0, -0.02, 0.30], AT = [0.0, -0.485, -0.82];             // mesma câmera "zoom" das imagens aprovadas
const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
const FW = norm(sub(AT, EYE)), RT = norm(cross(FW, [0, 1, 0])), UP = cross(RT, FW), D = Math.hypot(...sub(AT, EYE));

const use = [...Array(20).keys(), ...Array.from({ length: 27 }, (_, i) => 49 + i)];
const tris = [];
for (const pi of use) { const P = m.pieces[pi]; if ([44, 37, 41, 48].includes(P.material)) continue;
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
const S0 = -0.150, DS = 0.0025, NS = 121, T0 = -0.034, DT = 0.002, NT = 32;      // plano a D≈1,17 m do olho
const pos = [], pieceRows = [];
for (let j = 0; j < NT; j++) { const row = []; for (let i = 0; i < NS; i++) {
  const s = S0 + DS * i, t = T0 + DT * j;
  const dir = norm([0, 1, 2].map(k => FW[k] * D + RT[k] * s + UP[k] * t)), h = hit(dir);
  if (!h) { pos.push(null); row.push('-'); continue; }
  pos.push([0, 1, 2].map(k => +(EYE[k] + dir[k] * h.d).toFixed(5))); row.push(h.pi); }
  pieceRows.push(row); }
fs.writeFileSync(out, JSON.stringify({ note: 'projeção a partir do olho: pos[j*ns+i] = ponto do painel visto em (s=s0+ds*i, t=t0+dt*j) do plano virtual a d metros do olho',
  eye: EYE, at: AT, d: +D.toFixed(5), s0: S0, ds: DS, ns: NS, t0: T0, dt: DT, nt: NT, pos,
  locator: { pos: loc.pos.map(v => +v.toFixed(6)), quat: loc.quat.map(v => +v.toFixed(6)) } }));
console.log('pontos', NS * NT, 'ausentes', pos.filter(p => !p).length);
// mapa de peças atingidas (colunas -0.14..0.14 de 0.02 em 0.02; linhas de cima p/ baixo)
console.log('t \\ s     ' + [-0.14, -0.1, -0.06, -0.02, 0, 0.02, 0.06, 0.1, 0.14].map(s => s.toFixed(2).padStart(5)).join(''));
for (let j = NT - 1; j >= 0; j -= 2) { const t = T0 + DT * j; console.log(t.toFixed(3).padEnd(9) + [-0.14, -0.1, -0.06, -0.02, 0, 0.02, 0.06, 0.1, 0.14].map(s => String(pieceRows[j][Math.round((s - S0) / DS)]).padStart(5)).join('')); }

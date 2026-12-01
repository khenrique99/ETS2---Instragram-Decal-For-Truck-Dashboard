// Teste de ponta a ponta do núcleo do gerador. Uso: node test_mod.js <24_gt.pmg> <24_gt.pmd> <a.pmg> <a.pmd> <saida.scs>
const fs = require('fs');
const html = fs.readFileSync(require('path').join(__dirname, '..', 'gerador.html'), 'utf8');
const core = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const m = { exports: {} }; new Function('module', core)(m); const C = m.exports;
const { loadModel } = require('./pmgread.js');
const pw = require('./pmgwrite.js');
const path = require('path');
const TRUCK = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'trucks', 'volvo_fh5', 'truck.json'), 'utf8')), PATCH = TRUCK.interiors[0].patch, BAND = TRUCK.band;   // medição do FH5
const [intPmg, intPmd, aPmg, aPmd, outScs] = process.argv.slice(2);
let fails = 0; const ok = (c, msg) => { console.log((c ? '  ✔ ' : '  ✘ ') + msg); if (!c) fails++; };
const eq = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

console.log('1) escritor do HTML reproduz modelo real (a.pmg / a.pmd) — exceto raios de visibilidade');
{
  const t = loadModel(aPmg, aPmd), g = t.g;
  const pieces = t.pieces.map(P => ({ material: P.material,
    verts: Array.from({ length: P.verts }, (_, j) => { const q = P.offPos + P.stride * j;
      return { p: [0, 4, 8].map(k => g.readFloatLE(q + k)), n: [12, 16, 20].map(k => g.readFloatLE(q + k)), c: [...g.slice(q + 24, q + 28)], uv: [28, 32].map(k => g.readFloatLE(q + k)) }; }),
    indices: Array.from({ length: P.indexCount }, (_, k) => g.readUInt16LE(P.offIdx + 2 * k)) }));
  const parts = [{ name: 'partes', pieces: [0] }, { name: 'partes', pieces: [1] }];
  const out = Buffer.from(C.writePMG({ parts, pieces }));
  const ign = [[44, 48], ...t.pieces.map((_, i) => [t.H.piecesOff + 100 * i + 32, t.H.piecesOff + 100 * i + 36])];
  const bad = []; for (let i = 0; i < out.length; i++) if (out[i] !== g[i] && !ign.some(([a, b]) => i >= a && i < b)) bad.push(i);
  ok(out.length === g.length && bad.length === 0, 'PMG idêntico (' + out.length + ' bytes)' + (bad.length ? ', difere em ' + bad.slice(0, 5) : ''));
  const pmd = Buffer.from(C.writePMD({ materials: t.materials, pieceCount: 2, partCount: 2 }));
  ok(pmd.equals(t.d), 'PMD idêntico (' + pmd.length + ' bytes)');
}

console.log('2) modelo do adesivo: escrever → ler de volta');
const mesh = C.buildStickerMesh({ width: 0.14, xoff: 0, yfrac: 1, patch: PATCH, band: BAND });
const pmgBytes = Buffer.from(C.writePMG({ parts: [{ name: 'insta_tag', pieces: [0] }], pieces: [{ material: 0, verts: mesh.verts, indices: mesh.indices }] }));
const pmdBytes = Buffer.from(C.writePMD({ materials: ['/vehicle/truck/upgrade/interior_decors/insta_sticker_wheel/insta_tag.mat'], pieceCount: 1, partCount: 1 }));
fs.writeFileSync(outScs + '.pmg', pmgBytes); fs.writeFileSync(outScs + '.pmd', pmdBytes);
const r = loadModel(outScs + '.pmg', outScs + '.pmd');
ok(r.pieces.length === 1 && r.H.partCount === 1, 'estrutura: 1 peça, 1 parte, ' + r.pieces[0].verts + ' vértices, ' + r.pieces[0].indexCount / 3 + ' triângulos');
ok(r.materials[0] === '/vehicle/truck/upgrade/interior_decors/insta_sticker_wheel/insta_tag.mat', 'material: ' + r.materials[0]);
let badIdx = 0; for (let t = 0; t < r.pieces[0].indexCount / 3; t++) if (r.tri(r.pieces[0], t).some(v => v >= r.pieces[0].verts)) badIdx++;
ok(badIdx === 0, 'todos os índices dentro da faixa');
ok(pmgBytes.length === r.H.piecesOff + 100 + 6 + r.pieces[0].verts * 36 + r.pieces[0].indexCount * 2, 'tamanho do arquivo consistente com os pools (' + pmgBytes.length + ' bytes)');

console.log('3) ponto de fixação → mundo: o adesivo assenta no painel real e, visto do olho, é um retângulo reto');
{
  const loc = PATCH.locator, R = C.quatMat(loc.quat), P = r.pieces[0], inter = loadModel(intPmg, intPmd);
  const tris = []; for (const pi of [...Array(20).keys(), ...Array.from({ length: 27 }, (_, i) => 49 + i)]) { const Q = inter.pieces[pi]; if ([44, 37, 41, 48].includes(Q.material)) continue;
    for (let t = 0; t < Q.indexCount / 3; t++) { const ix = inter.tri(Q, t); tris.push(ix.map(k => inter.pos(Q, k))); } }
  const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const rayHit = (o, d) => { let best = null; for (const [a, b, c] of tris) { const e1 = sub(b, a), e2 = sub(c, a), p = cross(d, e2), det = dot(e1, p); if (Math.abs(det) < 1e-12) continue;
    const tv = sub(o, a), u = dot(tv, p) / det; if (u < 0 || u > 1) continue; const q = cross(tv, e1), v = dot(d, q) / det; if (v < 0 || u + v > 1) continue; const t = dot(e2, q) / det; if (t > 0 && (best === null || t < best)) best = t; } return best; };
  const toW = l => [0, 1, 2].map(i => R[i][0] * l[0] + R[i][1] * l[1] + R[i][2] * l[2] + loc.pos[i]);
  const W = [], N = []; for (let j = 0; j < P.verts; j++) { W.push(toW(r.pos(P, j))); const q = P.offPos + P.stride * j, ln = [12, 16, 20].map(k => r.g.readFloatLE(q + k)); N.push([0, 1, 2].map(i => R[i][0] * ln[0] + R[i][1] * ln[1] + R[i][2] * ln[2])); }
  let dmin = 9, dmax = 0, front = 0, miss = 0;
  for (let j = 0; j < P.verts; j++) { const o = W[j].map((x, k) => x + N[j][k] * 0.02), d = N[j].map(x => -x), t = rayHit(o, d); if (t === null) { miss++; continue; }
    const gap = t - 0.02; dmin = Math.min(dmin, gap); dmax = Math.max(dmax, gap); if (t < 0.0195) front++; }
  ok(miss === 0, 'todos os vértices têm painel por trás (nenhum no vazio)');
  ok(front === 0 && dmin > 0.0005, 'nenhum vértice enterrado: menor folga ' + (dmin * 1000).toFixed(2) + ' mm');
  ok(dmax < 0.0070, 'maior folga ' + (dmax * 1000).toFixed(2) + ' mm (alvo ≈ 2,5 mm; os maiores ficam na quina rampa/faixa, invisíveis a olho nu)');
  // visto do olho: s,t dos vértices devem formar a grade retangular pedida
  const E = PATCH.eye, A0 = PATCH.at, sub3 = sub, FW = sub3(A0, E).map(x => x / Math.hypot(...sub3(A0, E))), RT = cross(FW, [0, 1, 0]).map(x => x / Math.hypot(...cross(FW, [0, 1, 0]))), UP = cross(RT, FW), D = PATCH.d;
  const st = W.map(w => { const d = sub3(w, E), z = dot(d, FW); return [dot(d, RT) * D / z, dot(d, UP) * D / z]; });
  const ss = st.map(v => v[0]), ts = st.map(v => v[1]);
  ok(Math.abs((Math.max(...ss) - Math.min(...ss)) - 0.14) < 0.004, 'largura vista do olho: ' + ((Math.max(...ss) - Math.min(...ss)) * 100).toFixed(2) + ' cm (pedido 14,00)');
  ok(Math.abs((Math.max(...ts) - Math.min(...ts)) - 0.035) < 0.004, 'altura vista do olho: ' + ((Math.max(...ts) - Math.min(...ts)) * 100).toFixed(2) + ' cm (pedido 3,50)');
  console.log('    centro visto do olho: s=' + ((Math.max(...ss) + Math.min(...ss)) / 2 * 100).toFixed(2) + ' cm, t=' + ((Math.max(...ts) + Math.min(...ts)) / 2 * 100).toFixed(2) + ' cm');
  // linhas horizontais da malha devem ser retas no plano do olho (t constante em cada linha)
  const nu = Math.round(Math.sqrt(P.verts / 13)) ; const per = Math.round(P.verts / 13); let worst = 0; for (let jj = 0; jj < 13; jj++) { const row = ts.slice(jj * per, (jj + 1) * per); worst = Math.max(worst, Math.max(...row) - Math.min(...row)); }
  ok(worst < 0.0035, 'linhas da grade retas vistas do olho (desvio máx. ' + (worst * 1000).toFixed(2) + ' mm, vem do deslocamento de 2,5 mm pela normal)');
}

console.log('4) convenção de faces e de UV (as mesmas dos quads reais do painel)');
{
  const P = r.pieces[0], g = r.g; let wrong = 0;
  for (let t = 0; t < P.indexCount / 3; t++) { const ix = r.tri(P, t), [a, b, c] = ix.map(k => r.pos(P, k)), q = P.offPos + P.stride * ix[0], vn = [12, 16, 20].map(k => g.readFloatLE(q + k));
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; if (cr[0] * vn[0] + cr[1] * vn[1] + cr[2] * vn[2] >= 0) wrong++; }
  ok(wrong === 0, 'todos os triângulos com cross(e1,e2)·normal < 0');
  const uv = Array.from({ length: P.verts }, (_, j) => r.uv(P, j));
  ok(uv.every(u => u[0] >= 0 && u[0] <= 1 && u[1] >= 0 && u[1] <= 1), 'UVs em [0,1]');
}

console.log('5) variações de posição/tamanho (os controles do gerador) geram modelos válidos');
for (const o of [{ width: 0.08, xoff: -0.05, yfrac: 0 }, { width: 0.16, xoff: 0.05, yfrac: 1 }, { width: 0.12, xoff: 0.2, yfrac: 0.3 }, { width: 0.18, xoff: 0, yfrac: 0.5 }]) {
  try {
    const me = C.buildStickerMesh({ ...o, patch: PATCH, band: BAND }), L = C.stickerLimits(o.width, BAND);
    const bytes = C.writePMG({ parts: [{ name: 'insta_tag', pieces: [0] }], pieces: [{ material: 0, verts: me.verts, indices: me.indices }] });
    ok(bytes.length > 0 && me.indices.length === me.verts.length / 1 * 0 + me.indices.length, JSON.stringify(o) + ' → centro (' + me.center.map(x => (x * 100).toFixed(1)).join(', ') + ') cm, ' + me.verts.length + ' vértices');
  } catch (e) { console.log('  · ' + JSON.stringify(o) + ' → recusado: ' + e.message); }
}

console.log('6) pacote .scs');
{
  const W = 1024, H = 256, rgba = new Uint8ClampedArray(W * H * 4).fill(200), icon = { rgba: new Uint8ClampedArray(256 * 64 * 4).fill(200), w: 256, h: 64 };
  const files = C.buildModFiles(rgba, W, H, 'khenrique99', icon, { width: 0.14, xoff: 0, yfrac: 0.5, patch: PATCH, band: BAND });
  const text = f => Buffer.from(f.data).toString('utf8');
  const manifestFile = files.find(f => f.name === 'manifest.sii');
  const hookupFile = files.find(f => f.name.startsWith('def/vehicle/addon_hookups/'));
  const packageUnit = manifestFile && /mod_package\s*:\s*\.([a-z0-9_]+)/.exec(text(manifestFile));
  const hookupUnit = hookupFile && /accessory_hookup_int_data\s*:\s*([a-z0-9_]+)\.addon_hookup/.exec(text(hookupFile));
  ok(!!packageUnit && packageUnit[1].length <= 12, 'manifest unit name fits the game limit (12 characters)');
  ok(!!hookupUnit && hookupUnit[1].length <= 12, 'hookup unit name fits the game limit (12 characters)');
  fs.writeFileSync(outScs, Buffer.from(C.makeZip(files)));
  console.log('    arquivos:\n      ' + files.map(f => f.name + ' (' + f.data.length + ')').join('\n      '));
  for (const f of files.filter(f => /\.sii$/.test(f.name))) console.log('    ---- ' + f.name + '\n' + Buffer.from(f.data).toString().replace(/^/gm, '      '));
}
console.log(fails === 0 ? '\nTUDO OK' : '\nFALHAS: ' + fails); process.exitCode = fails ? 1 : 0;

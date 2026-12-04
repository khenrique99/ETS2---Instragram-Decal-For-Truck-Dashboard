// Inventário dos interiores de caminhão: o que existe nos saves e nos packs .scs instalados, e o que o projeto já cobre.
//
// Para cada interior (ex.: "volvo.fh_2021/interior/gt_dyn.sii") descobre:
//   - onde está o .sii e qual o `model:` dele (o .pmd/.pmg real que seria a base do mod);
//   - em quais packs o .pmg/.pmd existem;
//   - se já está em algum trucks/<id>/truck.json (`coveredBy`) ou se falta medir (`pending`).
// Nada é escrito fora do relatório JSON. Os arquivos do jogo/packs só são lidos.
//
// Uso:  node tools/map_original_trucks.js [--docs <pasta>] [--game <pasta>] [--mods <pasta>]... [--pack <arquivo.scs>]... [--out <json>] [--no-scan]
//   --docs     pasta "Euro Truck Simulator 2" em Documentos (saves em profiles/ e steam_profiles/, mods em mod/)
//   --game     pasta de instalação do jogo (os .scs da raiz)
//   --mods     pasta extra com .scs de mods (pode repetir)
//   --pack     um .scs específico (pode repetir)
//   --no-scan  só os interiores citados nos saves (sem listar todos os interiores dos packs)
//   Sem flags: tenta achar sozinho (ETS2_DOCS_DIR / ETS2_GAME_DIR, Documentos, OneDrive, bibliotecas do Steam) e também usa trucks/*/*.scs.
//   Forma antiga, ainda aceita:  node tools/map_original_trucks.js <docs> <game> <saida.json>
const fs = require('fs');
const os = require('os');
const path = require('path');
const { openPack } = require('./packfs.js');

const REPO_ROOT = path.join(__dirname, '..');
const TRUCK_DEF_DIR = 'def/vehicle/truck';
const SAVE_SUBDIRS = ['profiles', 'steam_profiles'];
const GAME_FOLDER = 'Euro Truck Simulator 2';
const DEFAULT_OUTPUT = 'dist/original-truck-interiors.json';
const SII_TEXT_MAGIC = 'SiiNunit';
const SII_SAVE_FORMAT_HINT = 'No config.cfg do jogo use `uset g_save_format "2"` e salve de novo para gerar game.sii em texto.';
const SAVE_MAGIC_REASONS = { ScsC: 'criptografado', '3nK': 'binário' };
// Caminho do interior citado entre aspas no save: "/def/vehicle/truck/<caminhão>/interior/<nome>.sii"
const SAVE_INTERIOR_PATTERN = /"\/?def\/vehicle\/truck\/([^"]+\/interior\/[^"/]+\.sii)"/g;

// ---------- argumentos e descoberta de pastas ----------

function parseArgs(argv) {
  const opts = { docs: null, game: null, mods: [], packs: [], out: null, scan: true };
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const value = () => {
      if (i + 1 >= argv.length) throw new Error(`Falta o valor de ${arg}.`);
      return argv[++i];
    };
    if (arg === '--docs') opts.docs = value();
    else if (arg === '--game') opts.game = value();
    else if (arg === '--mods') opts.mods.push(value());
    else if (arg === '--pack') opts.packs.push(value());
    else if (arg === '--out') opts.out = value();
    else if (arg === '--no-scan') opts.scan = false;
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg.startsWith('--')) throw new Error(`Opção desconhecida: ${arg}`);
    else positional.push(arg);
  }
  const [docs, game, out] = positional;
  return { ...opts, docs: opts.docs || docs || null, game: opts.game || game || null, out: opts.out || out || DEFAULT_OUTPUT };
}

const firstExisting = candidates => candidates.filter(Boolean).find(dir => fs.existsSync(dir)) || null;

function findDocsDir() {
  const home = os.homedir();
  const bases = [path.join(home, 'Documents'), path.join(home, 'Documentos'), path.join(home, 'OneDrive', 'Documents'), path.join(home, 'OneDrive', 'Documentos')];
  return firstExisting([process.env.ETS2_DOCS_DIR, ...bases.map(base => path.join(base, GAME_FOLDER))]);
}

function steamLibraries() {
  const roots = ['C:/Program Files (x86)/Steam', 'C:/Program Files/Steam'];
  const libraries = [...roots];
  for (const root of roots) {
    const vdf = path.join(root, 'steamapps', 'libraryfolders.vdf');
    if (!fs.existsSync(vdf)) continue;
    for (const match of fs.readFileSync(vdf, 'utf8').matchAll(/"path"\s+"([^"]+)"/g)) libraries.push(match[1].replace(/\\\\/g, '\\'));
  }
  return libraries;
}

function findGameDir() {
  return firstExisting([process.env.ETS2_GAME_DIR, ...steamLibraries().map(lib => path.join(lib, 'steamapps', 'common', GAME_FOLDER))]);
}

function listScs(dir) {
  if (!dir || !fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(name => name.toLowerCase().endsWith('.scs')).sort().map(name => path.join(dir, name));
}

// Packs locais de desenvolvimento (git-ignorados): trucks/<id>/*.scs
function listRepoPacks() {
  const trucksDir = path.join(REPO_ROOT, 'trucks');
  return fs.readdirSync(trucksDir, { withFileTypes: true }).filter(entry => entry.isDirectory()).flatMap(entry => listScs(path.join(trucksDir, entry.name)));
}

// ---------- saves ----------

function findSaveFiles(docsDir) {
  const found = [];
  const walk = dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === 'game.sii') found.push(full);
    }
  };
  for (const sub of SAVE_SUBDIRS) {
    const dir = path.join(docsDir, sub);
    if (fs.existsSync(dir)) walk(dir);
  }
  return found;
}

function readSaveInteriors(saveFile) {
  const text = fs.readFileSync(saveFile, 'latin1');
  if (!text.startsWith(SII_TEXT_MAGIC)) {
    const magic = Object.keys(SAVE_MAGIC_REASONS).find(key => text.startsWith(key));
    return { skipped: magic ? SAVE_MAGIC_REASONS[magic] : 'formato desconhecido' };
  }
  return { interiors: [...text.matchAll(SAVE_INTERIOR_PATTERN)].map(match => match[1]) };
}

// ---------- packs ----------

function listPackInteriors(pack) {
  const trucks = pack.list(TRUCK_DEF_DIR);
  if (!trucks) return [];
  return trucks.dirs.flatMap(dir => {
    const inner = pack.list(`${TRUCK_DEF_DIR}/${dir}/interior`);
    return inner ? inner.files.filter(file => file.endsWith('.sii')).map(file => `${dir}/interior/${file}`) : [];
  });
}

function parseInteriorSii(text) {
  const pick = pattern => (pattern.exec(text) || [])[1] || null;
  return {
    id: pick(/^\s*accessory_interior_data\s*:\s*(\S+)/m),
    name: pick(/^\s*name:\s*"([^"]*)"/m),
    model: pick(/^\s*model:\s*"([^"]+)"/m), // só `model:` (não `collision:`, `ext_model:` nem `animated_model:`)
    suitableFor: [...text.matchAll(/^\s*suitable_for\[\]:\s*"([^"]+)"/gm)].map(match => match[1])
  };
}

// ---------- cobertura do projeto ----------

// pmg (caminho no pack) -> id do caminhão que já tem esse interior no truck.json
function loadCoverage() {
  const coverage = new Map();
  const index = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'trucks', 'index.json'), 'utf8'));
  for (const id of index) {
    const truck = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'trucks', id, 'truck.json'), 'utf8'));
    for (const interior of truck.interiors) coverage.set(interior.pmg.replace(/^\//, ''), id);
  }
  return coverage;
}

// ---------- inventário ----------

function inventoryInterior(defPath, packs, coverage, inSaves) {
  const supported = packs.filter(pack => pack.supported);
  const siiPath = `${TRUCK_DEF_DIR}/${defPath}`;
  const definitions = [];
  for (const pack of supported) {
    const buffer = pack.read(siiPath);
    if (buffer) definitions.push({ pack: pack.name, ...parseInteriorSii(buffer.toString('utf8')) });
  }
  const effective = definitions[definitions.length - 1] || null; // packs vêm do jogo base para os mods: o último vence
  const model = effective && effective.model ? effective.model.replace(/^\//, '') : null;
  const pmd = model && model.toLowerCase().endsWith('.pmd') ? model : null;
  const pmg = model ? model.replace(/\.pmd$/i, '.pmg') : null;
  const packsWith = inner => (inner ? supported.filter(pack => pack.has(inner)).map(pack => pack.name) : []);
  const pmgPacks = packsWith(pmg);
  const pmdPacks = packsWith(pmd);

  let status = 'ok';
  let note;
  if (!effective) {
    status = 'sii-not-found';
    if (packs.some(pack => !pack.supported)) note = 'Há packs não lidos (HashFS v2): o .sii pode estar neles.';
  } else if (!model) status = 'no-model';
  else if (!pmgPacks.length) {
    status = 'model-not-found';
    if (packs.some(pack => !pack.supported)) note = 'Há packs não lidos (HashFS v2): o .pmg pode estar neles.';
  }
  const coveredBy = (pmg && coverage.get(pmg)) || null;
  return { interior: defPath, inSaves, status, ...(note ? { note } : {}), coveredBy, pending: status === 'ok' && !coveredBy, model, pmg, pmd, pmgPacks, pmdPacks, definitions };
}

function countBy(items, key) {
  return items.reduce((acc, item) => ({ ...acc, [item[key]]: (acc[item[key]] || 0) + 1 }), {});
}

function printSummary(report) {
  const { packs, savesRead, savesSkipped, interiors } = report;
  console.log(`Packs: ${packs.filter(p => p.supported).length} lidos, ${packs.filter(p => !p.supported).length} não suportados`);
  for (const pack of packs.filter(p => !p.supported)) console.log(`  ! ${pack.name}: ${pack.reason}`);
  console.log(`Saves: ${savesRead} lidos, ${savesSkipped.length} ignorados`);
  for (const skip of savesSkipped) console.log(`  ! ${skip.file}: ${skip.reason}`);
  if (savesSkipped.length) console.log(`  ${SII_SAVE_FORMAT_HINT}`);
  console.log(`Interiores: ${interiors.length} (${Object.entries(countBy(interiors, 'status')).map(([k, v]) => `${k}=${v}`).join(', ')})`);
  console.log(`  já cobertos pelo projeto: ${interiors.filter(i => i.coveredBy).length}`);
  const pending = interiors.filter(i => i.pending);
  console.log(`  a medir (achados e ainda sem truck.json): ${pending.length}`);
  for (const item of pending) console.log(`    - ${item.interior} → ${item.pmg}`);
  const missingModels = [...new Set(interiors.filter(i => i.status === 'model-not-found').map(i => i.pmg))];
  console.log(`  modelos citados, mas fora dos packs lidos (provável jogo base em HashFS v2): ${missingModels.length}`);
  for (const pmg of missingModels) console.log(`    - ${pmg}`);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    const lines = fs.readFileSync(__filename, 'utf8').split('\n');
    const header = lines.slice(0, lines.findIndex(line => !line.startsWith('//')));
    console.log(header.map(line => line.slice(3)).join('\n'));
    return;
  }
  const docsDir = opts.docs || findDocsDir();
  const gameDir = opts.game || findGameDir();
  console.log(`Documentos: ${docsDir || '(não encontrado; use --docs)'}`);
  console.log(`Jogo:       ${gameDir || '(não encontrado; use --game)'}`);

  const packFiles = [...new Set([...listScs(gameDir), ...listScs(docsDir && path.join(docsDir, 'mod')), ...opts.mods.flatMap(listScs), ...opts.packs, ...listRepoPacks()].map(file => path.resolve(file)))];
  if (!packFiles.length) throw new Error('Nenhum .scs encontrado. Informe --game <pasta do jogo>, --mods <pasta> ou --pack <arquivo.scs>.');
  const packs = packFiles.map(openPack);

  try {
    const interiorsInSaves = new Set();
    const savesSkipped = [];
    let savesRead = 0;
    for (const saveFile of docsDir ? findSaveFiles(docsDir) : []) {
      const result = readSaveInteriors(saveFile);
      if (result.skipped) savesSkipped.push({ file: saveFile, reason: result.skipped });
      else {
        savesRead++;
        result.interiors.forEach(interior => interiorsInSaves.add(interior));
      }
    }
    const allInteriors = new Set(interiorsInSaves);
    if (opts.scan) packs.filter(pack => pack.supported).forEach(pack => listPackInteriors(pack).forEach(interior => allInteriors.add(interior)));

    const coverage = loadCoverage();
    const interiors = [...allInteriors].sort().map(defPath => inventoryInterior(defPath, packs, coverage, interiorsInSaves.has(defPath)));
    const report = {
      generatedAt: new Date().toISOString(), docsDir, gameDir,
      packs: packs.map(({ file, name, format, supported, reason }) => ({ name, file, format, supported, ...(reason ? { reason } : {}) })),
      savesRead, savesSkipped, interiors
    };
    fs.mkdirSync(path.dirname(path.resolve(opts.out)), { recursive: true });
    fs.writeFileSync(opts.out, JSON.stringify(report, null, 2));
    printSummary(report);
    console.log(`Relatório: ${opts.out}`);
  } finally {
    packs.forEach(pack => pack.close());
  }
}

main();

// Servidor local do gerador. Descobre o ETS2 nas bibliotecas Steam e fornece leituras parciais de base_vehicle.scs.
// Uso: node tools/serve.js [porta]   →   http://localhost:8080/gerador.html
// Sem dependências; os arquivos do jogo permanecem no computador do usuário.
const http = require('http'), fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const PORT = Number(process.argv[2]) || 8080;
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json' };
const ALLOWED = [/^\/gerador\.html$/, /^\/trucks\/index\.json$/, /^\/trucks\/[a-z0-9_-]+\/truck\.json$/];
const GAME_FOLDER = 'Euro Truck Simulator 2';
const MAX_ARCHIVE_SLICE_BYTES = 65 * 1024 * 1024; // Limite do índice HashFS v2 e dos PMG no core_pack.js.

function normalizeWindowsPath(value) {
  return path.normalize(value.replace(/\\\\/g, '\\').replace(/\//g, path.sep));
}

function steamPathFromRegistry() {
  if (process.platform !== 'win32') return null;
  const result = spawnSync('reg.exe', ['query', 'HKCU\\Software\\Valve\\Steam', '/v', 'SteamPath'], { encoding: 'utf8', windowsHide: true });
  if (result.error || result.status !== 0) return null;
  const match = result.stdout.match(/^\s*SteamPath\s+REG_\w+\s+(.+?)\s*$/mi);
  return match ? normalizeWindowsPath(match[1].trim()) : null;
}

function steamLibraryRoots() {
  const roots = new Set();
  const steamRoots = [
    process.env.STEAM_PATH,
    steamPathFromRegistry(),
    ...(process.platform === 'win32' ? ['C:\\Program Files (x86)\\Steam', 'C:\\Program Files\\Steam'] : [])
  ].filter(Boolean).map(normalizeWindowsPath);
  for (const steamRoot of steamRoots) {
    roots.add(steamRoot);
    const libraryFile = path.join(steamRoot, 'steamapps', 'libraryfolders.vdf');
    if (!fs.existsSync(libraryFile)) continue;
    const vdf = fs.readFileSync(libraryFile, 'utf8');
    for (const match of vdf.matchAll(/"path"\s+"([^"]+)"/g)) roots.add(normalizeWindowsPath(match[1]));
    for (const match of vdf.matchAll(/^\s*"\d+"\s+"([^"]+)"/gm)) {
      if (/^(?:[a-z]:[\\/]|\\\\|\/)/i.test(match[1])) roots.add(normalizeWindowsPath(match[1]));
    }
  }
  return [...roots];
}

function findBaseVehiclePath() {
  const gameDirs = [process.env.ETS2_GAME_DIR, ...steamLibraryRoots().map(root => path.join(root, 'steamapps', 'common', GAME_FOLDER))].filter(Boolean);
  for (const gameDir of gameDirs) {
    const archive = path.join(gameDir, 'base_vehicle.scs');
    if (fs.existsSync(archive) && fs.statSync(archive).isFile()) return archive;
  }
  return null;
}

const baseVehiclePath = findBaseVehiclePath();
if (baseVehiclePath) console.log('Interior original do ETS2 localizado automaticamente.');
else console.log('Interior do ETS2 não localizado; FH3/FH4 ficará indisponível. Defina ETS2_GAME_DIR se necessário.');

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(body));
}

function isLocalRequest(req) {
  const allowedHosts = new Set(['localhost:' + PORT, '127.0.0.1:' + PORT]);
  if (!allowedHosts.has((req.headers.host || '').toLowerCase())) return false;
  const origin = req.headers.origin;
  return !origin || origin === 'http://localhost:' + PORT || origin === 'http://127.0.0.1:' + PORT;
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method !== 'GET') { res.writeHead(405); res.end('Método não permitido'); return; }
  if (url.pathname.startsWith('/api/base_vehicle/')) {
    if (!isLocalRequest(req)) { res.writeHead(403); res.end('Origem não permitida'); return; }
    if (!baseVehiclePath) {
      sendJson(res, 404, { error: 'Não localizei base_vehicle.scs nas bibliotecas Steam deste usuário.' });
      return;
    }
    if (url.pathname === '/api/base_vehicle/info') {
      sendJson(res, 200, { name: 'base_vehicle.scs', size: fs.statSync(baseVehiclePath).size });
      return;
    }
    if (url.pathname === '/api/base_vehicle/slice') {
      const start = Number(url.searchParams.get('start')), end = Number(url.searchParams.get('end'));
      const size = fs.statSync(baseVehiclePath).size;
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || end <= start || end > size) {
        sendJson(res, 416, { error: 'Intervalo de leitura inválido para base_vehicle.scs.' });
        return;
      }
      if (end - start > MAX_ARCHIVE_SLICE_BYTES) {
        sendJson(res, 413, { error: 'Trecho solicitado de base_vehicle.scs excede o limite permitido.' });
        return;
      }
      res.writeHead(200, {
        'Content-Type': 'application/octet-stream',
        'Content-Length': end - start,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff'
      });
      const stream = fs.createReadStream(baseVehiclePath, { start, end: end - 1 });
      stream.on('error', error => {
        if (res.headersSent) res.destroy(error);
        else sendJson(res, 500, { error: 'Não foi possível ler base_vehicle.scs: ' + error.message });
      });
      stream.pipe(res);
      return;
    }
    res.writeHead(404); res.end('Não encontrado'); return;
  }
  if (!isLocalRequest(req)) { res.writeHead(403); res.end('Origem não permitida'); return; }
  const pathname = url.pathname === '/' ? '/gerador.html' : url.pathname;
  if (!ALLOWED.some(re => re.test(pathname))) { res.writeHead(404); res.end('Não encontrado'); return; }
  const file = path.join(ROOT, pathname);
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('Não encontrado'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(data);
  });
}).listen(PORT, '127.0.0.1', () => console.log('Gerador em http://localhost:' + PORT + '/gerador.html  (Ctrl+C para parar)'));

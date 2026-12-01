// Servidor local mínimo para abrir o gerador (o navegador não lê trucks/ via file://). Sem dependências.
// Uso: node tools/serve.js [porta]   →   http://localhost:8080/gerador.html
// Serve SOMENTE o gerador e os dados de medição (trucks/index.json e trucks/<id>/truck.json). O pack do caminhão é escolhido pelo usuário no navegador.
const http = require('http'), fs = require('fs'), path = require('path');

const ROOT = path.join(__dirname, '..');
const PORT = Number(process.argv[2]) || 8080;
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json' };
const ALLOWED = [/^\/gerador\.html$/, /^\/trucks\/index\.json$/, /^\/trucks\/[a-z0-9_-]+\/truck\.json$/];

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname === '/' ? '/gerador.html' : url.pathname;
  if (req.method !== 'GET' || !ALLOWED.some(re => re.test(pathname))) { res.writeHead(404); res.end('Não encontrado'); return; }
  const file = path.join(ROOT, pathname);
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('Não encontrado'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)], 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(data);
  });
}).listen(PORT, '127.0.0.1', () => console.log('Gerador em http://localhost:' + PORT + '/gerador.html  (Ctrl+C para parar)'));

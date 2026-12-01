// Servidor local mínimo para abrir o gerador (o navegador não lê trucks/ via file://). Sem dependências.
// Uso: node tools/serve.js [porta]   →   http://localhost:8080/gerador.html
// Serve SOMENTE o gerador e os arquivos de trucks/ que ele precisa (index.json, truck.json, .pmg, .pmd). Os packs .scs e o resto do projeto não saem daqui.
const http = require('http'), fs = require('fs'), path = require('path');

const ROOT = path.join(__dirname, '..');
const PORT = Number(process.argv[2]) || 8080;
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.pmg': 'application/octet-stream', '.pmd': 'application/octet-stream' };
const ALLOWED = [/^\/gerador\.html$/, /^\/trucks\/index\.json$/, /^\/trucks\/[a-z0-9_-]+\/truck\.json$/, /^\/trucks\/[a-z0-9_-]+\/[a-z0-9_-]+\.(pmg|pmd)$/];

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

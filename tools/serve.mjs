// Kleiner lokaler Webserver zum Testen:  node tools/serve.mjs  →  http://localhost:5173
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const types = { '.mjs':'text/javascript; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.pdf': 'application/pdf', '.svg': 'image/svg+xml', '.png': 'image/png' };
const port = +process.env.PORT || 5173;
http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); }
  catch { res.writeHead(400); return res.end(); }
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, path.normalize(p));
  const parts = path.relative(root,f).split(path.sep);
  if (!f.startsWith(root) || parts.some(part => part.startsWith('.') || /^(node_modules|Buchungsverwaltung\.local\.txt)$/i.test(part))) {
    res.writeHead(403); return res.end();
  }
  fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Nicht gefunden'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(port, 'localhost', () => console.log(`Tischplaner läuft auf http://localhost:${port}`));

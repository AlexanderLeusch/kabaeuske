// Kleiner lokaler Webserver zum Testen:  node tools/serve.mjs  →  http://localhost:5173
// Mit --test läuft der Buchungsdienst im Arbeitsspeicher mit (Masterschlüssel: test, Node 22.13+).
// Liegt das Projekt kabaeuske-tischplaner im Ordner daneben, läuft es unter /kabaeuske-tischplaner/ mit.
// So lässt sich der ganze Weg von der Reservierung bis zum Tischplan ohne den echten Dienst prüfen.
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const home = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const planner = '/kabaeuske-tischplaner/';
const types = { '.mjs':'text/javascript; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.pdf': 'application/pdf', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' };
const port = +process.env.PORT || 5173;
const backend = process.argv.includes('--test') ? await testBackend() : null;
async function testBackend() {
  const { DatabaseSync } = await import('node:sqlite');
  const { default: worker } = await import('../backend/worker.mjs');
  const db = new DatabaseSync(':memory:');
  for (const file of ['schema.sql', '0001_terms.sql', '0002_outbox.sql', '0003_schutz.sql']) db.exec(fs.readFileSync(path.join(home, 'backend', file), 'utf8'));
  const prepare = sql => {
    const stmt = db.prepare(sql);
    let params = [];
    return { bind(...values) { params = values; return this; }, run: () => ({ meta: stmt.run(...params) }), all: () => ({ results: stmt.all(...params) }), first: () => stmt.get(...params) };
  };
  const settings = { BOOKING_ADMIN: 'test', BOOKING_PEPPER: crypto.randomUUID() };
  // --captcha: Bot-Prüfung mit den öffentlichen Testschlüsseln von Cloudflare, die immer bestehen.
  if (process.argv.includes('--captcha')) Object.assign(settings, {
    TURNSTILE_SITE: '1x00000000000000000000AA', TURNSTILE_SECRET: '1x0000000000000000000000000000000AA', TURNSTILE_HOST: 'localhost',
    // Cloudflare meldet zu Testschlüsseln weder den echten Host noch die Aktion.
    fetch: async (...args) => Response.json({ ...await (await fetch(...args)).json(), hostname: 'localhost', action: 'buchung' })
  });
  return async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const headers = { 'Content-Type': req.headers['content-type'] || '', 'X-Booking-Key': req.headers['x-booking-key'] || '' };
    const reply = await worker.fetch(new Request('http://localhost' + req.url, { method: req.method, headers, body: chunks.length ? Buffer.concat(chunks) : undefined }), { ...settings, DB: { prepare } });
    res.writeHead(reply.status, Object.fromEntries(reply.headers));
    res.end(Buffer.from(await reply.arrayBuffer()));
  };
}
http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); }
  catch { res.writeHead(400); return res.end(); }
  if (backend && ['/tickets', '/admin'].includes(p)) return backend(req, res).catch(err => { console.error(err); res.writeHead(500); res.end(); });
  const root = p.startsWith(planner) ? path.join(home, '..', planner) : home;
  if (root !== home) p = p.slice(planner.length - 1);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, path.normalize(p));
  const parts = path.relative(root,f).split(path.sep);
  if (!f.startsWith(root) || parts.some(part => part.startsWith('.') || /^(node_modules|Buchungsverwaltung\.local\.txt)$/i.test(part))) {
    res.writeHead(403); return res.end();
  }
  fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Nicht gefunden'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    // Im Testbetrieb fragt die Seite den lokalen Dienst.
    if (backend && p === '/js/season.js') data = data.toString().replace(/https:\/\/[^']+/, '');
    res.end(data);
  });
}).listen(port, 'localhost', () => console.log(`Reservierung läuft auf http://localhost:${port}`));

// node tools/test-schutz.mjs. Grenzen, Notbremse, Stornocodes und Bot-Prüfung gegen Postgres im Arbeitsspeicher, ohne Netzwerk.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import worker from '../backend/worker.mjs';
import { postgresDB } from '../backend/postgres.mjs';
import { lineOf, limits } from '../backend/schutz.mjs';
import { newCode } from '../js/receipt.mjs';
Date.now = () => Date.parse('2026-09-01T12:00:00Z');
const quiet = console.warn; console.warn = console.error = () => {};
const pg = new PGlite();
await pg.exec(readFileSync(new URL('../backend/supabase.sql', import.meta.url), 'utf8'));
await pg.exec('SET search_path = kabaeuske');
const env = { BOOKING_PEPPER: crypto.randomUUID(), BOOKING_ADMIN: crypto.randomUUID(), DB: postgresDB(work => pg.transaction(tx => work(async (text, values) => {
  const r = await tx.query(text, values);
  return { rows: r.rows, count: r.affectedRows };
}))) };
let n = 0;
const send = (data, { ip = '10.0.' + (++n >> 8) + '.' + (n & 255), show = '2026-10-10', settings = env, headers = {} } = {}) => worker.fetch(new Request('https://x.test/tickets?show=' + show, {
  method: 'POST', headers: { 'Content-Type': 'application/json', ...(ip && { 'cf-connecting-ip': ip }), ...headers }, body: JSON.stringify(data) }), settings);
const guest = (size = 1, more) => ({ id: newCode(), email: 'gast' + ++n + '@example.invalid', terms: 'reservation-only-test', seat: null, seats: Array(size).fill(null), note: '', ...more });
const total = async (table = 'bookings') => Number((await pg.query('SELECT count(*) n FROM ' + table)).rows[0].n);
const reset = () => pg.exec('DELETE FROM bookings; DELETE FROM guard_log');

// Anschluss: IPv6 zählt je /64-Block, eine vom Absender gesetzte Weiterleitung zählt nicht
const line = h => lineOf(new Request('https://x.test', { headers: h }));
assert.equal(line({ 'cf-connecting-ip': '1.2.3.4', 'x-forwarded-for': '9.9.9.9' }), '1.2.3.4');
assert.equal(line({ 'x-forwarded-for': '9.9.9.9, 1.1.1.1' }), '9.9.9.9');
assert.equal(line({ 'cf-connecting-ip': '::ffff:1.2.3.4' }), '1.2.3.4');
assert.equal(line({ 'cf-connecting-ip': '2A02:0908:1:2:3:4:5:6' }), line({ 'cf-connecting-ip': '2a02:908:1:2::9' }));
assert.notEqual(line({ 'cf-connecting-ip': '2a02:908:1:3::9' }), line({ 'cf-connecting-ip': '2a02:908:1:2::9' }));
assert.equal(line({ 'cf-connecting-ip': '2a02:908::1' }), '2a02:908:0:0');
assert.equal(line({}), '');

// Höchstens 20 Personen je Adresse und Vorstellung, auch mit Zusätzen und gleichzeitig
const mail = 'anna@example.invalid';
const same = await Promise.all(Array.from({ length: 4 }, () => send(guest(10, { email: mail }))));
assert.deepEqual(same.map(r => r.status).sort(), [201, 201, 429, 429]);
assert.equal(await total(), limits.address);
assert.equal((await send(guest(1, { email: 'Anna+zwei@example.invalid' }))).status, 429);
assert.equal((await send(guest(10, { email: mail }), { show: '2026-10-11' })).status, 201);
// Nach einer Stornierung darf dieselbe Adresse neu buchen
await reset();
const first = guest(10, { email: mail });
assert.equal((await send(first)).status, 201);
assert.equal((await send(guest(10, { email: mail }))).status, 201);
await pg.exec('UPDATE guard_log SET created=created-61');
assert.equal((await send({ id: first.id, cancel: true })).status, 200);
assert.equal(await total(), 10);
assert.equal((await send(guest(10, { email: mail }))).status, 201);

// Höchstens 60 Personen je Anschluss und Stunde, über alle Vorstellungen
await reset();
const ip = '203.0.113.7';
for (const show of ['2026-10-02', '2026-10-03', '2026-10-04', '2026-10-08', '2026-10-09', '2026-10-10']) assert.equal((await send(guest(10), { ip, show })).status, 201);
assert.equal((await send(guest(1), { ip })).status, 429);
assert.equal((await send(guest(1))).status, 201);
await pg.exec('UPDATE guard_log SET created=created-3601');
assert.equal((await send(guest(1), { ip })).status, 201);
// Der Anschluss ist nach einer Stunde vergessen, Klartext steht nirgends
assert.equal((await pg.query("SELECT count(*)::int n FROM guard_log WHERE line<>''")).rows[0].n, 1);
const stored = JSON.stringify((await pg.query('SELECT * FROM guard_log')).rows);
assert.doesNotMatch(stored, /203\.0|example|@/);
// Ohne erkennbaren Anschluss gilt diese Grenze nicht
for (let i = 0; i < 7; i++) assert.equal((await send(guest(10), { ip: '', show: '2026-10-1' + (5 + i % 4) })).status, 201);

// Notbremse: 500 Personen in zehn Minuten
await reset();
await pg.exec("INSERT INTO guard_log(booking,show_id,person,line,size) VALUES ('andrang','','','',495)");
assert.equal((await send(guest(6))).status, 503);
const last = guest(5);
assert.equal((await send(last)).status, 201);
assert.equal((await send(guest(1))).status, 503);
assert.equal((await send(last)).status, 201); // Wiederholung geht immer
await pg.exec('UPDATE guard_log SET created=created-601');
assert.equal((await send(guest(1))).status, 201);

// Eine abgelehnte Buchung verbraucht nichts
await reset();
const seat = s => guest(1, { seat: s, seats: [s] });
assert.equal((await send(seat('4-1'))).status, 201);
assert.equal((await send(seat('4-1'))).status, 409);
assert.equal(await total('guard_log'), 1);
// Dieselbe Buchung mit anderen Daten ändert ihren Eintrag nicht
const own = guest(1);
assert.equal((await send(own)).status, 201);
assert.equal((await send({ ...own, note: 'anders' })).status, 409);
assert.equal(await total('guard_log'), 2);

// Stornocodes: Prüfwert hängt am Geheimnis, nach 20 falschen ist eine Stunde Schluss
const row = (await pg.query("SELECT id FROM bookings ORDER BY created DESC LIMIT 1")).rows[0].id;
assert.match(row, /^code-[0-9a-f]{64}$/);
const plain = async code => 'hash-' + Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code))).toString('hex');
assert.ok(!(await pg.query('SELECT id FROM bookings')).rows.some(r => r.id.endsWith('x')) && (await pg.query('SELECT 1 FROM bookings WHERE id=$1', [await plain(own.id)])).rows.length === 0);
for (let i = 0; i < limits.misses; i++) assert.equal((await send({ id: newCode(), cancel: true }, { ip })).status, 200);
assert.equal((await send({ id: own.id, cancel: true }, { ip })).status, 429);
assert.equal((await send({ id: own.id, cancel: true })).status, 200);
// Buchungen aus der Zeit vor dem Geheimnis bleiben stornierbar
const old = newCode();
await pg.query("INSERT INTO bookings(id,name,show_id) VALUES ($1,'Alt','2026-10-10'),($2,'Alt','2026-10-10')", [await plain(old), await plain(old) + ':2']);
await send({ id: old, cancel: true });
assert.equal((await pg.query("SELECT 1 FROM bookings WHERE name='Alt'")).rows.length, 0);
// Ohne Geheimnis nimmt der Dienst nichts an, zu große Anfragen auch nicht
assert.equal((await send(guest(1), { settings: { ...env, BOOKING_PEPPER: '' } })).status, 503);
assert.equal((await send(guest(1, { note: 'x'.repeat(9000) }))).status, 413);

// Bot-Prüfung
await reset();
let answer = { success: true, hostname: 'alexanderleusch.github.io', action: 'buchung' }, asked = 0;
const guarded = { ...env, TURNSTILE_SITE: 'site', TURNSTILE_SECRET: 'geheim', fetch: async (url, init) => {
  asked++;
  assert.equal(url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
  assert.deepEqual(JSON.parse(init.body), { secret: 'geheim', response: 'token' });
  if (answer instanceof Error) throw answer;
  return Response.json(answer, { status: answer.success ? 200 : 400 });
} };
const human = data => send(data, { settings: guarded });
const state = async e => (await (await worker.fetch(new Request('https://x.test/tickets?show=2026-10-10'), e)).json()).captcha;
assert.equal(await state(guarded), 'site');
assert.equal(await state({ ...guarded, TURNSTILE_SECRET: '' }), null); // halb eingerichtet heißt aus
for (const captcha of [undefined, '', 5, 'x'.repeat(2049)]) assert.equal((await human(guest(1, { captcha }))).status, 403);
assert.equal(asked, 0);
const checked = guest(1, { captcha: 'token' });
assert.equal((await human(checked)).status, 201);
answer = { success: false, 'error-codes': ['timeout-or-duplicate'] };
assert.equal((await human(checked)).status, 201); // Wiederholung mit verbrauchtem Zeichen
assert.equal(asked, 1);
assert.equal((await human(guest(1, { captcha: 'token' }))).status, 403);
for (const bad of [{ hostname: 'boese.example' }, { action: 'anders' }]) {
  answer = { success: true, hostname: 'alexanderleusch.github.io', action: 'buchung', ...bad };
  assert.equal((await human(guest(1, { captcha: 'token' }))).status, 403);
}
for (answer of [new Error('Netz'), { success: false, 'error-codes': ['invalid-input-secret'] }]) assert.equal((await human(guest(1, { captcha: 'token' }))).status, 502);
assert.equal(await total(), 1);
// Stornieren geht ohne Bot-Prüfung
assert.equal((await human({ id: checked.id, cancel: true })).status, 200);
assert.equal(await total(), 0);
console.warn = quiet;
console.log('Grenzen, Notbremse, Stornocodes und Bot-Prüfung geprüft.');
await pg.close();

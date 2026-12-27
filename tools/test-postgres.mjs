// node tools/test-postgres.mjs. Prüft den Buchungsdienst gegen Postgres (PGlite, im Arbeitsspeicher).
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import worker from '../backend/worker.mjs';
import { postgresDB } from '../backend/postgres.mjs';
import { deliver, enqueue } from '../backend/outbox.mjs';
import { newCode } from '../js/receipt.mjs';

const realNow = Date.now;
Date.now = () => Date.parse('2026-09-01T12:00:00Z'); // innerhalb der Stornofrist
const pg = new PGlite();
const schema = readFileSync(new URL('../backend/supabase.sql', import.meta.url), 'utf8');
await pg.exec(schema);
await pg.exec(schema); // zweite Ausführung ohne Fehler
const views = readFileSync(new URL('../backend/ansichten.sql', import.meta.url), 'utf8');
await pg.exec(views);
await pg.exec(views);
await pg.exec('SET search_path = kabaeuske');
const env = {
  BOOKING_ADMIN: crypto.randomUUID(), BOOKING_PEPPER: crypto.randomUUID(), MAIL_BRIDGE_TOKEN: crypto.randomUUID(),
  DB: postgresDB(work => pg.transaction(tx => work(async (text, values) => {
    const r = await tx.query(text, values);
    return { rows: r.rows, count: r.affectedRows };
  })))
};
const show = '2026-09-25';
const call = (path, { data, headers = {}, method = data ? 'POST' : 'GET' } = {}) => worker.fetch(new Request('https://x.test' + path + '?show=' + show, {
  method, headers: { 'Content-Type': 'application/json', ...headers }, body: data && JSON.stringify(data) }), env);
let guest = 0;
const book = (seats, extra = {}) => {
  const data = { id: newCode(), email: `gast${++guest}@example.invalid`, terms: 'reservation-only-test', seat: seats[0], seats,
    booker: 'Anna Becker', names: seats.map((_, i) => 'Gast Nummer' + 'abcdefgh'[i]), note: 'Wünsche: vorne', ...extra };
  return call('/tickets', { data }).then(r => ({ data, status: r.status, r }));
};
const state = async () => (await call('/tickets')).json();
const bridge = token => call('/bridge', { method: 'POST', headers: { Authorization: 'Bearer ' + (token || env.MAIL_BRIDGE_TOKEN) } });

assert.deepEqual(await state(), { groups: true, maxGroup: 10, shortCodes: true, mail: false, captcha: null, free: 136, zones: { 'Parkett': 40, 'Empore 1': 40, 'Empore 2': 28, 'Empore 3': 28 }, taken: [] });
assert.equal((await bridge('falsch')).status, 403);
assert.deepEqual(await (await bridge()).json(), {});
assert.deepEqual(await (await bridge()).json(), {}); // zweites Lebenszeichen
assert.equal((await state()).mail, true);

// Gruppe mit Plätzen, Wiederholung, Konflikt ohne Teilbuchung
const first = await book(['4-5', '4-6']);
assert.equal(first.status, 201);
assert.equal((await first.r.json()).mail, 'queued');
const again = await call('/tickets', { data: first.data });
assert.equal(again.status, 201);
assert.equal((await again.json()).mail, 'duplicate');
assert.equal((await book(['4-7', '4-6'])).status, 409);
assert.deepEqual((await state()).taken.sort(), ['4-5', '4-6']);
assert.equal((await book(['5-1'], { email: undefined })).status, 400);

// Verwaltung und Mailauftrag
assert.equal((await call('/admin', { headers: { 'X-Booking-Key': 'falsch' } })).status, 403);
const list = await (await call('/admin', { headers: { 'X-Booking-Key': env.BOOKING_ADMIN } })).json();
assert.deepEqual(list.map(x => [x.booker, x.seat, x.note, x.group]), [['Anna Becker', '4-5', 'Wünsche: vorne', 'Gruppe 1'], ['Anna Becker', '4-6', 'Wünsche: vorne', 'Gruppe 1']]);
const stored = JSON.stringify((await pg.query('SELECT * FROM bridge_jobs')).rows) + JSON.stringify((await pg.query('SELECT * FROM bookings')).rows);
assert.ok(!stored.includes(first.data.id) && !stored.includes(first.data.email));
const job = await (await bridge()).json();
assert.equal(job.to, first.data.email);
assert.ok(job.html.includes(first.data.id));
assert.deepEqual(await (await bridge()).json(), {});

// Ansichten: lesbare Spalten, jeder Termin in genau einer Woche, Zeilen ohne JSON stören nicht
const seasonDays = ['2026-09-25','2026-09-26','2026-09-27','2026-09-28','2026-10-02','2026-10-03','2026-10-04','2026-10-08','2026-10-09','2026-10-10','2026-10-11','2026-10-15','2026-10-16','2026-10-17','2026-10-18'];
assert.deepEqual((await pg.query('SELECT * FROM woche_1_25_bis_28_september')).rows.map(({ 'Gebucht am': at, ...x }) => (assert.ok(at), Object.values(x))),
  [['2026-09-25', 'Anna Becker', 2, 'Gast Nummera', 'Parkett', '4-5', 'Wünsche: vorne'], ['2026-09-25', 'Anna Becker', 2, 'Gast Nummerb', 'Parkett', '4-6', 'Wünsche: vorne']]);
for (const day of seasonDays) await pg.query("INSERT INTO bookings(id,name,show_id,terms) VALUES ($1,'Test',$1,$2)", [day, day < '2026-10-01' ? 'reservation-only-test' : JSON.stringify({ size: 1, note: 'Wünsche: Bereich Empore 2; vorne', booker: 'Ben' })]);
const weeks = (await pg.query("SELECT table_name AS n FROM information_schema.views WHERE table_name LIKE 'woche%' ORDER BY 1")).rows.map(r => r.n);
const inWeeks = await Promise.all(weeks.map(async n => (await pg.query(`SELECT * FROM ${n} WHERE "Gast"='Test'`)).rows));
assert.deepEqual(inWeeks.map(x => x.length), [4, 3, 4, 4]);
assert.deepEqual(inWeeks.flat().map(x => x.Vorstellung), seasonDays);
assert.deepEqual([inWeeks[0][0].Bereich, inWeeks[1][0].Bereich, inWeeks[1][0]['Gebucht von']], [null, 'Empore 2', 'Ben']);
await pg.exec("DELETE FROM bookings WHERE name='Test'");

// Stornierung entfernt Plätze und wartende Mail
const second = await book([null, null, null]);
assert.equal(second.status, 201);
assert.equal((await call('/tickets', { data: { id: second.data.id, cancel: true } })).status, 200);
assert.deepEqual(await (await bridge()).json(), {});
assert.equal((await state()).free, 134);

// Zehn Personen, Wiederholung derselben Buchung und Reihenfolge der Kennungen
const known = (await pg.query('SELECT id FROM bookings')).rows.map(r => r.id);
const ten = await book(Array(10).fill(null));
assert.equal(ten.status, 201);
const tenIds = (await pg.query("SELECT id FROM bookings WHERE id LIKE '%:%' ORDER BY id")).rows.filter(r => !known.includes(r.id)).map(r => r.id.split(':')[1]);
assert.deepEqual(tenIds, ['2', '3', '4', '5', '6', '7', '8', '9', 'a']);
assert.equal((await call('/tickets', { data: { id: ten.data.id, cancel: true } })).status, 200);
await bridge();
assert.equal((await book(Array(11).fill(null))).status, 400);
assert.equal((await state()).free, 134);

// 20 gleichzeitige Achtergruppen auf 134 Plätze, danach ein Stuhl für zwei
const rush = await Promise.all(Array.from({ length: 20 }, () => book(Array(8).fill(null))));
assert.equal(rush.filter(x => x.status === 201).length, 16);
assert.equal(rush.filter(x => x.status === 409).length, 4);
assert.equal((await state()).free, 6);
const race = await Promise.all([book(['9-1']), book(['9-1'])]);
assert.deepEqual(race.map(x => x.status).sort(), [201, 409]);

// Bereiche: gleichzeitige Gruppen dürfen einen Bereich nicht überbuchen
await pg.exec('DELETE FROM bookings');
const areaRush = await Promise.all(Array.from({ length: 6 }, () => book(Array(8).fill(null), { note: 'Wünsche: Bereich Empore 3' })));
assert.equal(areaRush.filter(x => x.status === 201).length, 3);
assert.equal(areaRush.filter(x => x.status === 409).length, 3);
assert.deepEqual((await state()).zones, { 'Parkett': 40, 'Empore 1': 40, 'Empore 2': 28, 'Empore 3': 4 });

// Ablauf nach 24 Stunden
await pg.exec('UPDATE bookings SET created = created - 86401');
assert.equal((await state()).free, 136);
assert.equal((await pg.query('SELECT count(*)::int AS n FROM bridge_jobs')).rows[0].n, 0);

// Direkter Versand: Störung, Zurücklegen, Pause, Anmeldetest und zweiter Versuch
await pg.exec('DELETE FROM bridge_heartbeat; DELETE FROM bridge_history; DELETE FROM bookings');
assert.equal((await state()).mail, false);
let answer = 'denied';
const gone = [];
env.sendDirect = async to => { if (to) gone.push(to); return to ? answer : 'authenticated'; };
assert.equal((await state()).mail, true);
const post = await book(['1-1']);
assert.equal((await post.r.json()).mail, 'queued');
assert.equal(await deliver(env), 'denied');
assert.equal((await pg.query('SELECT count(*)::int AS n FROM bridge_jobs')).rows[0].n, 1);
assert.equal((await state()).mail, false);
assert.equal(await deliver(env), 'paused');
assert.equal((await call('/mailtest', { method: 'POST' })).status, 403);
assert.deepEqual(await (await call('/mailtest', { method: 'POST', headers: { Authorization: 'Bearer ' + env.MAIL_BRIDGE_TOKEN } })).json(), { result: 'authenticated' });
answer = 'accepted';
assert.equal(await deliver(env), 'done');
assert.deepEqual(gone, [post.data.email, post.data.email]);
assert.equal((await state()).mail, true);

// Andrang: 40 Bestätigungen auf einmal, 30 gehen sofort hinaus und 10 später. Keine geht verloren oder doppelt hinaus.
await pg.exec("DELETE FROM bridge_history; DELETE FROM bookings");
gone.length = 0;
const crowd = Array.from({ length: 40 }, (_, i) => 'start' + i + '@example.invalid');
for (const [i, to] of crowd.entries()) {
  await pg.query("INSERT INTO bookings(id,name,show_id) VALUES ($1,'Test','2026-10-10')", ['andrang' + i]);
  assert.equal(await enqueue(env, to, { subject: 'Test', html: 'Test' }, 'andrang' + i), 'queued');
}
const drain = async () => { let s; do s = (await Promise.all([deliver(env), deliver(env)])).find(x => x !== 'busy'); while (s === 'more'); return s; };
assert.equal(await drain(), 'limited');
assert.equal(gone.length, 30);
await pg.exec("UPDATE bridge_history SET created=created-600 WHERE booking LIKE '!sent:%'");
assert.equal(await drain(), 'done');
assert.deepEqual(gone, crowd);

// Öffentliche Rollen kommen nicht an die Daten
await pg.exec('CREATE ROLE anon');
await pg.exec('SET ROLE anon');
for (const n of ['bookings', 'alle_buchungen', ...weeks]) await assert.rejects(pg.query('SELECT * FROM kabaeuske.' + n), /permission denied/);
await pg.exec('RESET ROLE');
Date.now = realNow;
console.log('Buchungsdienst mit Postgres geprüft.');
await pg.close();

// node tools/test-verknuepfung.mjs (Node 22.13+)
// Ganzer Weg: Reservierung → Teamabruf → Excel → Tischplaner → Verteilung. Nur erfundene Namen.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import worker from '../backend/worker.mjs';
const require = createRequire(import.meta.url);
const XLSX = require('../vendor/xlsx.full.min.js');
const P = require('../js/parse.js');
const A = require('../js/allocate.js');
const { toGuests, workbook } = require('../js/gaesteliste.js');

const db = new DatabaseSync(':memory:');
for (const file of ['schema.sql', '0001_terms.sql', '0002_outbox.sql']) db.exec(readFileSync(new URL('../backend/' + file, import.meta.url), 'utf8'));
const env = {
  BOOKING_ADMIN: 'test',
  DB: { prepare(sql) {
    const stmt = db.prepare(sql);
    let params = [];
    return { bind(...v) { params = v; return this; }, run: () => ({ meta: stmt.run(...params) }), all: () => ({ results: stmt.all(...params) }), first: () => stmt.get(...params) };
  } }
};
const url = path => 'https://example.test/' + path + '?show=2026-10-10';
const post = data => worker.fetch(new Request(url('tickets'), {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ id: crypto.randomUUID(), terms: 'reservation-only-test', ...data })
}), env);
const person = name => { const p = name.split(' '); return { vorname: p[0], nachname: p.slice(1).join(' ') }; };
const book = (names, wishes, seats = names.map(() => null), note = '') =>
  post({ seat: seats[0], seats, note, guests: names.map(person), wishes });

// Gültige Reservierungen
for (const [names, wishes, seats, note] of [
  [['Anna Becker', 'Paul Becker', 'Mia Becker'], { mit: ['Gabi Roth'], verein: 'Kegelclub Alle Neune', bereich: 'vorne' }, undefined, 'Geburtstag'],
  [['Gabi Roth', 'Jens Roth'], { nicht: ['Uwe Brandt'] }],
  [['Uwe Brandt'], { rand: true }],
  [['Karin von der Heide', 'Max von der Heide'], { stufenlos: true }],
  [['Lea Sommer', 'Tim Sommer'], { verein: 'Kegelclub Alle Neune' }],
  [['Ole Winter'], { verein: 'kegelclub alle neune', mit: ['Karin von der Heide'] }],
  [['Rosa Klein', 'Emil Klein'], {}, ['12-3', '12-4']]
]) assert.equal((await book(names, wishes, seats, note)).status, 201, names[0]);

// Unzulässige Angaben werden abgelehnt
for (const [names, wishes] of [
  [['=1+1 Formel'], {}], [['Nur '], {}], [['Ute Test'], { bereich: 'balkon' }], [['Ute Test'], { mit: ['a', 'b', 'c', 'd'] }],
  [['Ute Test'], { verein: '=HYPERLINK("x")' }], [['Ute Test'], { stufenlos: true, bereich: 'empore' }]
]) assert.equal((await book(names, wishes)).status, 400, JSON.stringify([names, wishes]));
assert.equal((await post({ seat: null, seats: [null, null], guests: [person('Ute Test')] })).status, 400);

const rows = await (await worker.fetch(new Request(url('admin'), { headers: { 'X-Booking-Key': 'test' } }), env)).json();
assert.equal(rows.length, 13);
assert.doesNotMatch(await (await worker.fetch(new Request(url('tickets')), env)).text(), /Becker|Kegelclub/, 'Namen sind nicht öffentlich');

// Excel schreiben und mit dem Import des Tischplaners wieder einlesen
const file = XLSX.write(workbook(rows, 'Sa., 10.10.2026', P.defaultTables(), XLSX), { type: 'buffer', bookType: 'xlsx' });
const data = P.readWorkbook(XLSX.read(file), XLSX);
assert.deepEqual(data.warnings, []);
assert.equal(data.tablesFromFile, true);
const pick = g => [g.vorname, g.nachname, g.gruppe, g.praef, g.bemerkung];
assert.deepEqual(data.guests.map(pick), toGuests(rows).map(pick));

const at = (name, list = data.guests) => list.findIndex(g => `${g.vorname} ${g.nachname}` === name);
const prefs = P.analyze(data.guests);
assert.deepEqual(prefs.flatMap(p => p.warnings), []);
const names = refs => refs.flatMap(t => t.ids.map(i => `${data.guests[i].vorname} ${data.guests[i].nachname}`));
assert.ok(names(prefs[at('Anna Becker')].together).includes('Gabi Roth'));
assert.ok(names(prefs[at('Gabi Roth')].avoid).includes('Uwe Brandt'));
assert.ok(names(prefs[at('Ole Winter')].together).includes('Karin von der Heide'));
assert.ok(names(prefs[at('Ole Winter')].together).includes('Lea Sommer'), 'gleicher Verein');
assert.deepEqual([data.guests[at('Rosa Klein')].festTisch, data.guests[at('Rosa Klein')].festPlatz], [12, 3]);

const { assign } = await A.allocate(data.guests, prefs, data.tables, { pins: data.pins, seed: 1 });
const table = name => assign[data.guests[at(name)].id];
assert.equal(table('Rosa Klein'), 't12');
assert.equal(table('Emil Klein'), 't12');
assert.equal(table('Anna Becker'), table('Gabi Roth'));
assert.equal(table('Anna Becker'), table('Mia Becker'));
assert.notEqual(table('Gabi Roth'), table('Uwe Brandt'));
assert.equal(table('Ole Winter'), table('Lea Sommer'));
assert.ok(data.tables.find(t => t.id === table('Karin von der Heide')).tags.includes('barrierefrei'));

// Doppelte oder unbekannte feste Plätze blockieren den Import nicht
const broken = workbook(rows, 'Test', P.defaultTables(), XLSX);
const sheet = broken.Sheets['Gäste'];
const klein = data.guests.map((g, i) => [g, i]).filter(([g]) => g.nachname === 'Klein').map(([, i]) => i + 2);
sheet['H' + klein[1]].v = 3;
const again = P.readWorkbook(broken, XLSX);
assert.equal(again.warnings.length, 1);
assert.equal(Object.keys(again.pins).length, 1);
db.close();
console.log('Reservierung, Excel-Export, Import und Verteilung geprüft.');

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
const { toGuests, workbook, packNote, unpackNote, splitName, NOTE_LIMIT } = require('../js/gaesteliste.js');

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
const book = (names, wishes = {}, hint = '', seats = names.map(() => null), booker = names[0]) => {
  const note = packNote(wishes, hint);
  assert.ok(note.length <= NOTE_LIMIT);
  return post({ email: crypto.randomUUID().slice(0, 8) + '@example.invalid', seat: seats[0], seats, note, booker, names });
};

// Wünsche überstehen den Weg durch das Hinweisfeld
assert.deepEqual(unpackNote(packNote({ mit: ['Gabi Roth'], nicht: ['Uwe Brandt'], bereich: 'empore', rand: true, verein: 'Club 9' }, 'Torte | Kerzen')),
  { wishes: ['mit Gabi Roth', 'nicht mit Uwe Brandt', 'Empore', 'Randplatz'], verein: 'Club 9', hint: 'Torte | Kerzen' });
assert.equal(packNote({}, 'Nur ein Hinweis'), 'Nur ein Hinweis');
assert.deepEqual(splitName('Karin von der Heide'), { vorname: 'Karin', nachname: 'von der Heide' });
assert.deepEqual(splitName('Anna Lena Becker'), { vorname: 'Anna Lena', nachname: 'Becker' });

for (const [names, ...rest] of [
  [['Anna Becker', 'Paul Becker', 'Mia Becker'], { mit: ['Gabi Roth'], verein: 'Kegelclub Alle Neune', bereich: 'vorne' }, 'Geburtstag', undefined, 'Petra Becker'],
  [['Gabi Roth', 'Jens Roth'], { nicht: ['Uwe Brandt'] }],
  [['Uwe Brandt'], { rand: true }],
  [['Karin von der Heide', 'Max von der Heide'], { stufenlos: true }],
  [['Lea Sommer', 'Tim Sommer'], { verein: 'Tennis 09' }],
  [['Ole Winter'], { verein: 'tennis 09', mit: ['Karin von der Heide'] }],
  [['Rosa Klein', 'Emil Klein'], {}, '', ['12-3', '12-4']]
]) assert.equal((await book(names, ...rest)).status, 201, names[0]);

const rows = await (await worker.fetch(new Request(url('admin'), { headers: { 'X-Booking-Key': 'test' } }), env)).json();
assert.equal(rows.length, 13);
assert.doesNotMatch(await (await worker.fetch(new Request(url('tickets')), env)).text(), /Becker|Kegelclub/, 'Namen sind nicht öffentlich');

// Gesamtliste: Übersicht und je Vorstellung ein Blatt
{
  const { seasonWorkbook, bookedAt, SEASON_COLUMNS } = require('../js/gaesteliste.js');
  assert.ok(rows.every(r => Math.abs(r.created - Date.now() / 1000) < 60), 'Buchungszeit fehlt');
  assert.deepEqual(bookedAt(Date.parse('2026-12-22T21:39:00Z') / 1000), { day: '22.12.2026', clock: '22:39' });
  assert.deepEqual(bookedAt(undefined), { day: '', clock: '' });
  const shows = [
    { key: '2026-10-10', date: 'Sa., 10.10.2026', time: '20:00 Uhr', name: '', rows },
    { key: '2026-10-11', date: 'So., 11.10.2026', time: '17:00 Uhr', name: '', rows: [] }
  ];
  const wb = XLSX.read(XLSX.write(seasonWorkbook(shows, XLSX, new Date(), 12), { type: 'buffer', bookType: 'xlsx' }));
  assert.deepEqual(wb.SheetNames, ['Übersicht', 'Sa 10.10.', 'So 11.10.']);
  const sheet = name => XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1 });
  const list = sheet('Sa 10.10.');
  assert.deepEqual(list[0], SEASON_COLUMNS);
  assert.equal(list.length, 14);
  const mia = list.find(l => l[4] === 'Mia Becker');
  assert.deepEqual([mia[2], mia[3], mia[7], mia[11]], ['Petra Becker', 3, 'Platz folgt', 12]);
  assert.match(mia[0] + ' ' + mia[1], /^\d\d\.\d\d\.\d{4} \d\d:\d\d$/);
  const rosa = list.find(l => l[4] === 'Rosa Klein');
  assert.deepEqual(rosa.slice(5, 8), [12, 3, 'selbst gewählt']);
  assert.equal(list.filter(l => l[9] === 'Kegelclub Alle Neune').length, 1);
  assert.equal(sheet('So 11.10.').length, 1);
  assert.deepEqual(sheet('Übersicht').at(-1), ['Gesamt', '', '', 7, 13, 2, 11, 259, 156]);
}

// Excel schreiben und mit dem Import des Tischplaners wieder einlesen
const file = XLSX.write(workbook(rows, 'Sa., 10.10.2026', P.defaultTables(), XLSX), { type: 'buffer', bookType: 'xlsx' });
const data = P.readWorkbook(XLSX.read(file), XLSX);
assert.deepEqual(data.warnings, []);
assert.equal(data.tablesFromFile, true);
const pick = g => [g.vorname, g.nachname, g.gruppe, g.praef, g.bemerkung];
assert.deepEqual(data.guests.map(pick), toGuests(rows).map(pick));

const at = (name, list = data.guests) => list.findIndex(g => `${g.vorname} ${g.nachname}` === name);
assert.equal(data.guests[at('Anna Becker')].bemerkung, 'Reserviert von Petra Becker · Geburtstag');
assert.equal(data.guests[at('Paul Becker')].praef + data.guests[at('Paul Becker')].bemerkung, '');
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

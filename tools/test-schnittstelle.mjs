// node tools/test-schnittstelle.mjs (Node 22.13+)
// Vertrag mit dem Tischplaner: Was der Teamabruf liefert, steht als Muster in tools/testdaten/reservierungen.json.
// Dieselbe Datei prüft im Projekt kabaeuske-tischplaner den Weg bis zur Verteilung. Nur erfundene Namen.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import worker from '../backend/worker.mjs';
const require = createRequire(import.meta.url);
const { packNote, unpackNote, splitName, NOTE_LIMIT } = require('../js/gaesteliste.js');

const db = new DatabaseSync(':memory:');
for (const file of ['schema.sql', '0001_terms.sql', '0002_outbox.sql','0003_schutz.sql']) db.exec(readFileSync(new URL('../backend/' + file, import.meta.url), 'utf8'));
const env = {
  BOOKING_ADMIN:'test', BOOKING_PEPPER:crypto.randomUUID(),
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
  [['Rosa Klein', 'Emil Klein'], {}, '', ['12-3', '12-4']],
  [['Nora Feld', 'Jan Feld'], { zone: 'Empore 3', mit: ['Lea Sommer'] }, 'Torte']
]) assert.equal((await book(names, ...rest)).status, 201, names[0]);

const rows = await (await worker.fetch(new Request(url('admin'), { headers: { 'X-Booking-Key': 'test' } }), env)).json();
assert.equal(rows.length, 15);
assert.doesNotMatch(await (await worker.fetch(new Request(url('tickets')), env)).text(), /Becker|Kegelclub/, 'Namen sind nicht öffentlich');

assert.ok(rows.every(r => Math.abs(r.created - Date.now() / 1000) < 60), 'Buchungszeit fehlt');

// Reihenfolge und Nummer der Gruppen hängen vom zufälligen Buchungscode ab. Verglichen wird, wer zusammengehört.
const shape = list => list.map(({ id, created, group, ...row }) => ({
  ...row, felder: [/^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/.test(id), typeof created, typeof group], mit: group ? list.filter(r => r.group === group).map(r => r.name).sort() : []
})).sort((a, b) => a.name.localeCompare(b.name));
const file = new URL('testdaten/reservierungen.json', import.meta.url);
if (process.argv.includes('--schreiben')) writeFileSync(file, JSON.stringify(rows.map((r, i) => ({ ...r, id: '00000000-0000-4000-8000-' + String(i + 1).padStart(12, '0'), created: 1788282300 })), null, 1) + '\n');
assert.deepEqual(shape(rows), shape(JSON.parse(readFileSync(file, 'utf8'))),
  'Der Teamabruf hat sich geändert. Muster mit --schreiben erneuern, in den Tischplaner übernehmen und dort testen.');
db.close();
console.log('Schnittstelle zum Tischplaner geprüft.');

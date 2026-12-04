// Prüft Einlesen, Präferenz-Erkennung und Verteilung mit der Beispiel-Liste.
//   node tools/test.mjs [--verbose]
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
import assert from 'assert/strict';

const require = createRequire(import.meta.url);
const XLSX = require('xlsx');
const P = require('../js/parse.js');
const A = require('../js/allocate.js');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const verbose = process.argv.includes('--verbose');

const wb = XLSX.readFile(path.join(root, 'vorlage', 'Kabaeuske_Gaesteliste_Beispiel.xlsx'));
const data = P.readWorkbook(wb, XLSX);
const prefs = P.analyze(data.guests);
const byName = n => data.guests.findIndex(g => `${g.vorname} ${g.nachname}` === n);
const names = ids => ids.map(i => `${data.guests[i].vorname} ${data.guests[i].nachname}`).sort();

console.log(`${data.guests.length} Gäste, ${data.tables.length} Tische (${data.tables.reduce((s, t) => s + t.cap, 0)} Plätze), Tische aus Datei: ${data.tablesFromFile}`);
assert.equal(data.guests.length, 132);
assert.equal(data.tables.length, 18);
assert.ok(data.tablesFromFile);

// Präferenz-Erkennung
const p = n => prefs[byName(n)];
assert.deepEqual(names(p('Klaus Hoffmann').together[0].ids), ['Jonas Becker', 'Lena Becker', 'Sabine Becker', 'Thomas Becker']);
assert.deepEqual(p('Thomas Becker').zones, ['vorne']);
assert.deepEqual(p('Hildegard Vogt').zones, ['barrierefrei']);
assert.deepEqual(names(p('Hildegard Vogt').together[0].ids), ['Elisabeth Maaßen']);
assert.equal(p('Maria Hermes').table, 12);
assert.deepEqual(names(p('Sandra Lehmann').avoid[0].ids), ['Uwe Brandt']);
assert.deepEqual(names(p('Horst Richter').together.flatMap(t => t.ids)), ['Dieter Zimmermann', 'Gabi Roth', 'Heike Zimmermann']);
assert.ok(p('Anna Schmitz').together[0].fuzzy, 'Hoffmans → Hoffmann (Tippfehler)');
assert.deepEqual(names(p('Ute Hahn').together[0].ids), ['Claudia Bauer']);
assert.equal(p('Stammtisch Zur Erft' && 'Rainer Busch').together[0].ids.length, 11);
assert.deepEqual(names(p('Herbert Koch').avoid[0].ids).length, 7);
assert.deepEqual(names(p('Paula Krings').together.flatMap(t => t.ids)), ['Anna Schmitz', 'Peter Schmitz']);
assert.ok(p('Thomas Lindner').warnings.length && !p('Thomas Lindner').together.length, 'Familie Müller existiert nicht');
assert.deepEqual(p('Karl-Heinz Lange').zones, ['barrierefrei']);
assert.deepEqual(p('Svenja Otto').notes, ['egal']);
assert.deepEqual(p('Joachim Winter').together[0].ids.length, 2);
assert.ok(p('Georg Sommer').zones.includes('empore'));
assert.deepEqual(p('Melanie Franke').zones.sort(), ['hinten', 'rand']);
console.log('✓ Präferenz-Erkennung');

if (verbose) {
  prefs.forEach((r, i) => {
    const g = data.guests[i];
    if (!g.praef) return;
    console.log(`${g.vorname} ${g.nachname}: „${g.praef}“ →`,
      JSON.stringify({ mit: r.together.map(t => t.label + '=' + t.ids.length), nicht: r.avoid.map(t => t.label), zonen: r.zones, tisch: r.table, notizen: r.notes, hinweise: r.warnings }));
  });
}

// Verteilung
const t0 = Date.now();
const res = await A.allocate(data.guests, prefs, data.tables, { seed: 42 });
const ms = Date.now() - t0;
const ev = A.evaluate(data.guests, prefs, data.tables, res.assign);
console.log(`Verteilung in ${ms} ms · Wünsche erfüllt: ${ev.wishPct} % (${ev.wishMet.toFixed(1)}/${ev.wishTotal}) · Bereiche: ${ev.zonePct} % · Konflikte: ${ev.conflicts} · überbelegt: [${ev.overfull}]`);
console.log('Belegung:', data.tables.map((t, i) => `${t.nr}:${ev.occ[i]}/${t.cap}`).join('  '));
res.info.forEach(i => console.log('  ℹ', i));

assert.equal(ev.overfull.length, 0, 'kein Tisch überbelegt');
assert.equal(ev.unplaced, 0);
// Gruppen sitzen zusammen (außer aufgeteilte Großgruppe)
const groups = new Map();
data.guests.forEach(g => { if (!groups.has(g.gruppe)) groups.set(g.gruppe, new Set()); groups.get(g.gruppe).add(res.assign[g.id]); });
for (const [k, s] of groups) if (k !== 'Schützenzug Reuschenberger Jungs') assert.equal(s.size, 1, `Gruppe ${k} getrennt`);
assert.equal(groups.get('Schützenzug Reuschenberger Jungs').size, 2);
const tableOf = n => data.tables.find(t => t.id === res.assign[data.guests[byName(n)].id]);
assert.equal(tableOf('Maria Hermes').nr, 12);
assert.equal(tableOf('Helmut Frank').nr, 1);
assert.ok(tableOf('Hildegard Vogt').tags.includes('barrierefrei'));
assert.ok(tableOf('Wolfgang Schulte').tags.includes('barrierefrei'));
assert.ok(tableOf('Karl-Heinz Lange').tags.includes('barrierefrei'));
assert.notEqual(tableOf('Sandra Lehmann').id, tableOf('Uwe Brandt').id);
assert.equal(ev.conflicts, 0, 'keine Konflikte');
assert.ok(ev.wishPct >= 85, 'mind. 85 % der Wünsche erfüllt');
console.log('✓ Verteilung');

if (verbose) {
  data.tables.forEach(t => {
    const ppl = data.guests.filter(g => res.assign[g.id] === t.id).map(g => `${g.vorname} ${g.nachname}`);
    console.log(`Tisch ${t.nr} (${t.bereich}, ${t.tags}) ${ppl.length}/${t.cap}: ${ppl.join(', ')}`);
  });
  ev.perGuest.forEach((e, i) => { if (e.status !== 'ok' && e.status !== 'neutral') console.log('  ✗', data.guests[i].vorname, data.guests[i].nachname, JSON.stringify(e.items)); });
}

// Pins werden respektiert
const pinned = await A.allocate(data.guests, prefs, data.tables, { seed: 1, pins: { [data.guests[byName('Ute Hahn')].id]: 't18' }, restarts: 1 });
assert.equal(pinned.assign[data.guests[byName('Ute Hahn')].id], 't18');
console.log('✓ Festgesetzte Plätze');
console.log('Alle Tests bestanden.');

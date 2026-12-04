// Erzeugt die Excel-Vorlage und die Beispiel-Gästeliste (fiktive Personen).
//   node tools/make-sample.mjs
import ExcelJS from 'exceljs';
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const { defaultTables } = require('../js/parse.js');
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'vorlage');

const LILA = 'FF96467E', LILA_HELL = 'FFF3EAF1', LILA_MITTEL = 'FFD5BDD3';

// [Buchung, Präferenz (steht bei der ersten Person), Personen "Vorname Nachname", Bemerkung]
const BOOKINGS = [
  ['B-101', 'mit Familie Becker', ['Klaus Hoffmann', 'Renate Hoffmann']],
  ['B-102', 'mit Familie Hoffmann; vorne', ['Thomas Becker', 'Sabine Becker', 'Lena Becker', 'Jonas Becker']],
  ['Kegelclub Alle Neune', 'Empore', ['Willi Schröder', 'Gisela Schröder', 'Heinz Krämer', 'Ursula Krämer', 'Manfred Lenz', 'Doris Lenz', 'Peter Esser']],
  ['Schützenzug Reuschenberger Jungs', 'hinten, gerne auf die Empore', ['Markus Jansen', 'Stefan Kremer', 'Dirk Holzapfel', 'Sven Wirtz', 'Tobias Dahmen', 'Frank Pütz', 'Michael Bongartz', 'Andreas Hilgers', 'Jens Mertens', 'Christian Schmitz', 'Daniel Peters']],
  ['B-105', 'Rollator, barrierefrei; mit Elisabeth Maaßen', ['Hildegard Vogt'], 'feiert 80. Geburtstag'],
  ['B-106', 'mit Hildegard Vogt', ['Elisabeth Maaßen', 'Gerda Küppers']],
  ['B-107', 'vorne, bühnennah', ['Jürgen Neumann', 'Monika Neumann']],
  ['B-108', 'zusammen mit Familie Wolff', ['Petra Wagner', 'Ralf Wagner', 'Mia Wagner']],
  ['B-109', '', ['Andrea Wolff', 'Bernd Wolff']],
  ['Chor St. Peter', 'Tisch 12 (wie jedes Jahr)', ['Maria Hermes', 'Anneliese Görtz', 'Brigitte Faßbender', 'Karin Strauch', 'Helga Moll', 'Inge Derichs']],
  ['B-111', 'nicht neben Uwe Brandt', ['Sandra Lehmann', 'Kai Lehmann']],
  ['B-112', '', ['Uwe Brandt', 'Silke Brandt']],
  ['B-113', 'mit Markus Jansen', ['Lukas Berger']],
  ['B-114', 'barrierefrei (Rollstuhl)', ['Wolfgang Schulte', 'Christa Schulte'], 'Rollstuhlplatz am Tisch freihalten'],
  ['B-115', 'gerne vorne', ['Julia Krause', 'Nina Albers', 'Lisa Engels', 'Sophie Kaiser'], 'Junggesellinnenabschied'],
  ['B-116', 'mit Fam. Zimmermann und Gabi Roth', ['Horst Richter', 'Elke Richter']],
  ['B-117', 'mit Familie Richter', ['Dieter Zimmermann', 'Heike Zimmermann']],
  ['B-118', '', ['Gabi Roth', 'Rolf Roth']],
  ['Elektro Hamacher', 'Randplatz', ['Ralf Hamacher', 'Susanne Hamacher', 'Kevin Ott', 'Jasmin Kurz', 'Marco Stein'], 'Firmenausflug, Rechnung an Firma'],
  ['B-120', 'mit Hoffmans', ['Anna Schmitz', 'Peter Schmitz']],
  ['B-121', 'Empore, ruhiger Platz', ['Günter Kurth', 'Marlies Kurth']],
  ['B-122', 'nicht mit Familie Neumann', ['Frank Bauer', 'Claudia Bauer']],
  ['B-123', 'mit Claudia', ['Ute Hahn']],
  ['B-124', '', ['Martin Fischer', 'Kerstin Fischer', 'Paul Fischer', 'Emma Fischer']],
  ['B-125', 'mit Fischers', ['Sebastian Weber', 'Katrin Weber']],
  ['B-126', 'vorne; nicht mit Kegelclub Alle Neune', ['Herbert Koch', 'Waltraud Koch']],
  ['B-127', '', ['Laura Schneider', 'Tim Schneider']],
  ['Stammtisch Zur Erft', 'mit Schützenzug Reuschenberger Jungs', ['Rainer Busch', 'Achim Kühn', 'Norbert Pohl', 'Ludger Arndt', 'Hans Gilles', 'Jochen Thelen']],
  ['B-129', 'mit Eva Lorenz', ['Marion Keller', 'Jutta Simons']],
  ['B-130', '', ['Eva Lorenz']],
  ['B-131', 'Tisch 1', ['Helmut Frank', 'Ingrid Frank'], 'Ehrenmitglieder'],
  ['B-132', 'mit Helmut Frank', ['Bernhard Arnold', 'Rita Arnold']],
  ['B-133', 'vorne (Kinder wollen gut sehen)', ['Oliver Schäfer', 'Nicole Schäfer', 'Ben Schäfer', 'Leonie Schäfer', 'Finn Schäfer']],
  ['B-134', 'gehbehindert – keine Stufen bitte', ['Karl-Heinz Lange', 'Hannelore Lange']],
  ['B-135', 'egal', ['Svenja Otto', 'Max Otto']],
  ['B-136', 'mit Dr. Hartmann', ['Rüdiger Beck', 'Bärbel Beck']],
  ['B-137', '', ['Ulrich Hartmann', 'Margret Hartmann']],
  ['B-138', 'mit Familie Müller', ['Thomas Lindner']],
  ['B-139', 'hinten; Gang', ['Melanie Franke', 'Nadine Böhm', 'Tanja Voigt', 'Steffi Brück']],
  ['B-140', 'mit Kurths', ['Joachim Winter', 'Sigrid Winter']],
  ['B-141', 'mit Ehepaar Winter, Empore', ['Georg Sommer', 'Elfriede Sommer']],
  ['B-142', '', ['Matthias Horn', 'Birgit Horn', 'Clara Horn']],
  ['B-143', 'nicht neben Familie Horn', ['Volker Pauls', 'Anke Pauls']],
  ['B-144', '', ['Wilfried Jakobs', 'Roswitha Jakobs']],
  ['B-145', 'mit Anna und Peter Schmitz', ['Paula Krings', 'Merle Krings']],
  ['B-146', 'vorne', ['Mario Ernst', 'Daniela Ernst', 'Noah Ernst', 'Lea Ernst']],
  ['B-147', 'mit Familie Jakobs', ['Hubert Kolb', 'Gertrud Kolb']],
  ['B-148', 'Tisch 99', ['Reinhard Thiel', 'Annette Thiel']],
  ['B-149', '', ['Benedikt Graf'], 'vegetarisch'],
];

function header(ws, cols) {
  ws.columns = cols.map(([header, key, width]) => ({ header, key, width }));
  const row = ws.getRow(1);
  row.height = 22;
  row.eachCell(c => {
    c.font = { bold: true, color: { argb: 'FFFFFFFF' }, name: 'Calibri', size: 11 };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: LILA } };
    c.alignment = { vertical: 'middle' };
  });
  ws.views = [{ state: 'frozen', ySplit: 1 }];
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: cols.length } };
}

function stripe(ws) {
  ws.eachRow((row, n) => {
    if (n === 1) return;
    row.eachCell({ includeEmpty: true }, c => {
      if (n % 2 === 0) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: LILA_HELL } };
      c.alignment = { vertical: 'top', wrapText: true };
    });
  });
}

function addInstructions(wb) {
  const ws = wb.addWorksheet('Anleitung', { properties: { tabColor: { argb: LILA } } });
  ws.getColumn(1).width = 26;
  ws.getColumn(2).width = 90;
  const t = ws.getCell('A1');
  t.value = '-KABÄUSKE- Tischplaner · Gästeliste';
  t.font = { bold: true, size: 16, color: { argb: LILA } };
  ws.getCell('A2').value = 'So wird die Liste ausgefüllt. Die App liest das Blatt „Gäste“ und (optional) das Blatt „Tische“.';
  ws.getCell('A2').font = { italic: true, color: { argb: 'FF666666' } };
  const rows = [
    ['Blatt „Gäste“', ''],
    ['Vorname / Nachname', 'Pflicht. Eine Zeile pro Person (auch Kinder).'],
    ['Gruppe / Buchung', 'Alle Personen mit dem gleichen Eintrag sitzen sicher am selben Tisch (z. B. Buchungsnummer, „Kegelclub Alle Neune“). Ist eine Gruppe größer als ein Tisch, wird sie auf mehrere Tische aufgeteilt.'],
    ['Präferenzen', 'Freitext, mehrere Wünsche mit Semikolon oder Komma trennen. Die App erkennt:'],
    ['', '• mit …  /  zusammen mit …  /  neben …   →  möchte mit diesen Personen an einen Tisch'],
    ['', '   – „mit Anna Schmitz“, „mit Familie Becker“ (alle mit Nachname Becker), „mit Kegelclub Alle Neune“ (ganze Gruppe)'],
    ['', '   – „mit Anna und Peter Schmitz“, „mit Claudia“ (Vorname reicht, wenn eindeutig), kleine Tippfehler werden erkannt'],
    ['', '• nicht mit …  /  nicht neben …  /  getrennt von …   →  bitte nicht an denselben Tisch'],
    ['', '• vorne / bühnennah · Empore · hinten · Randplatz / Gang   →  Bereichswunsch'],
    ['', '• barrierefrei / Rollstuhl / Rollator / keine Stufen   →  nur ebenerdige Tische (wird stark gewichtet)'],
    ['', '• Tisch 12   →  fester Tisch'],
    ['', 'Alles andere (z. B. „Geburtstag“) bleibt als Notiz sichtbar, wird aber nicht verplant.'],
    ['Bemerkung', 'Optional, wird nur angezeigt und exportiert (z. B. vegetarisch, Rechnung an Firma).'],
    ['', ''],
    ['Blatt „Tische“', 'Optional. Fehlt es, nutzt die App die Standard-Belegung des Saals (18 Tische). In der App kann alles angepasst werden.'],
    ['Tisch', 'Nummer des Tisches.'],
    ['Bereich', 'Ebene im Saal: Parkett, Empore 1, Empore 2, Empore 3. Bestimmt die Reihe im Saalplan.'],
    ['Plätze', 'Anzahl Stühle am Tisch.'],
    ['Merkmale', 'Kommagetrennt: vorne, hinten, empore, barrierefrei, rand. Diese Begriffe werden mit den Wünschen abgeglichen.'],
    ['', ''],
    ['Datenschutz', 'Die Datei wird nur im Browser verarbeitet und nirgendwohin hochgeladen.'],
  ];
  rows.forEach((r, i) => {
    const row = ws.getRow(4 + i);
    row.values = r;
    row.getCell(1).font = { bold: true, color: { argb: r[1] === '' && r[0] ? LILA : 'FF333333' }, size: r[1] === '' && r[0] ? 13 : 11 };
    row.getCell(2).alignment = { wrapText: true, vertical: 'top' };
  });
}

function addTables(wb) {
  const ws = wb.addWorksheet('Tische', { properties: { tabColor: { argb: LILA_MITTEL } } });
  header(ws, [['Tisch', 'nr', 8], ['Bezeichnung', 'name', 18], ['Bereich', 'bereich', 14], ['Plätze', 'cap', 9], ['Merkmale', 'tags', 36]]);
  for (const t of defaultTables()) ws.addRow({ nr: t.nr, name: t.name, bereich: t.bereich, cap: t.cap, tags: t.tags.join(', ') });
  const n = ws.rowCount + 1;
  ws.getCell(`C${n}`).value = 'Summe';
  ws.getCell(`C${n}`).font = { bold: true };
  ws.getCell(`D${n}`).value = { formula: `SUM(D2:D${n - 1})` };
  ws.getCell(`D${n}`).font = { bold: true };
  stripe(ws);
}

function guestSheet(wb) {
  const ws = wb.addWorksheet('Gäste', { properties: { tabColor: { argb: LILA } } });
  header(ws, [['Nr', 'nr', 6], ['Vorname', 'vorname', 16], ['Nachname', 'nachname', 18], ['Gruppe / Buchung', 'gruppe', 30], ['Präferenzen', 'praef', 48], ['Bemerkung', 'bem', 32]]);
  return ws;
}

async function main() {
  // Beispiel mit fiktiven Gästen
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Kabäuske Tischplaner';
  addInstructions(wb);
  const ws = guestSheet(wb);
  let nr = 0;
  for (const [gruppe, praef, people, bem] of BOOKINGS) {
    people.forEach((full, i) => {
      const parts = full.split(' ');
      const nachname = parts.pop();
      ws.addRow({ nr: ++nr, vorname: parts.join(' '), nachname, gruppe, praef: i === 0 ? praef : '', bem: i === 0 ? bem || '' : '' });
    });
  }
  stripe(ws);
  addTables(wb);
  wb.views = [{ activeTab: 1 }];
  await wb.xlsx.writeFile(path.join(dir, 'Kabaeuske_Gaesteliste_Beispiel.xlsx'));

  // Leere Vorlage
  const wb2 = new ExcelJS.Workbook();
  wb2.creator = 'Kabäuske Tischplaner';
  addInstructions(wb2);
  const ws2 = guestSheet(wb2);
  for (let i = 1; i <= 150; i++) ws2.addRow({ nr: i });
  ws2.addRow([]);
  stripe(ws2);
  addTables(wb2);
  wb2.views = [{ activeTab: 1 }];
  await wb2.xlsx.writeFile(path.join(dir, 'Kabaeuske_Gaesteliste_Vorlage.xlsx'));
  console.log(`Beispiel: ${nr} Gäste in ${BOOKINGS.length} Buchungen, Vorlage geschrieben.`);
}

main();

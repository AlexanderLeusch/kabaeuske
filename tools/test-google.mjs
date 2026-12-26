// Prüft das Skript für die Google Tabelle mit nachgebauten Google-Diensten.
//   node tools/test-google.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const XLSX = require('xlsx');
const { seasonWorkbook, packNote } = require('../js/gaesteliste.js');

const created = Date.UTC(2026, 8, 1, 17, 5) / 1000; // 19:05 Uhr in Neuss
const bookings = {
  '2026-10-10': [
    { id: '1', name: 'Anna Muster', booker: 'Petra Muster', seat: null, group: 'Gruppe 1', created, note: packNote({ zone: 'Empore 2', mit: ['Gabi Roth', 'Familie Becker'], nicht: ['Max Laut'], rand: true, stufenlos: true, verein: 'Kegelclub' }, 'Geburtstag') },
    { id: '2', name: 'Ben Muster', booker: 'Petra Muster', seat: null, group: 'Gruppe 1', created, note: 'Wünsche: Bereich Empore 2' },
    { id: '3', name: 'Rosa Klein', booker: '', seat: '12-3', group: '', created, note: '=IMPORTXML("https://example.com")' }
  ]
};
let status = 200, offline = false, writes = 0, requests = [];
const sheets = [], props = new Map(), triggers = [], alerts = [];
function makeSheet(name) {
  const sheet = {
    name, data: [], clear() { this.data = []; },
    getRange(r, c, h = 1, w = 1) {
      const range = new Proxy({}, { get: (_, fn) => value => {
        if (fn === 'setValues') { writes++; assert.equal(value.length, h); value.forEach((line, i) => { assert.equal(line.length, w); line.forEach((v, j) => { (sheet.data[r - 1 + i] ??= [])[c - 1 + j] = v; }); }); }
        if (fn === 'setValue') (sheet.data[r - 1] ??= [])[c - 1] = value;
        if (fn === 'setNumberFormats') assert.deepEqual([value.length, value[0].length], [h, w]);
        return range;
      } });
      return range;
    },
    setFrozenRows() {}, setColumnWidth() {}
  };
  return sheet;
}
const book = {
  getSheetByName: name => sheets.find(s => s.name === name) || null,
  getSheets: () => sheets,
  insertSheet(name, at) { const s = makeSheet(name); sheets.splice(at, 0, s); return s; }
};
sheets.push(makeSheet('Eigene Notizen'));
sheets[0].data = [['bleibt stehen']];
let typed = 'geheim';
const ui = { ButtonSet: {}, Button: { OK: 'ok' }, alert: text => alerts.push(text), prompt: () => ({ getSelectedButton: () => 'ok', getResponseText: () => typed }) };
const context = vm.createContext({
  SpreadsheetApp: { getUi: () => ui, getActiveSpreadsheet: () => book },
  PropertiesService: { getUserProperties: () => ({ getProperty: k => props.get(k) ?? null, setProperty: (k, v) => props.set(k, v), deleteProperty: k => props.delete(k), deleteAllProperties: () => props.clear() }) },
  LockService: { getUserLock: () => ({ tryLock: () => true, releaseLock() {} }) },
  ScriptApp: { getProjectTriggers: () => [...triggers], deleteTrigger: t => triggers.splice(triggers.indexOf(t), 1), newTrigger: fn => ({ timeBased: () => ({ everyMinutes: n => ({ create: () => triggers.push({ fn, n }) }) }) }) },
  Utilities: {
    formatDate(date, timeZone, pattern) {
      const p = Object.fromEntries(new Intl.DateTimeFormat('de-DE', { timeZone, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).formatToParts(date).map(x => [x.type, x.value]));
      return pattern.replace('dd', p.day).replace('MM', p.month).replace('yyyy', p.year).replace('HH', p.hour).replace('mm', p.minute);
    },
    base64Encode: b => Buffer.from(b).toString('base64'),
    computeDigest: (_, text) => crypto.createHash('sha256').update(text).digest(),
    DigestAlgorithm: {}, Charset: {}
  },
  UrlFetchApp: { fetchAll(list) {
    if (offline) throw new Error('offline');
    requests = list;
    return list.map(({ url, headers }) => ({
      getResponseCode: () => headers['X-Booking-Key'] === 'geheim' ? status : 403,
      getContentText: () => JSON.stringify(bookings[new URL(url).searchParams.get('show')] || [])
    }));
  } }
});
vm.runInContext(fs.readFileSync(new URL('./Buchungsliste-Google.gs', import.meta.url), 'utf8'), context);
const run = name => vm.runInContext(name + '()', context);

// Falscher Schlüssel richtet nichts ein
typed = 'falsch'; run('einrichten');
assert.match(alerts.pop(), /abgelehnt/);
assert.deepEqual([props.size, triggers.length, sheets.length], [0, 0, 1]);

typed = 'geheim'; run('einrichten'); run('einrichten');
assert.match(alerts.pop(), /alle 10 Minuten/);
assert.deepEqual(triggers, [{ fn: 'aktualisieren', n: 10 }], 'nur eine Automatik, auch nach erneutem Einrichten');
assert.equal(requests.length, 14);
assert.ok(!requests.some(r => r.url.includes('geheim')), 'Schlüssel steht nicht in der Adresse');
assert.equal(sheets.length, 16);
assert.deepEqual(sheets.at(-1).data, [['bleibt stehen']], 'eigene Blätter bleiben unberührt');

// Gleicher Inhalt wie die Excel aus dem Tischplaner
const rows = bookings['2026-10-10'];
const wb = seasonWorkbook([{ key: '2026-10-10', date: 'Sa., 10.10.2026', time: '20:00 Uhr', name: '', rows }], XLSX, new Date(), 12);
const excel = XLSX.utils.sheet_to_json(wb.Sheets['Sa 10.10.'], { header: 1, defval: '' });
const list = book.getSheetByName('Sa 10.10.').data;
assert.equal(list[3][12], "'" + rows[2].note, 'Hinweis wird keine Formel');
assert.deepEqual(JSON.parse(JSON.stringify(list)).map(l => l.map(v => typeof v === 'string' ? v.replace(/^'/, '') : v)), excel);
assert.deepEqual(list[1].slice(0, 2), ['01.09.2026', '19:05']);
// Bereich, Tischnachbarn und übrige Wünsche stehen in eigenen Spalten
assert.deepEqual([...list[0].slice(5, 13)], ['Bereich', 'Tisch', 'Platz', 'Sitzt gern mit', 'Nicht mit', 'Weitere Wünsche', 'Verein', 'Hinweis']);
assert.deepEqual([...list[1].slice(5, 13)], ['Empore 2', '', '', 'Gabi Roth, Familie Becker', 'Max Laut', 'Randplatz; barrierefrei', 'Kegelclub', 'Geburtstag']);
assert.deepEqual([...list[2].slice(5, 13)], ['Empore 2', '', '', '', '', '', '', '']);
assert.deepEqual([...list[3].slice(5, 8)], ['Empore 2', 12, 3]);
const total = book.getSheetByName('Übersicht').data;
assert.deepEqual([...total.at(-1)], ['Gesamt', '', '', 2, 3, 1, 2, 14 * 136 - 3, 36]);
assert.deepEqual([...total[3].slice(0, 3)], ['Fr., 25.09.2026', '20:00 Uhr', 'Premiere']);
assert.match(total[1][0], /^Stand /);

// Ohne Änderung wird nichts neu geschrieben, eine Stornierung verschwindet beim nächsten Lauf
writes = 0; assert.equal(run('aktualisieren'), ''); assert.equal(writes, 0);
rows.pop(); run('aktualisieren');
assert.equal(book.getSheetByName('Sa 10.10.').data.length, 3);

// Bei Störungen bleiben die Daten stehen
for (const broken of [() => { status = 503; }, () => { offline = true; }]) {
  broken(); assert.notEqual(run('aktualisieren'), '');
  assert.match(book.getSheetByName('Übersicht').data[1][0], /^Letzter Versuch/);
  assert.equal(book.getSheetByName('Sa 10.10.').data.length, 3);
}
status = 200; offline = false; run('aktualisieren');
assert.match(book.getSheetByName('Übersicht').data[1][0], /^Stand /);

run('ausschalten');
assert.deepEqual([props.size, triggers.length], [0, 0]);
console.log('Google Tabelle: Einrichtung, Inhalt, Stornierung und Störungen geprüft.');

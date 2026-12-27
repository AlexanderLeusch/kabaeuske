/**
 * Kabäuske · Buchungsliste, die sich in einer Google Tabelle selbst füllt.
 *
 * Läuft bei Google, auch wenn kein Rechner eingeschaltet ist. Alle zehn Minuten holt das Skript
 * die Reservierungen aller Vorstellungen und schreibt je Vorstellung ein Blatt und eine Übersicht.
 *
 * Einrichten:
 *  1. Neue Google Tabelle anlegen, Erweiterungen > Apps Script öffnen.
 *  2. Den vorhandenen Text löschen, dieses Skript vollständig einfügen und speichern.
 *  3. Die Tabelle neu laden. Im Menü "Kabäuske" auf "Einrichten" klicken, Zugriff erlauben
 *     und den Schlüssel für die Google Tabelle eingeben. Den erzeugt Supabase-Einrichten.ps1 -Tabelle.
 *
 * Der Schlüssel gehört nur in dieses Eingabefeld, niemals in den Text des Skripts.
 *
 * @OnlyCurrentDoc
 */
const DIENST = 'https://uefttrpgvbsfykjagcqg.supabase.co/functions/v1/buchung';
const MINUTEN = 10, PLAETZE = 136, PREIS = 12, ZONE = 'Europe/Berlin';
// Die Seniorenvorstellung am 28.09. ist nicht online buchbar.
const TAGE = ['09-25','09-26','09-27','10-02','10-03','10-04','10-08','10-09','10-10','10-11','10-15','10-16','10-17','10-18'];
const BESONDERS = {'09-25':'Premiere','10-18':'Dernière'};
const SPALTEN = ['Gebucht am','Uhrzeit','Gebucht von','Personen','Gast','Bereich','Tisch','Platz','Sitzt gern mit','Nicht mit','Weitere Wünsche','Verein','Hinweis','Eintritt €'];
const BREITEN = [95,70,170,75,170,85,55,55,190,190,180,150,260,80];

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Kabäuske')
    .addItem('Jetzt aktualisieren','jetztAktualisieren')
    .addSeparator()
    .addItem('Einrichten','einrichten')
    .addItem('Automatik ausschalten','ausschalten')
    .addToUi();
}

function einrichten() {
  const ui = SpreadsheetApp.getUi();
  const answer = ui.prompt('Kabäuske einrichten','Schlüssel für die Google Tabelle:',ui.ButtonSet.OK_CANCEL);
  if (answer.getSelectedButton() !== ui.Button.OK) return;
  const key = answer.getResponseText().trim();
  if (!key) return;
  const test = laden_(key,[TAGE[0]]);
  if (test.fehler) return ui.alert(test.fehler);
  // Nur für das eigene Konto lesbar, nicht für andere Bearbeiter der Tabelle.
  const store = PropertiesService.getUserProperties();
  store.setProperty('schluessel',key);
  store.deleteProperty('stand');
  loescheAutomatik_();
  ScriptApp.newTrigger('aktualisieren').timeBased().everyMinutes(MINUTEN).create();
  const problem = aktualisieren();
  ui.alert(problem || 'Fertig. Die Liste aktualisiert sich ab jetzt alle '+MINUTEN+' Minuten.');
}

function ausschalten() {
  loescheAutomatik_();
  PropertiesService.getUserProperties().deleteAllProperties();
  SpreadsheetApp.getUi().alert('Die Automatik ist aus und der Schlüssel gelöscht. Die Daten in der Tabelle bleiben stehen.');
}

function jetztAktualisieren() {
  const problem = aktualisieren();
  if (problem) SpreadsheetApp.getUi().alert(problem);
}

function loescheAutomatik_() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
}

/** Holt alle Vorstellungen. Gibt bei einem Problem dessen Beschreibung zurück und lässt die alten Daten stehen. */
function aktualisieren() {
  const lock = LockService.getUserLock();
  if (!lock.tryLock(1000)) return 'Eine Aktualisierung läuft gerade.';
  try {
    const store = PropertiesService.getUserProperties(), key = store.getProperty('schluessel');
    if (!key) return 'Bitte zuerst im Menü „Kabäuske“ auf „Einrichten“ klicken.';
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const result = laden_(key,TAGE);
    const now = Utilities.formatDate(new Date(),ZONE,'dd.MM.yyyy, HH:mm')+' Uhr';
    if (result.fehler) {
      const sheet = book.getSheetByName('Übersicht');
      if (sheet) sheet.getRange(2,1).setValue('Letzter Versuch '+now+': '+result.fehler);
      return result.fehler;
    }
    // Unveränderte Buchungen nicht neu schreiben. Das hält auch den Versionsverlauf klein.
    const content = JSON.stringify([SPALTEN,result.listen.map(rows => rows.map(r => [r.name,r.booker,r.seat,r.note,r.group,r.created]))]);
    const stamp = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,content,Utilities.Charset.UTF_8));
    const names = TAGE.map(blattname_);
    const complete = ['Übersicht'].concat(names).every(name => book.getSheetByName(name));
    if (!complete || store.getProperty('stand') !== stamp) {
      uebersicht_(book,result.listen);
      TAGE.forEach((day,i) => schreiben_(book,names[i],i+2,[SPALTEN].concat(zeilen_(result.listen[i])),BREITEN,1));
      store.setProperty('stand',stamp);
    }
    book.getSheetByName('Übersicht').getRange(2,1).setValue('Stand '+now);
    return '';
  } finally { lock.releaseLock(); }
}

function laden_(key,days) {
  let answers;
  try {
    answers = UrlFetchApp.fetchAll(days.map(day => ({
      url:DIENST+'/admin?show=2026-'+day, headers:{'X-Booking-Key':key}, muteHttpExceptions:true, followRedirects:false
    })));
  } catch (error) { return {fehler:'Der Buchungsdienst ist nicht erreichbar.'}; }
  const codes = answers.map(a => a.getResponseCode());
  if (codes.includes(403)) return {fehler:'Der Schlüssel wurde abgelehnt. Bitte neu einrichten.'};
  if (codes.some(code => code !== 200)) return {fehler:'Der Buchungsdienst antwortet gerade nicht.'};
  try {
    const listen = answers.map(a => JSON.parse(a.getContentText()));
    if (!listen.every(Array.isArray)) throw new Error();
    return {listen};
  } catch (error) { return {fehler:'Die Antwort des Buchungsdienstes war unvollständig.'}; }
}

const datum_ = day => new Date('2026-'+day+'T12:00:00Z');
const wochentag_ = day => ['So','Mo','Di','Mi','Do','Fr','Sa'][datum_(day).getUTCDay()];
const blattname_ = day => wochentag_(day)+' '+day.slice(3)+'.'+day.slice(0,2)+'.';

/** Eine Zeile je Gast. Wünsche und Hinweis stehen beim ersten Gast der Reservierung. */
function zeilen_(rows) {
  const seen = new Set();
  return rows.map((row,i) => {
    const id = row.group || 'einzeln-'+i, first = !seen.has(id);
    seen.add(id);
    const note = hinweis_(first ? row.note : '');
    const seat = (row.seat || '').split('-');
    const booked = row.created ? new Date(row.created*1000) : null;
    return [
      booked ? Utilities.formatDate(booked,ZONE,'dd.MM.yyyy') : '',
      booked ? Utilities.formatDate(booked,ZONE,'HH:mm') : '',
      row.booker || row.name, row.group ? rows.filter(r => r.group === row.group).length : 1, row.name,
      row.seat ? bereich_(Number(seat[0])) : hinweis_(row.note).bereich, row.seat ? Number(seat[0]) : '', row.seat ? Number(seat[1]) : '',
      note.mit, note.nicht, note.rest, note.verein, note.hinweis, PREIS
    ];
  });
}

const bereich_ = tisch => tisch <= 5 ? 'Parkett' : tisch <= 10 ? 'Empore 1' : tisch <= 14 ? 'Empore 2' : 'Empore 3';

/** Aufbau wie splitWishes in js/gaesteliste.js: „Wünsche: Bereich Parkett; mit Gabi Roth; Randplatz; Verein Kegelclub | Geburtstag“ */
function hinweis_(value) {
  const text = String(value || ''), prefix = 'Wünsche: ';
  if (!text.startsWith(prefix)) return {bereich:'',mit:'',nicht:'',rest:'',verein:'',hinweis:text};
  const cut = text.indexOf(' | ');
  const items = text.slice(prefix.length,cut < 0 ? undefined : cut).split(';').map(s => s.trim()).filter(Boolean);
  const club = items.find(s => s.startsWith('Verein ')) || '';
  const area = (/^Bereich (Parkett|Empore [1-3])$/.exec(items[0] || '') || [])[1] || '';
  const names = start => items.filter(s => s.startsWith(start)).map(s => s.slice(start.length)).join(', ');
  const rest = items.filter((s,i) => s !== club && !(area && i === 0) && !/^(nicht )?mit /.test(s)).join('; ');
  return {bereich:area,mit:names('mit '),nicht:names('nicht mit '),rest,verein:club.slice(7),hinweis:cut < 0 ? '' : text.slice(cut+3)};
}

function uebersicht_(book,lists) {
  const lines = TAGE.map((day,i) => {
    const rows = lists[i], open = rows.filter(r => !r.seat).length;
    const count = new Set(rows.map((r,n) => r.group || 'einzeln-'+n)).size;
    return [wochentag_(day)+'., '+day.slice(3)+'.'+day.slice(0,2)+'.2026', wochentag_(day) === 'So' ? '17:00 Uhr' : '20:00 Uhr',
      BESONDERS[day] || '', count, rows.length, rows.length-open, open, PLAETZE-rows.length, rows.length*PREIS];
  });
  const sum = i => lines.reduce((total,line) => total+line[i],0);
  schreiben_(book,'Übersicht',1,[
    ['Kabäuske · Alle Buchungen','','','','','','','',''], ['','','','','','','','',''],
    ['Vorstellung','Beginn','Besonderheit','Reservierungen','Personen','Mit Platz','Platz folgt','Frei','Eintritt €']
  ].concat(lines,[['Gesamt','','',sum(3),sum(4),sum(5),sum(6),sum(7),sum(8)]]),[190,85,120,115,80,80,90,60,85],3);
}

function schreiben_(book,name,position,data,widths,head) {
  const sheet = book.getSheetByName(name) || book.insertSheet(name,Math.min(position-1,book.getSheets().length));
  // Eingaben von Gästen dürfen keine Formel werden.
  const safe = data.map(line => line.map(v => typeof v === 'string' && /^[=+\-@']/.test(v) ? "'"+v : v));
  const width = safe[0].length;
  sheet.clear();
  const area = sheet.getRange(1,1,safe.length,width);
  area.setNumberFormats(safe.map(line => line.map(v => typeof v === 'number' ? '0' : '@')));
  area.setValues(safe).setVerticalAlignment('top').setWrap(true);
  sheet.getRange(head,1,1,width).setBackground('#6e2f5c').setFontColor('#ffffff').setFontWeight('bold');
  if (head > 1) {
    sheet.getRange(1,1,2,width).setWrap(false);
    sheet.getRange(1,1).setFontSize(15).setFontWeight('bold').setFontColor('#6e2f5c');
    sheet.getRange(safe.length,1,1,width).setFontWeight('bold').setBackground('#f4ecf2');
  }
  sheet.setFrozenRows(head);
  widths.forEach((w,i) => sheet.setColumnWidth(i+1,w));
}

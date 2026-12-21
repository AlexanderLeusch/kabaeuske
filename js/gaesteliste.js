/*
 * Verknüpfung Reservierung → Tischplaner.
 * Übersetzt die Reservierungen einer Vorstellung in die Spalten der Excel-Gästeliste.
 * Export und direkter Import verwenden dieselbe Umwandlung.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.KabGaesteliste = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const COLUMNS = ['Nr', 'Vorname', 'Nachname', 'Gruppe / Buchung', 'Präferenzen', 'Bemerkung', 'Fester Tisch', 'Fester Platz', 'Verein'];
  const ZONES = { vorne: 'vorne', hinten: 'hinten', empore: 'Empore' };
  const PREFIX = 'Wünsche: ';
  const NOTE_LIMIT = 180; // Grenze des Buchungsdienstes für das Hinweisfeld
  const key = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const PARTICLE = /^(von|vom|van|de|der|den|zu|zum|zur|di|da|del|della|la|le|ten|ter)$/i;

  /** „Karin von der Heide“ → Vorname Karin, Nachname von der Heide */
  function splitName(name) {
    const parts = String(name || '').trim().split(/\s+/);
    let cut = parts.findIndex((p, i) => i > 0 && i < parts.length - 1 && PARTICLE.test(p));
    if (cut < 0) cut = parts.length - 1;
    return { vorname: parts.slice(0, cut).join(' '), nachname: parts.slice(cut).join(' ') };
  }

  /*
   * Der Buchungsdienst kennt nur ein Hinweisfeld. Die Wünsche stehen darin als lesbarer Text:
   *   Wünsche: mit Gabi Roth; vorne; Verein Kegelclub | Geburtstag
   */
  function packNote(w, hint) {
    const items = [];
    for (const name of w.mit || []) items.push('mit ' + name);
    for (const name of w.nicht || []) items.push('nicht mit ' + name);
    if (ZONES[w.bereich]) items.push(ZONES[w.bereich]);
    if (w.rand) items.push('Randplatz');
    if (w.stufenlos) items.push('barrierefrei');
    if (w.verein) items.push('Verein ' + w.verein);
    return items.length ? PREFIX + items.join('; ') + (hint ? ' | ' + hint : '') : hint || '';
  }
  function unpackNote(note) {
    const text = String(note || '');
    if (!text.startsWith(PREFIX)) return { wishes: [], verein: '', hint: text };
    const cut = text.indexOf(' | ');
    const items = text.slice(PREFIX.length, cut < 0 ? undefined : cut).split(';').map(s => s.trim()).filter(Boolean);
    const verein = items.find(s => s.startsWith('Verein ')) || '';
    return { wishes: items.filter(s => s !== verein), verein: verein.slice(7), hint: cut < 0 ? '' : text.slice(cut + 3) };
  }

  /** Eine Zeile je Person. Wünsche stehen bei der ersten Person der Reservierung. */
  function toGuests(rows) {
    const seen = new Set();
    const list = rows.map(row => {
      const first = !row.group || !seen.has(row.group);
      seen.add(row.group);
      return { row, first, ...unpackNote(row.note) };
    });
    // Mehrere Reservierungen desselben Vereins finden über die jeweils erste Person zueinander.
    const clubs = new Map();
    for (const item of list) {
      const k = item.first && !item.row.seat && key(item.verein);
      if (k) clubs.set(k, [...(clubs.get(k) || []), item]);
    }
    return list.map(item => {
      const { row, first, verein, hint } = item;
      const [, tisch, platz] = /^(\d+)-(\d+)$/.exec(row.seat || '') || [];
      let praef = [], bemerkung = '';
      if (first) {
        // Wer seinen Stuhl selbst gewählt hat, wird nicht mehr verteilt.
        praef = tisch ? item.wishes.filter(w => w === 'barrierefrei') : [...item.wishes];
        if (!tisch) for (const mate of clubs.get(key(verein)) || []) {
          const wish = 'mit ' + mate.row.name.trim();
          if (mate !== item && !praef.includes(wish)) praef.push(wish);
        }
        const other = row.booker && row.booker !== row.name;
        bemerkung = [other && 'Reserviert von ' + row.booker, hint].filter(Boolean).join(' · ');
      }
      return {
        ...splitName(row.name),
        gruppe: row.group || '',
        praef: praef.join('; '),
        bemerkung,
        tisch: tisch ? Number(tisch) : null,
        platz: platz ? Number(platz) : null,
        verein
      };
    });
  }

  /** Excel-Mappe, die der Tischplaner ohne Nacharbeit einliest. */
  function workbook(rows, label, tables, XLSX) {
    const guests = toGuests(rows);
    const wb = XLSX.utils.book_new();
    const add = (name, data, widths, filter) => {
      const ws = XLSX.utils.aoa_to_sheet(data);
      ws['!cols'] = widths.map(wch => ({ wch }));
      if (filter) ws['!autofilter'] = { ref: ws['!ref'] };
      XLSX.utils.book_append_sheet(wb, ws, name);
    };
    add('Gäste', [COLUMNS, ...guests.map((g, i) =>
      [i + 1, g.vorname, g.nachname, g.gruppe, g.praef, g.bemerkung, g.tisch, g.platz, g.verein])],
    [5, 16, 20, 18, 52, 36, 13, 13, 24], true);
    add('Tische', [['Tisch', 'Bezeichnung', 'Bereich', 'Plätze', 'Merkmale'],
      ...tables.map(t => [t.nr, t.name, t.bereich, t.cap, t.tags.join(', ')])], [8, 18, 14, 9, 36], true);
    const fixed = guests.filter(g => g.tisch).length;
    add('Hinweise', [
      ['Reservierungen für den Tischplaner'],
      ['Vorstellung', label],
      ['Personen', guests.length],
      ['davon mit festem Platz', fixed],
      ['davon noch zu verteilen', guests.length - fixed],
      [],
      ['So geht es weiter', 'Diese Datei im Tischplaner unter „Excel-Import“ öffnen und danach den Saalplan aufrufen.'],
      ['Gruppe / Buchung', 'Gleicher Eintrag = eine Reservierung. Diese Personen bleiben zusammen.'],
      ['Präferenzen', 'Wünsche der Reservierung. Sie stehen bei der ersten Person und gelten für die ganze Gruppe.'],
      ['Fester Tisch / Platz', 'Selbst gewählter Stuhl. Der Tischplaner verschiebt ihn nicht.'],
      ['Verein', 'Reservierungen mit gleichem Vereinsnamen sind in den Präferenzen gegenseitig eingetragen.'],
      ['Datenschutz', 'Die Datei enthält Namen und Sitzwünsche. Nur im Team verwenden und nach der Vorstellung löschen.']
    ], [26, 95]);
    return wb;
  }

  return { COLUMNS, NOTE_LIMIT, packNote, unpackNote, splitName, toGuests, workbook };
});

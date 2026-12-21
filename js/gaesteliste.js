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
  const key = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

  function splitName(row) {
    if (row.nachname) return { vorname: row.vorname || '', nachname: row.nachname };
    const parts = String(row.name || '').trim().split(/\s+/);
    const nachname = parts.pop() || '';
    return { vorname: parts.join(' '), nachname };
  }

  /** Eine Zeile je Person. Wünsche stehen bei der ersten Person der Reservierung. */
  function toGuests(rows) {
    // Mehrere Reservierungen desselben Vereins finden über den ersten Gast zueinander.
    const clubs = new Map();
    for (const row of rows) {
      if (!row.first || !row.verein) continue;
      const k = key(row.verein);
      if (!clubs.has(k)) clubs.set(k, []);
      clubs.get(k).push(row);
    }
    return rows.map(row => {
      const { vorname, nachname } = splitName(row);
      const [, tisch, platz] = /^(\d+)-(\d+)$/.exec(row.seat || '') || [];
      const w = row.wishes || {};
      const praef = [];
      if (row.first) {
        // Wer seinen Stuhl selbst gewählt hat, wird nicht mehr verteilt.
        if (!tisch) {
          for (const name of w.mit || []) praef.push('mit ' + name);
          for (const mate of clubs.get(key(row.verein)) || []) {
            if (mate === row) continue;
            const m = splitName(mate);
            const wish = 'mit ' + (m.vorname + ' ' + m.nachname).trim();
            if (!praef.includes(wish)) praef.push(wish);
          }
          for (const name of w.nicht || []) praef.push('nicht mit ' + name);
          if (ZONES[w.bereich]) praef.push(ZONES[w.bereich]);
          if (w.rand) praef.push('Randplatz');
        }
        if (w.stufenlos) praef.push('barrierefrei');
      }
      return {
        vorname, nachname,
        gruppe: row.group || '',
        praef: praef.join('; '),
        bemerkung: row.first === false ? '' : row.note || '',
        tisch: tisch ? Number(tisch) : null,
        platz: platz ? Number(platz) : null,
        verein: row.verein || ''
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

  return { COLUMNS, toGuests, workbook };
});

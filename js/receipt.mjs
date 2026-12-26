const escapeHTML = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

// Kurzer Stornocode ohne leicht verwechselbare Zeichen (0, 1, I und O fehlen), zum Beispiel K7MF-3QX9
const letters = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
export const shortCode = /^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/;
export function newCode() {
  const code = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => letters[b % 32]).join('');
  return code.slice(0,4)+'-'+code.slice(4);
}
// Liest auch Eingaben in Kleinbuchstaben oder ohne Bindestrich. Ältere lange Codes bleiben gültig.
export function readCode(text) {
  const value = text.trim();
  if (/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value)) return value.toLowerCase();
  const compact = value.toUpperCase().replace(/[\s-]/g,'');
  const code = compact.slice(0,4)+'-'+compact.slice(4);
  return shortCode.test(code) ? code : null;
}

// Gewählter Bereich aus dem Hinweisfeld. Er steht dort immer an erster Stelle.
export const readZone = note => /^Wünsche: Bereich (Parkett|Empore [1-3])(?=;| \||$)/.exec(note || '')?.[1] || null;

export function deadline(show) {
  const day = new Date(show+'T12:00Z');
  const time = show === '2026-09-28' ? '14:30' : day.getUTCDay()===0 ? '17:00' : '20:00';
  day.setUTCDate(day.getUTCDate()-14);
  const local = day.toISOString().slice(0,10);
  const nominal = Date.parse(local+'T'+time+':00Z');
  const berlinHour = new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',hour:'2-digit',hourCycle:'h23'});
  const offset = Number(berlinHour.formatToParts(nominal).find(p=>p.type==='hour').value)-Number(time.slice(0,2));
  return {time,until:nominal-offset*3600000,label:local.split('-').reverse().join('.')+' um '+time+' Uhr'};
}

export function confirmation({name, seat, seats = [seat], names, id, zone}, show) {
  const date = show.split('-').reverse().join('.');
  const {time,label} = deadline(show);
  const count = seats.length;
  const place = seat ? seats.map(key=>'Tisch '+key.split('-')[0]+' · Platz '+key.split('-')[1]).join(', ') : zone ? zone+' · Tisch folgt' : 'Zuteilung durch das Theater';
  const cards = count === 1 ? '1 Karte' : count+' Karten';
  const weekday = ['So.','Mo.','Di.','Mi.','Do.','Fr.','Sa.'][new Date(show+'T12:00Z').getUTCDay()];
  const fact = (title,value,width) => `<td width="${width}" valign="top" style="padding:0 8px 0 0;color:#fff"><div style="font-size:11px;letter-spacing:1px;color:#f5d399;font-weight:bold">${title}</div><div style="font-size:18px;line-height:1.35;font-weight:bold;white-space:nowrap">${value}</div></td>`;
  const subject = 'Kabäuske · Ihre Testreservierung für den '+date;
  // Das Saalbild ist ein normales Bild. GMX und andere Postfächer entfernen die Größe von Hintergrundbildern.
  const html = `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><title>${escapeHTML(subject)}</title></head>
<body style="margin:0;padding:20px 10px;background:#f7f3f6;color:#382431;font:16px/1.55 Arial,sans-serif">
<table role="presentation" width="100%" align="center" cellpadding="0" cellspacing="0" style="max-width:580px;margin:auto;background:#fff;border:1px solid #e8dae4;border-radius:20px;overflow:hidden">
<tr><td align="center" style="padding:0 12px">
<img src="https://alexanderleusch.github.io/kabaeuske/images/kabaeuske.png" alt="Theaterkreis Kabäuske" width="146" height="146" style="display:block;color:#9e226f;font-weight:bold">
</td></tr>
<tr><td bgcolor="#481737" style="padding:0;background:#481737;color:#f5d399;font-size:0;line-height:0"><img src="https://alexanderleusch.github.io/kabaeuske/images/mail-kopf.jpg" alt="" width="580" style="display:block;width:100%;max-width:100%;height:auto;border:0"></td></tr>
<tr><td bgcolor="#481737" style="padding:8px 24px 24px;color:#fff;background:#481737;border-bottom:4px solid #b13983">
<strong style="font-size:11px;letter-spacing:1px;color:#f5d399">THEATERKREIS KABÄUSKE · SAISON 2026</strong>
<h1 style="font:normal 30px/1.2 Georgia,serif;margin:8px 0 0">Ihre Reservierung ist bestätigt</h1>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px"><tr>${fact('DATUM',weekday+' '+date,'44%')}${fact('BEGINN',time+' Uhr','28%')}${fact('PERSONEN',count,'28%')}</tr></table>
<div style="margin-top:18px;padding:12px 16px;background:#5f2149;border:1px solid #d469a8;border-radius:12px">
<div style="font-size:12px;letter-spacing:1px;color:#f5d399;font-weight:bold">IHR STORNOCODE</div>
<div style="font:bold ${id.length>12?16:28}px/1.35 'Courier New',monospace;letter-spacing:${id.length>12?0:3}px;color:#fff;word-break:break-word">${escapeHTML(id)}</div>
</div>
</td></tr>
<tr><td style="padding:24px">
<strong style="color:#922366">Testbetrieb · Keine gültige Eintrittskarte</strong>
<p>Guten Tag${name?' '+escapeHTML(name.trim()):''},</p>
<p>vielen Dank für Ihre Reservierung beim Kabäuske! ${seat ? (count===1?'Wir haben Ihren Wunschplatz für Sie vorgemerkt.':'Wir haben Ihre Wunschplätze für Sie vorgemerkt.') : 'Wir haben '+cards+(zone ? (zone==='Parkett' ? ' im Parkett' : ' auf der '+zone) : '')+' für Sie vorgemerkt. '+(zone ? 'Unser Team teilt Ihnen dort den Tisch zu.' : 'Unser Team übernimmt die Platzvergabe.')}</p>
<div style="background:#fbf2f8;border:1px solid #ead3e3;border-radius:14px;padding:18px">
<strong style="color:#762155;font-size:19px">${escapeHTML(date)} · ${time} Uhr</strong>
<div style="font-size:18px;font-weight:bold;margin:5px 0 12px">${names ? names.map((guest,i)=>escapeHTML(guest)+' · '+(seats[i]?'Tisch '+escapeHTML(seats[i].replace('-',' · Platz ')):zone ? zone+' · Tisch folgt' : 'Platz folgt')).join('<br>') : escapeHTML(place)}</div>
Pastor-Bouwmans-Haus<br>Pastor-Doppelfeld-Platz 3, 41466 Neuss
<div style="border-top:1px dashed #bb93ae;margin-top:14px;padding-top:12px">${cards} für Erwachsene · <b>${12*count},00 €</b></div>
</div>
<p><b>Ihre Reservierung ist verbindlich.</b> Sie verpflichten sich, den Eintritt für alle reservierten Plätze vor Ort in bar oder mit Karte zu zahlen. Wenn Sie ohne rechtzeitige Stornierung nicht erscheinen, vermerken wir dies als No-Show. Im Testbetrieb zahlen Sie nichts.</p>
<h2 style="font-size:18px;color:#82245e;margin:20px 0 6px">Stornierung bis 14 Tage vor Beginn</h2>
Die Stornofrist endet am <b>${label}</b> (Ortszeit Neuss). Danach ist die Stornierung gesperrt. Innerhalb der Frist öffnen Sie die <a style="color:#82245e" href="https://alexanderleusch.github.io/kabaeuske/#buchung">Reservierungsseite</a>, wählen Sie denselben Termin und geben Sie unter „Testreservierung stornieren“ Ihren persönlichen Code ein.
<div style="border-left:3px solid #a72577;padding:10px 12px;background:#f8f6f7;margin:12px 0;font:14px/1.5 monospace;word-break:break-all">${escapeHTML(id)}</div>
<div style="font-size:14px;color:#675360">Der Code storniert alle Plätze dieser Reservierung gemeinsam. Bitte bewahren Sie den Code vertraulich auf. Die Testreservierung läuft nach 24 Stunden automatisch ab.</div>
<p style="margin-bottom:0">Herzliche Grüße aus Neuss-Reuschenberg<br><b style="color:#762155">Ihr Theaterkreis Kabäuske e. V.</b></p>
</td></tr></table></body></html>`;
  return {subject,html};
}

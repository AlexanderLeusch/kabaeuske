// Versand bleibt aus, bis Absender, Zugang und Freigabe eingerichtet sind.
import {validMailbox} from './gmx.mjs';
export const mailEnabled = env => Boolean(env.SEND_CONFIRMATIONS === '1' && (
  env.MAIL_PROVIDER === 'gmx'
    ? validMailbox(env.MAIL_FROM) && env.GMX_APP_PASSWORD && typeof env.sendGMX === 'function'
    : (!env.MAIL_PROVIDER || env.MAIL_PROVIDER === 'resend') && env.RESEND_API_KEY && env.MAIL_FROM
));
const escapeHTML = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function confirmation({name, seat, id}, show) {
  const date = show.split('-').reverse().join('.');
  const time = new Date(show+'T12:00Z').getUTCDay() === 0 ? '17:00' : '20:00';
  const place = seat ? 'Tisch '+seat.split('-')[0]+' · Platz '+seat.split('-')[1] : 'Ihr Platz wird Ihnen später zugeteilt.';
  const subject = 'Testreservierung beim Kabäuske · '+date;
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${subject}</title></head>
  <body style="margin:0;padding:24px 12px;background:#f6f2f5;color:#33212d;font:16px/1.55 Arial,sans-serif">
  <div style="max-width:570px;margin:auto;background:white;border-radius:18px;overflow:hidden">
    <div style="padding:30px;background:#501d43;color:white;border-bottom:4px solid #dcb982">
      <strong style="letter-spacing:3px;color:#f5dcad;font-size:13px">THEATERKREIS KABÄUSKE</strong>
      <h1 style="font:normal 32px Georgia,serif;margin:12px 0 0">Ihre Reservierungsbestätigung</h1>
    </div>
    <div style="padding:26px">
      <strong style="color:#87336a">Testbetrieb 2026 · Keine gültige Eintrittskarte</strong>
      <p>Guten Tag ${escapeHTML(name.trim())},</p>
      <p>vielen Dank für Ihre Reservierung beim Kabäuske! Wir haben eine Karte für Sie vorgemerkt.</p>
      <div style="background:#f7eff5;border-radius:12px;padding:20px">
        <strong style="color:#692556;font-size:19px">${date} · ${time} Uhr</strong><br>
        ${place}<br>Pastor-Bouwmans-Haus<br>Pastor-Doppelfeld-Platz 3, 41466 Neuss
        <p style="border-top:1px dashed #bb93ae;margin:15px 0 0;padding-top:12px">Eintritt für Erwachsene vor Ort · <b>12,00 €</b></p>
      </div>
      <p>Ihre Reservierung ist kostenlos und verpflichtet Sie nicht zum Kauf. Wenn Sie die Karte vor Ort kaufen, zahlen Sie 12,00 € in bar oder mit Karte. Für diese Testreservierung fällt keine Zahlung an.</p>
      <p>Herzliche Grüße aus Neuss-Reuschenberg<br><b>Ihr Theaterkreis Kabäuske</b></p>
      <div style="font-size:13px;color:#69545f;overflow-wrap:anywhere">Persönlicher Stornocode für den Test<br>${id}</div>
    </div>
  </div></body></html>`;
  return {subject,html};
}
export async function sendReceipt(env, data, receipt) {
  if (!mailEnabled(env)) return 'off';
  try {
    if (env.MAIL_PROVIDER === 'gmx') return await env.sendGMX(data.email, receipt);
    const response = await fetch('https://api.resend.com/emails',{
      method:'POST',signal:AbortSignal.timeout(7000),
      headers:{'Authorization':'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'ticket-'+data.id},
      body:JSON.stringify({from:env.MAIL_FROM,to:[data.email],...receipt})
    });
    return response.ok ? 'accepted' : 'failed';
  } catch { return 'failed'; }
}

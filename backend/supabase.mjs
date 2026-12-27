// Einstieg der Supabase Edge Function "buchung". Veröffentlichen mit tools/Supabase-Einrichten.ps1.
import postgres from 'npm:postgres@3.4.7';
import worker from './worker.mjs';
import {postgresDB} from './postgres.mjs';
import {sendGMX} from './gmx.mjs';
import {deliver} from './outbox.mjs';

const sql = postgres(Deno.env.get('SUPABASE_DB_URL'), {
  max:3, idle_timeout:20, connect_timeout:10, prepare:false,
  connection:{search_path:'kabaeuske'}
});
const DB = postgresDB(work => sql.begin(tx => work(async (text, values) => {
  const rows = await tx.unsafe(text, values);
  return {rows:[...rows], count:rows.count};
})));
const env = {
  DB,
  BOOKING_ADMIN:Deno.env.get('BOOKING_ADMIN'),
  BOOKING_SHEET:Deno.env.get('BOOKING_SHEET'),
  BOOKING_PEPPER:Deno.env.get('BOOKING_PEPPER'),
  TURNSTILE_SITE:Deno.env.get('TURNSTILE_SITE'),
  TURNSTILE_SECRET:Deno.env.get('TURNSTILE_SECRET'),
  MAIL_BRIDGE_TOKEN:Deno.env.get('MAIL_BRIDGE_TOKEN')
};
// Mit hinterlegtem GMX-Zugang verschickt der Server die Bestätigungen selbst, ohne Versand-PC.
const gmx = {MAIL_FROM:Deno.env.get('MAIL_FROM'), GMX_APP_PASSWORD:Deno.env.get('GMX_APP_PASSWORD'),
  // Sicherungskopie jeder Bestätigung, ohne eigene Angabe an das Absenderkonto
  MAIL_COPY:Deno.env.get('MAIL_COPY') || Deno.env.get('MAIL_FROM'),
  copyRefused:() => console.warn('Mailversand', 'Kopie abgelehnt')};
if (gmx.MAIL_FROM && gmx.GMX_APP_PASSWORD) {
  const connect = ({hostname,port}) => Deno.connectTls({hostname,port});
  env.sendDirect = (to, receipt) => sendGMX(connect, gmx, to, receipt);
}
// Läuft nach der Antwort weiter. Protokoll ohne Adresse und Inhalt.
// Nach einer Buchung wartet der Aufruf auf einen laufenden Versand, damit die neue Nachricht nicht liegen bleibt.
// Nach 100 Sekunden ist Schluss, Supabase beendet Aufrufe im kostenlosen Tarif nach 150.
async function sendWaiting(booked) {
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms)), end = Date.now() + 100000;
  try {
    while (Date.now() < end) {
      const state = await deliver(env, result => console.log('Mailversand', result));
      if (state === 'failed') await pause(61000);
      else if (state === 'busy' && booked) await pause(5000);
      else if (state !== 'more') return;
    }
  } catch (error) { console.error('Mailversand', error?.code || error?.name); }
}
Deno.serve(async req => {
  const url = new URL(req.url);
  url.pathname = url.pathname.replace(/^(\/functions\/v1)?\/buchung/, '') || '/';
  try {
    const response = await worker.fetch(new Request(url, req), env);
    // Jede Buchung, jeder Seitenaufruf und jeder Abruf der Google Tabelle stößt wartende Bestätigungen an.
    if (env.sendDirect && ['/tickets','/admin'].includes(url.pathname) && response.ok) EdgeRuntime.waitUntil(sendWaiting(req.method === 'POST'));
    return response;
  }
  catch (error) {
    // Kein Inhalt der Anfrage ins Protokoll
    console.error('Buchungsdienst', error?.code || error?.name);
    return Response.json({}, {status:503, headers:{'Access-Control-Allow-Origin':'https://alexanderleusch.github.io'}});
  }
});

// Einstieg der Supabase Edge Function "buchung". Veröffentlichen mit tools/Supabase-Einrichten.ps1.
import postgres from 'npm:postgres@3.4.7';
import worker from './worker.mjs';
import {postgresDB} from './postgres.mjs';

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
  MAIL_BRIDGE_TOKEN:Deno.env.get('MAIL_BRIDGE_TOKEN')
};
Deno.serve(async req => {
  const url = new URL(req.url);
  url.pathname = url.pathname.replace(/^(\/functions\/v1)?\/buchung/, '') || '/';
  try { return await worker.fetch(new Request(url, req), env); }
  catch (error) {
    // Kein Inhalt der Anfrage ins Protokoll
    console.error('Buchungsdienst', error?.code || error?.name);
    return Response.json({}, {status:503, headers:{'Access-Control-Allow-Origin':'https://alexanderleusch.github.io'}});
  }
});

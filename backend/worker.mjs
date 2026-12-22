import {deadline,shortCode} from '../js/receipt.mjs';
import {bridge,bridgeActive,directActive,enqueue,mailTest} from './outbox.mjs';
import {mailEnabled,confirmation,sendReceipt} from './confirmation.mjs';
import {validMailbox} from './gmx.mjs';
const planner = 'https://alexanderleusch.github.io';
const headers = {
  'Access-Control-Allow-Origin': planner,
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Booking-Key',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer'
};
const reply = (value, status = 200) => Response.json(value, { status, headers });
const capacity = 136, maxGroup = 10;
function validGuestName(value) {
  return typeof value === 'string' && value.length <= 70 &&
    /^ *\p{L}[\p{L}\p{M} .’'‐‑-]*$/u.test(value);
}
function validSeat(seat) {
  if (seat === null) return true;
  if (typeof seat !== 'string' || !/^([1-9]|1[0-8])-[1-8]$/.test(seat)) return false;
  const [table, number] = seat.split('-').map(Number);
  return table <= 10 || number <= 7;
}
async function bookingKey(code) {
  const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code));
  return 'hash-' + Array.from(new Uint8Array(digest), b=>b.toString(16).padStart(2,'0')).join('');
}
export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (path === '/') return Response.redirect(planner + '/kabaeuske/#buchung', 302);
    const origin = req.headers.get('Origin');
    if (origin && origin !== planner) return reply({},403);
    if (path === '/bridge') return bridge(req,env);
    if (path === '/mailtest') return mailTest(req,env);
    if (req.method === 'OPTIONS') return new Response(null, {headers, status:204});
    const db = env.DB;
    const show = new URL(req.url).searchParams.get('show');
    if (!/^2026-(09-2[5-8]|10-(0[23489]|1[015678]))$/.test(show)) return reply({},400);
    // Der Testbestand läuft nach 24 Stunden ab. Beim nächsten Zugriff bereinigen.
    await db.prepare('DELETE FROM bookings WHERE created <= unixepoch() - 86400').run();
    if (path === '/admin' && req.method === 'GET') {
      if (!env.BOOKING_ADMIN || req.headers.get('X-Booking-Key') !== env.BOOKING_ADMIN) return reply({},403);
      const rows = await db.prepare('SELECT id,name,seat,terms,created FROM bookings WHERE show_id=? ORDER BY created,id').bind(show).all();
      const groups = new Map();
      return reply(rows.results.map(({id,name,seat,terms,created})=>{
        const key = id.split(':')[0];
        const meta = terms?.startsWith('{') ? JSON.parse(terms) : {};
        if (meta.size > 1 && !groups.has(key)) groups.set(key,'Gruppe ' + (groups.size + 1));
        return {id:crypto.randomUUID(),name,booker:meta.booker || '',seat,note:meta.note || '',group:groups.get(key) || '',created:Number(created)};
      }));
    }
    if (path !== '/tickets') return reply({},404);
    if (req.method === 'GET') {
      const rows = (await db.prepare('SELECT seat FROM bookings WHERE show_id=?').bind(show).all()).results;
      return reply({groups:true,maxGroup,shortCodes:true,mail:mailEnabled(env) || await directActive(env) || await bridgeActive(env),free:capacity-rows.length, taken:rows.map(r=>r.seat).filter(Boolean)});
    }
    if (req.method !== 'POST' || !req.headers.get('content-type')?.startsWith('application/json')) return reply({},405);
    if (Number(req.headers.get('content-length')) > 8192) return reply({},413);
    const data = await req.json().catch(()=>null);
    if (!data || typeof data.id !== 'string' ||
        !(shortCode.test(data.id) || /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(data.id))) return reply({},400);
    const key = await bookingKey(data.id);
    if (data.cancel === true) {
      if (Date.now() > deadline(show).until) return reply({error:'cancellation_closed'},403);
      await db.prepare('DELETE FROM bookings WHERE (id IN (?,?) OR id LIKE ?) AND show_id=?').bind(key,data.id,key+':%',show).run();
      return reply({cancelled:true});
    }
    const {id,seat} = data;
    // Jede Reservierung erhält ihre Bestätigung per E-Mail.
    if (!validMailbox(data.email)) return reply({},400);
    const name = 'Testgast ' + key.slice(5,13).toUpperCase();
    if (show === '2026-09-28' || data.terms !== 'reservation-only-test') return reply({},400);
    const {seats=[seat],note=''} = data;
    if (!Array.isArray(seats) || !seats.length || seats.length > maxGroup || seats[0] !== seat ||
        seats.some(s => !validSeat(s) || (s === null) !== (seat === null)) ||
        (seat !== null && new Set(seats).size !== seats.length) ||
        typeof note !== 'string' || note.length > 180 || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(note)) return reply({},400);
    if ((data.booker !== undefined || data.names !== undefined) &&
        (!validGuestName(data.booker) || !Array.isArray(data.names) ||
         data.names.length !== seats.length || !data.names.every(validGuestName))) return reply({},400);
    const booker = data.booker?.trim();
    const names = data.names?.map(value=>value.trim());
    // Keep legacy single-ticket rows readable without a schema migration.
    const terms = !booker && seats.length === 1 && !note.trim() ? data.terms :
      JSON.stringify({terms:data.terms,size:seats.length,note:note.trim(),booker});
    // Einstellige Endungen (2 bis 9, dann a), damit die Reihenfolge der Gäste beim Sortieren stimmt.
    const rows = seats.map((s,i)=>[i ? key + ':' + (i+1).toString(36) : key,
      names?.[i] ?? (seats.length > 1 ? name + ' · ' + (i+1) : name),s]);
    // One statement, one snapshot. Never skip individual rows on a conflict.
    const values = rows.map(()=>'(?,?,?)').join(',');
    const result = await db.prepare(`
      WITH requested(id,name,seat) AS (VALUES ${values})
      INSERT INTO bookings(id,name,seat,show_id,terms)
      SELECT id,name,seat,?,? FROM requested
      WHERE (SELECT COUNT(*) FROM bookings WHERE show_id=?) <= ?
        AND NOT EXISTS (SELECT 1 FROM bookings WHERE id=? OR (show_id=? AND seat IN (SELECT seat FROM requested)))
    `).bind(...rows.flat(),show,terms,show,capacity-seats.length,key,show).run();
    if (!result.meta.changes) {
      const prior = await db.prepare('SELECT seat,name,terms FROM bookings WHERE (id=? OR id LIKE ?) AND show_id=? ORDER BY id')
        .bind(key,key+':%',show).all();
      if (prior.results.length !== rows.length || prior.results.some((r,i)=>
        r.name !== rows[i][1] || r.seat !== seats[i] || r.terms !== terms)) return reply({},409);
    }
    const receipt = confirmation({id,name:booker || name,seat,seats,names},show);
    let mail = 'duplicate';
    if (result.meta.changes) {
      mail = !mailEnabled(env)
        ? await enqueue(env,data.email,receipt,key)
        : await sendReceipt(env,data,receipt);
    }
    return reply({id,seat,seats,html:receipt.html,mail},201);
  }
};

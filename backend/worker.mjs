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
const capacity = 136;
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
    if (req.method === 'OPTIONS') return new Response(null, {headers, status:204});
    const db = env.DB;
    const show = new URL(req.url).searchParams.get('show');
    if (!/^2026-(09-2[5-8]|10-(0[23489]|1[015678]))$/.test(show)) return reply({},400);
    // Der Testbestand läuft nach 24 Stunden ab. Beim nächsten Zugriff bereinigen.
    await db.prepare('DELETE FROM bookings WHERE created <= unixepoch() - 86400').run();
    if (path === '/admin' && req.method === 'GET') {
      if (!env.BOOKING_ADMIN || req.headers.get('X-Booking-Key') !== env.BOOKING_ADMIN) return reply({},403);
      const rows = await db.prepare('SELECT name,seat FROM bookings WHERE show_id=? ORDER BY created,id').bind(show).all();
      return reply(rows.results.map(row=>({...row,id:crypto.randomUUID()})));
    }
    if (path !== '/tickets') return reply({},404);
    if (req.method === 'GET') {
      const rows = (await db.prepare('SELECT seat FROM bookings WHERE show_id=?').bind(show).all()).results;
      return reply({mail:mailEnabled(env),free:capacity-rows.length, taken:rows.map(r=>r.seat).filter(Boolean)});
    }
    if (req.method !== 'POST' || !req.headers.get('content-type')?.startsWith('application/json')) return reply({},405);
    if (Number(req.headers.get('content-length')) > 2048) return reply({},413);
    const data = await req.json().catch(()=>null);
    if (!data || typeof data.id !== 'string' || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(data.id)) return reply({},400);
    const key = await bookingKey(data.id);
    if (data.cancel === true) {
      await db.prepare('DELETE FROM bookings WHERE id IN (?,?) AND show_id=?').bind(key,data.id,show).run();
      return reply({cancelled:true});
    }
    const {id,seat} = data;
    if (mailEnabled(env) && env.MAIL_PROVIDER === 'gmx' && !validMailbox(data.email)) return reply({},400);
    const name = 'Testgast ' + key.slice(5,13).toUpperCase();
    if (show === '2026-09-28' || data.terms !== 'reservation-only-test') return reply({},400);
    if (mailEnabled(env) && (typeof data.email !== 'string' || data.email.length > 254 || !/^[^@,;<>\s]+@[^@,;<>\s]+\.[^@,;<>\s]+$/.test(data.email))) return reply({},400);
    if (!validSeat(seat)) return reply({},400);
    // Capacity and uniqueness checked within one write, including concurrent requests.
    const result = await db.prepare(
      'INSERT OR IGNORE INTO bookings(id,name,seat,show_id,terms) SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM bookings WHERE show_id=?) < ?'
    ).bind(key,name,seat,show,data.terms,show,capacity).run();
    if (!result.meta.changes) {
      const prior = await db.prepare('SELECT seat,name FROM bookings WHERE id=? AND show_id=?').bind(key,show).first();
      if (!prior || prior.name !== name.trim() || prior.seat !== seat) return reply({},409);
    }
    const receipt = confirmation({id,name,seat},show);
    const mail = result.meta.changes ? await sendReceipt(env,data,receipt) : 'duplicate';
    return reply({id,seat,html:receipt.html,mail},201);
  }
};

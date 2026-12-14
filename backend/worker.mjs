import {mailEnabled,confirmation,sendReceipt} from './confirmation.mjs';
const planner = 'https://alexanderleusch.github.io';
const headers = {
  'Access-Control-Allow-Origin': planner,
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Booking-Key',
  'Cache-Control': 'no-store'
};
const reply = (value, status = 200) => Response.json(value, { status, headers });
const capacity = 136;
function validSeat(seat) {
  if (seat === null) return true;
  if (typeof seat !== 'string' || !/^([1-9]|1[0-8])-[1-8]$/.test(seat)) return false;
  const [table, number] = seat.split('-').map(Number);
  return table <= 10 || number <= 7;
}
export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (path === '/') return Response.redirect(planner + '/kabaeuske/#buchung', 302);
    if (req.method === 'OPTIONS') return new Response(null, {headers, status:204});
    const db = env.DB;
    const show = new URL(req.url).searchParams.get('show');
    if (!/^2026-(09-2[5-8]|10-(0[23489]|1[015678]))$/.test(show)) return reply({},400);
    if (path === '/admin' && req.method === 'GET') {
      if (!env.BOOKING_ADMIN || req.headers.get('X-Booking-Key') !== env.BOOKING_ADMIN) return reply({},403);
      return reply((await db.prepare('SELECT id,name,seat FROM bookings WHERE show_id=? ORDER BY created,id').bind(show).all()).results);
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
    if (data.cancel === true) {
      await db.prepare('DELETE FROM bookings WHERE id=? AND show_id=?').bind(data.id,show).run();
      return reply({cancelled:true});
    }
    const {id,seat,name} = data;
    if (show === '2026-09-28' || data.terms !== 'adult-1200-test') return reply({},400);
    if (mailEnabled(env) && (typeof data.email !== 'string' || data.email.length > 254 || !/^[^@,;<>\s]+@[^@,;<>\s]+\.[^@,;<>\s]+$/.test(data.email))) return reply({},400);
    if (!validSeat(seat) || typeof name !== 'string' || !name.trim() || name.length>80) return reply({},400);
    // Capacity and uniqueness checked within one write, including concurrent requests.
    const result = await db.prepare(
      'INSERT OR IGNORE INTO bookings(id,name,seat,show_id,terms) SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM bookings WHERE show_id=?) < ?'
    ).bind(id,name.trim(),seat,show,data.terms,show,capacity).run();
    if (!result.meta.changes) {
      const prior = await db.prepare('SELECT seat,name FROM bookings WHERE id=? AND show_id=?').bind(id,show).first();
      if (!prior || prior.name !== name.trim() || prior.seat !== seat) return reply({},409);
    }
    const receipt = confirmation(data,show);
    const mail = result.meta.changes ? await sendReceipt(env,data,receipt) : 'duplicate';
    return reply({id,seat,html:receipt.html,mail},201);
  }
};

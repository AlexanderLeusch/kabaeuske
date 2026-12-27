import {deadline,shortCode,readZone} from '../js/receipt.mjs';
import {bridge,bridgeActive,directActive,enqueue,mailTest} from './outbox.mjs';
import {mailEnabled,confirmation,sendReceipt} from './confirmation.mjs';
import {validMailbox} from './gmx.mjs';
import {captcha,captchaKey,guardCleanup,guessing,missed,pepperReady,release,reserve,secretHash} from './schutz.mjs';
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
// Bereiche des Saals: erster und letzter Tisch, Plätze je Tisch
const areas = {'Parkett':[1,5,8],'Empore 1':[6,10,8],'Empore 2':[11,14,7],'Empore 3':[15,18,7]};
const areaSize = area => (areas[area][1]-areas[area][0]+1)*areas[area][2];
const areaOf = seat => Object.keys(areas).find(area=>Number(seat.split('-')[0]) <= areas[area][1]);
const areaSeats = Object.fromEntries(Object.entries(areas).map(([area,[from,to,chairs]])=>[area,
  Array.from({length:(to-from+1)*chairs},(_,i)=>`'${from+Math.floor(i/chairs)}-${i%chairs+1}'`).join()]));
// Der gewählte Bereich steht als erster Wunsch im Hinweisfeld, siehe packNote in js/gaesteliste.js.
const rowArea = ({seat,terms}) => seat ? areaOf(seat) : terms?.startsWith('{') ? readZone(JSON.parse(terms).note) : null;
function validSeat(seat) {
  if (seat === null) return true;
  if (typeof seat !== 'string' || !/^([1-9]|1[0-8])-[1-8]$/.test(seat)) return false;
  const [table, number] = seat.split('-').map(Number);
  return table <= 10 || number <= 7;
}
const bookingKey = async (env,code) => 'code-' + await secretHash(env,'code',code);
// Prüfwert der Buchungen vor dem 27. Dezember 2026, nur noch zum Stornieren
async function oldKey(code) {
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
      // Tischplaner und Google Tabelle haben eigene Schlüssel und lassen sich einzeln sperren.
      const given = req.headers.get('X-Booking-Key');
      if (!given || ![env.BOOKING_ADMIN,env.BOOKING_SHEET].includes(given)) return reply({},403);
      await guardCleanup(db);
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
      const rows = (await db.prepare('SELECT seat,terms FROM bookings WHERE show_id=?').bind(show).all()).results;
      const free = capacity-rows.length, zones = {};
      for (const area of Object.keys(areas)) zones[area] = Math.max(0,Math.min(free,areaSize(area)-rows.filter(r=>rowArea(r)===area).length));
      return reply({groups:true,maxGroup,shortCodes:true,mail:mailEnabled(env) || await directActive(env) || await bridgeActive(env),captcha:captchaKey(env),free, zones, taken:rows.map(r=>r.seat).filter(Boolean)});
    }
    if (req.method !== 'POST' || !req.headers.get('content-type')?.startsWith('application/json')) return reply({},405);
    if (!pepperReady(env)) { console.error('BOOKING_PEPPER fehlt'); return reply({},503); }
    if (Number(req.headers.get('content-length')) > 8192) return reply({},413);
    const raw = await req.text();
    if (raw.length > 8192) return reply({},413);
    let data = null;
    try { data = JSON.parse(raw); } catch {}
    if (!data || typeof data.id !== 'string' ||
        !(shortCode.test(data.id) || /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(data.id))) return reply({},400);
    const key = await bookingKey(env,data.id);
    if (data.cancel === true) {
      if (Date.now() > deadline(show).until) return reply({error:'cancellation_closed'},403);
      if (await guessing(env,req)) return reply({},429);
      const old = await oldKey(data.id);
      const gone = await db.prepare('DELETE FROM bookings WHERE (id IN (?,?,?) OR id LIKE ? OR id LIKE ?) AND show_id=?')
        .bind(key,old,data.id,key+':%',old+':%',show).run();
      if (!gone.meta.changes) await missed(env,req);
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
    const zone = readZone(note);
    if (zone && seat !== null) return reply({},400);
    // Wie viele Plätze die Anfrage in welchem Bereich braucht
    const wanted = new Map();
    for (const s of seats) { const area = s ? areaOf(s) : zone; if (area) wanted.set(area,(wanted.get(area) || 0)+1); }
    const booker = data.booker?.trim();
    const names = data.names?.map(value=>value.trim());
    // Keep legacy single-ticket rows readable without a schema migration.
    const terms = !booker && seats.length === 1 && !note.trim() ? data.terms :
      JSON.stringify({terms:data.terms,size:seats.length,note:note.trim(),booker});
    // Einstellige Endungen (2 bis 9, dann a), damit die Reihenfolge der Gäste beim Sortieren stimmt.
    const rows = seats.map((s,i)=>[i ? key + ':' + (i+1).toString(36) : key,
      names?.[i] ?? (seats.length > 1 ? name + ' · ' + (i+1) : name),s]);
    // Eine Wiederholung nach abgebrochener Verbindung braucht keine zweite Bot-Prüfung.
    if (captchaKey(env) && !await db.prepare('SELECT 1 AS known FROM bookings WHERE id=?').bind(key).first()) {
      const human = await captcha(env,data.captcha,env.TURNSTILE_HOST || new URL(planner).hostname);
      if (human !== 'ok') return reply({},human === 'down' ? 502 : 403);
    }
    const slot = await reserve(env,req,{key,show,email:data.email,size:seats.length});
    if (slot === 'rush') console.warn('Notbremse', 'zu viele Buchungen in zehn Minuten');
    if (!['new','known'].includes(slot)) return reply({},slot === 'rush' ? 503 : 429);
    // One statement, one snapshot. Never skip individual rows on a conflict.
    const values = rows.map(()=>'(?,?,?)').join(',');
    // Auch der Bereich darf nicht überbucht werden. Tickets ohne Bereich zählen nur zum ganzen Saal.
    const areaRules = [...wanted.keys()].map(area=>`
        AND (SELECT COUNT(*) FROM bookings WHERE show_id=? AND (terms LIKE ? OR seat IN (${areaSeats[area]}))) <= ?`).join('');
    const areaValues = [...wanted].flatMap(([area,count])=>[show,`%"note":"Wünsche: Bereich ${area}%`,areaSize(area)-count]);
    const result = await db.prepare(`
      WITH requested(id,name,seat) AS (VALUES ${values})
      INSERT INTO bookings(id,name,seat,show_id,terms)
      SELECT id,name,seat,?,? FROM requested
      WHERE (SELECT COUNT(*) FROM bookings WHERE show_id=?) <= ?
        AND NOT EXISTS (SELECT 1 FROM bookings WHERE id=? OR (show_id=? AND seat IN (SELECT seat FROM requested)))${areaRules}
    `).bind(...rows.flat(),show,terms,show,capacity-seats.length,key,show,...areaValues).run();
    if (!result.meta.changes) {
      const prior = await db.prepare('SELECT seat,name,terms FROM bookings WHERE (id=? OR id LIKE ?) AND show_id=? ORDER BY id')
        .bind(key,key+':%',show).all();
      if (prior.results.length !== rows.length || prior.results.some((r,i)=>
        r.name !== rows[i][1] || r.seat !== seats[i] || r.terms !== terms)) {
        if (slot === 'new') await release(db,key);
        return reply({},409);
      }
    }
    const receipt = confirmation({id,name:booker || name,seat,seats,names,zone},show);
    let mail = 'duplicate';
    if (result.meta.changes) {
      mail = !mailEnabled(env)
        ? await enqueue(env,data.email,receipt,key)
        : await sendReceipt(env,data,receipt);
    }
    return reply({id,seat,seats,html:receipt.html,mail},201);
  }
};

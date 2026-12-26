// Ein Auftrag wartet so lange wie seine Testbuchung, falls der Versand-PC gerade nicht läuft.
// Den Versand übernimmt der Server selbst (deliver). Ein Windows-PC kann als Reserve Aufträge abholen (bridge). Der Browser erhält keinen Zugriff auf die Queue.
const bridgeEncoder = new TextEncoder();
const bridgeBytes = text => Uint8Array.from(atob(text), c => c.charCodeAt(0));
function bridgeBase64(bytes) {
  let binary = '';
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary);
}
function bridgeConfigured(env) {
  return typeof env.MAIL_BRIDGE_TOKEN === 'string' && env.MAIL_BRIDGE_TOKEN.length >= 32 &&
    env.MAIL_BRIDGE_TOKEN !== env.BOOKING_ADMIN;
}
async function bridgeKey(env) {
  const hash = await crypto.subtle.digest('SHA-256', bridgeEncoder.encode('bridge-aes:' + env.MAIL_BRIDGE_TOKEN));
  return crypto.subtle.importKey('raw', hash, 'AES-GCM', false, ['encrypt','decrypt']);
}
async function bridgeCleanup(db) {
  await db.prepare('DELETE FROM bridge_jobs WHERE created<=unixepoch()-86400').run();
  await db.prepare(`DELETE FROM bridge_history WHERE created<=unixepoch()-600
    AND NOT EXISTS (SELECT 1 FROM bookings WHERE id=bridge_history.booking)`).run();
}
export async function bridgeActive(env) {
  if (!bridgeConfigured(env)) return false;
  try {
    const active = await env.DB.prepare('SELECT 1 FROM bridge_heartbeat WHERE id=1 AND seen>unixepoch()-45').first();
    if (!active) await bridgeCleanup(env.DB);
    return Boolean(active);
  } catch { return false; }
}
export async function enqueue(env, email, receipt, key) {
  if (!bridgeConfigured(env) || typeof email !== 'string' || email.length > 254 ||
      !/^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email)) return 'failed';
  try {
    const {subject,html} = receipt;
    if (typeof subject !== 'string' || /[\r\n]/.test(subject) || typeof html !== 'string') return 'failed';
    const db = env.DB;
    await bridgeCleanup(db);
    const nonce = crypto.getRandomValues(new Uint8Array(12));
    const payload = await crypto.subtle.encrypt({
      name:'AES-GCM',iv:nonce,additionalData:bridgeEncoder.encode(key)
    },await bridgeKey(env),bridgeEncoder.encode(JSON.stringify({to:email,subject,html})));
    const hmac = await crypto.subtle.importKey('raw',bridgeEncoder.encode(env.MAIL_BRIDGE_TOKEN),
      {name:'HMAC',hash:'SHA-256'},false,['sign']);
    const recipient = bridgeBase64(await crypto.subtle.sign('HMAC',hmac,bridgeEncoder.encode(email.toLowerCase())));
    // Ein Schreibvorgang prüft Buchung, Doppelversand und das Limit je Adresse.
    // Das Limit für alle Nachrichten gilt erst beim Versand (take). Bei Andrang warten sie, statt verloren zu gehen.
    const result = await db.prepare(`INSERT INTO bridge_jobs(booking,payload,nonce,recipient)
      SELECT ?,?,?,?
      WHERE EXISTS (SELECT 1 FROM bookings WHERE id=? AND created>unixepoch()-86400)
      AND NOT EXISTS (SELECT 1 FROM bridge_history WHERE booking=?)
      AND (SELECT count(*) FROM bridge_history WHERE created>unixepoch()-600 AND recipient=?)<3`)
      .bind(key,bridgeBase64(payload),bridgeBase64(nonce),recipient,key,key,recipient).run();
    return result.meta.changes ? 'queued' : 'failed';
  } catch { return 'failed'; }
}
// Höchstens so viele Nachrichten gehen in zehn Minuten hinaus, damit GMX das Konto nicht einschränkt.
export const sendLimit = 30;
// Entnimmt den ältesten Auftrag. DELETE RETURNING gibt ihn auch bei paralleler Abholung höchstens einmal heraus.
// Vorher belegt eine Zeile '!sent:…' in bridge_history einen der Versandplätze. Sind alle belegt, bleibt der Auftrag liegen.
async function take(env) {
  const slot = '!sent:' + crypto.randomUUID();
  const free = await env.DB.prepare(`INSERT INTO bridge_history(booking,recipient,created)
    SELECT ?,'',unixepoch() WHERE (SELECT count(*) FROM bridge_history WHERE booking LIKE '!sent:%' AND created>unixepoch()-600)<${sendLimit}`)
    .bind(slot).run();
  if (!free.meta.changes) return 'limited';
  const row = await env.DB.prepare(`DELETE FROM bridge_jobs WHERE booking=(
      SELECT j.booking FROM bridge_jobs j JOIN bookings b ON b.id=j.booking
      WHERE j.created>unixepoch()-86400 AND b.created>unixepoch()-86400
      ORDER BY j.created,j.rowid LIMIT 1
    ) RETURNING booking,nonce,payload,recipient,created`).first();
  if (!row) {
    await env.DB.prepare('DELETE FROM bridge_history WHERE booking=?').bind(slot).run();
    return null;
  }
  const plaintext = await crypto.subtle.decrypt({
    name:'AES-GCM',iv:bridgeBytes(row.nonce),additionalData:bridgeEncoder.encode(row.booking)
  },await bridgeKey(env),bridgeBytes(row.payload));
  return {row,message:JSON.parse(new TextDecoder().decode(plaintext))};
}
// Nach einem Fehler zurück in die Warteschlange, mit altem Zeitpunkt und nur, solange die Buchung besteht.
async function putBack(db,row) {
  await db.prepare('DELETE FROM bridge_history WHERE booking=?').bind(row.booking).run();
  await db.prepare(`INSERT INTO bridge_jobs(booking,payload,nonce,recipient,created)
    SELECT ?,?,?,?,CAST(? AS INTEGER) WHERE EXISTS (SELECT 1 FROM bookings WHERE id=?)`)
    .bind(row.booking,row.payload,row.nonce,row.recipient,row.created,row.booking).run();
}
// Versandpause: Zeile '!pause' in bridge_history, created ist das Ende der Pause. bridgeCleanup entfernt sie später.
// Eine abgelehnte Anmeldung pausiert lange, damit GMX das Konto nicht wegen vieler Fehlversuche sperrt.
async function setPause(db,reason) {
  await db.prepare("DELETE FROM bridge_history WHERE booking='!pause'").run();
  if (reason) await db.prepare("INSERT INTO bridge_history(booking,recipient,created) VALUES('!pause',?,unixepoch()+CAST(? AS INTEGER)) ON CONFLICT(booking) DO NOTHING")
    .bind(reason,reason === 'denied' ? 1800 : 60).run();
}
const pauseReason = async db => (await db.prepare(
  "SELECT recipient FROM bridge_history WHERE booking='!pause' AND created>unixepoch()").first())?.recipient ?? null;
const directReady = env => bridgeConfigured(env) && typeof env.sendDirect === 'function';
export async function directActive(env) {
  try { return directReady(env) && await pauseReason(env.DB) !== 'denied'; }
  catch { return false; }
}
// Nur ein Aufruf spricht gleichzeitig mit GMX: Zeile '!busy' in bridge_history, created ist das Ende der Belegung.
// Bricht ein Aufruf ab, wird die Belegung nach 30 Sekunden frei.
const claim = async (db,token) => (await db.prepare(`INSERT INTO bridge_history(booking,recipient,created)
  VALUES('!busy',?,unixepoch()+30) ON CONFLICT(booking) DO UPDATE SET recipient=excluded.recipient,created=excluded.created
  WHERE bridge_history.created<=unixepoch() OR bridge_history.recipient=excluded.recipient`).bind(token).run()).meta.changes > 0;
// Versendet wartende Aufträge direkt vom Server.
// Antwort: off, done, more, busy (ein anderer Aufruf versendet), limited (Versandgrenze erreicht), paused, failed oder denied.
export async function deliver(env, report = () => {}) {
  if (!directReady(env)) return 'off';
  const db = env.DB, token = crypto.randomUUID();
  try { return await sendJobs(env,db,token,report); }
  finally { await db.prepare("DELETE FROM bridge_history WHERE booking='!busy' AND recipient=?").bind(token).run(); }
}
async function sendJobs(env,db,token,report) {
  for (let sent = 0; sent < 5; sent++) {
    if (!await db.prepare('SELECT booking FROM bridge_jobs LIMIT 1').first()) return 'done';
    if (await pauseReason(db)) return 'paused';
    if (!await claim(db,token)) return 'busy';
    let job;
    try { job = await take(env); }
    catch { report('unreadable'); continue; }
    if (job === 'limited') return 'limited';
    if (!job) return 'done';
    let result;
    try { result = await env.sendDirect(job.message.to,job.message); }
    catch { result = 'failed'; }
    report(result);
    if (result === 'failed' || result === 'denied') {
      await putBack(db,job.row);
      await setPause(db,result);
      return result;
    }
  }
  return 'more';
}
// Prüft nur die Anmeldung bei GMX. Aufruf durch tools/Supabase-Einrichten.ps1 -Mail.
export async function mailTest(req,env) {
  const respond = (value={},status=200) => Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
  if (req.method !== 'POST') return respond({},405);
  if (!bridgeConfigured(env) || req.headers.get('Authorization') !== 'Bearer ' + env.MAIL_BRIDGE_TOKEN) return respond({},403);
  if (!directReady(env)) return respond({result:'off'});
  let result;
  try { result = await env.sendDirect(null,null); } catch { result = 'failed'; }
  try { await setPause(env.DB,result === 'authenticated' ? null : result); } catch { return respond({},503); }
  return respond({result});
}
export async function bridge(req,env) {
  const respond = (value={},status=200) => Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
  if (req.method !== 'POST') return respond({},405);
  if (!bridgeConfigured(env) || req.headers.get('Authorization') !== 'Bearer ' + env.MAIL_BRIDGE_TOKEN) return respond({},403);
  try {
    const db = env.DB;
    await db.prepare('INSERT INTO bridge_heartbeat(id,seen) VALUES(1,unixepoch()) ON CONFLICT(id) DO UPDATE SET seen=excluded.seen').run();
    await bridgeCleanup(db);
    return respond((await take(env))?.message); // leer, wenn nichts wartet oder die Versandgrenze erreicht ist
  } catch { return respond({},503); }
}

// Schutz vor automatischen Buchungen: Grenzen je Adresse und Anschluss, Notbremse und Bot-Prüfung (Cloudflare Turnstile).
// E-Mail-Adresse, Internetadresse und Stornocode werden nur als HMAC mit dem Geheimnis BOOKING_PEPPER gespeichert.
// Ohne dieses Geheimnis lassen sie sich aus einer gestohlenen Datenbank nicht durch Ausprobieren zurückrechnen.
export const limits = {
  address:20,  // Personen je E-Mail-Adresse und Vorstellung
  line:60,     // Personen je Internetanschluss und Stunde. Mobilfunkkunden teilen sich oft eine Adresse.
  rush:500,    // Personen insgesamt in zehn Minuten, danach pausiert die Annahme (Notbremse)
  misses:20    // falsche Stornocodes je Internetanschluss und Stunde
};
export const pepperReady = env => typeof env.BOOKING_PEPPER === 'string' && env.BOOKING_PEPPER.length >= 32;
export async function secretHash(env,label,text) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw',encoder.encode(env.BOOKING_PEPPER),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const mac = await crypto.subtle.sign('HMAC',key,encoder.encode(label+':'+text));
  return Array.from(new Uint8Array(mac),b=>b.toString(16).padStart(2,'0')).join('');
}
// anna+test@… und Anna@… sind dasselbe Postfach.
const mailbox = email => email.toLowerCase().replace(/\+[^@]*@/,'@');
// Cloudflare setzt cf-connecting-ip selbst. x-forwarded-for ist nur der Ersatz, falls der Eintrag fehlt.
// Ein IPv6-Anschluss besitzt einen ganzen Block, deshalb zählen nur dessen erste vier Gruppen.
export function lineOf(req) {
  const ip = (req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for')?.split(',')[0] || '').trim().toLowerCase();
  if (!ip.includes(':') || ip.includes('.')) return ip.replace(/^.*:/,'');
  const [head,tail] = ip.split('::').map(part=>part ? part.split(':') : []);
  const groups = tail ? [...head,...Array(Math.max(0,8-head.length-tail.length)).fill('0'),...tail] : head;
  return groups.slice(0,4).map(g=>g.replace(/^0+(?=.)/,'')).join(':');
}
const lineHash = async (env,req) => { const line = lineOf(req); return line && secretHash(env,'line',line); };

// Den Anschluss nach einer Stunde vergessen, den Rest mit der Buchung.
export async function guardCleanup(db) {
  await db.prepare('DELETE FROM guard_log WHERE created<=unixepoch()-3600 AND NOT EXISTS (SELECT 1 FROM bookings WHERE id=guard_log.booking)').run();
  await db.prepare("UPDATE guard_log SET line='' WHERE created<=unixepoch()-3600 AND line<>''").run();
}
const sums = {
  address:`SELECT coalesce(sum(size),0) FROM guard_log WHERE person=? AND show_id=?
    AND (created>unixepoch()-60 OR EXISTS (SELECT 1 FROM bookings WHERE id=guard_log.booking))`,
  line:"SELECT coalesce(sum(size),0) FROM guard_log WHERE line=? AND line<>'' AND created>unixepoch()-3600",
  rush:'SELECT coalesce(sum(size),0) FROM guard_log WHERE created>unixepoch()-600'
};
// Belegt die Grenzen für eine Buchung in einem einzigen Schreibvorgang.
// Antwort: new (neu eingetragen), known (Wiederholung derselben Buchung) oder die erreichte Grenze.
export async function reserve(env,req,{key,show,email,size}) {
  const db = env.DB;
  await guardCleanup(db);
  const person = await secretHash(env,'mail',mailbox(email)), line = await lineHash(env,req);
  const added = await db.prepare(`INSERT INTO guard_log(booking,show_id,person,line,size)
    SELECT ?,?,?,?,CAST(? AS INTEGER) WHERE NOT EXISTS (SELECT 1 FROM guard_log WHERE booking=?)
    AND (${sums.address})<=? AND (${sums.line})<=? AND (${sums.rush})<=?`)
    .bind(key,show,person,line,size,key,person,show,limits.address-size,line,limits.line-size,limits.rush-size).run();
  if (added.meta.changes) return 'new';
  const state = await db.prepare(`SELECT (SELECT count(*) FROM guard_log WHERE booking=?) AS known,
    (${sums.address}) AS address,(${sums.line}) AS line`).bind(key,person,show,line).first();
  if (Number(state.known)) return 'known';
  return Number(state.address)+size > limits.address ? 'address' : Number(state.line)+size > limits.line ? 'line' : 'rush';
}
// Eine abgelehnte Buchung belegt keine Grenze.
export const release = (db,key) => db.prepare('DELETE FROM guard_log WHERE booking=?').bind(key).run();

export async function guessing(env,req) {
  const line = await lineHash(env,req);
  const row = await env.DB.prepare(`SELECT count(*) AS n FROM guard_log
    WHERE line=? AND line<>'' AND booking LIKE '!miss:%' AND created>unixepoch()-3600`).bind(line).first();
  return Number(row.n) >= limits.misses;
}
export async function missed(env,req) {
  await env.DB.prepare("INSERT INTO guard_log(booking,show_id,person,line,size) VALUES (?,'','',?,0)")
    .bind('!miss:'+crypto.randomUUID(),await lineHash(env,req)).run();
}

// Cloudflare Turnstile. Aktiv, sobald beide Schlüssel hinterlegt sind.
export const captchaKey = env => env.TURNSTILE_SITE && env.TURNSTILE_SECRET ? env.TURNSTILE_SITE : null;
// Antwort: ok, refused oder down (Cloudflare nicht erreichbar)
export async function captcha(env,token,host) {
  if (typeof token !== 'string' || !token || token.length > 2048) return 'refused';
  try {
    const response = await (env.fetch || fetch)('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
      method:'POST',signal:AbortSignal.timeout(7000),headers:{'Content-Type':'application/json'},
      body:JSON.stringify({secret:env.TURNSTILE_SECRET,response:token})
    });
    const result = await response.json();
    if (result.success === true) return result.hostname === host && result.action === 'buchung' ? 'ok' : 'refused';
    const codes = result['error-codes'] || [];
    // Ein falsch hinterlegter Schlüssel ist unser Fehler, nicht der des Gastes.
    return !response.ok && !codes.length || codes.some(c=>/secret|internal-error/.test(c)) ? 'down' : 'refused';
  } catch { return 'down'; }
}

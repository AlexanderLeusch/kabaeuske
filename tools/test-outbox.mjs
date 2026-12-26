import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {bridge,bridgeActive,deliver,directActive,enqueue,mailTest,sendLimit} from '../backend/outbox.mjs';
import {sendGMX} from '../backend/gmx.mjs';

const db = new DatabaseSync(':memory:');
for (const name of ['schema','0001_terms','0002_outbox']) {
  db.exec(readFileSync(new URL('../backend/'+name+'.sql',import.meta.url),'utf8'));
}
const env = {
  MAIL_BRIDGE_TOKEN:crypto.randomUUID(), BOOKING_ADMIN:crypto.randomUUID(),
  DB:{prepare(sql) {
    const stmt = db.prepare(sql);
    let args = [];
    return {
      bind(...values) { args=values; return this; },
      first:()=>stmt.get(...args),
      run:()=>({meta:stmt.run(...args)})
    };
  }}
};
const poll = (token=env.MAIL_BRIDGE_TOKEN, settings=env, method='POST') => bridge(
  new Request('https://example.invalid/bridge',{method,headers:{Authorization:'Bearer '+token}}),settings);
const book = () => {
  const key = crypto.randomUUID();
  db.prepare("INSERT INTO bookings(id,name,show_id) VALUES (?,'Test','2026-09-25')").run(key);
  return key;
};
const address='guest@example.invalid';
const receipt={subject:'Bestätigung',html:'<b>Stornocode</b>'};
const queue = (key=book(),to=address) => enqueue(env,to,receipt,key);
const count = () => db.prepare('SELECT count(*) n FROM bridge_jobs').get().n;
assert.equal((await poll(env.BOOKING_ADMIN)).status,403);
assert.equal((await poll(env.BOOKING_ADMIN,{...env,MAIL_BRIDGE_TOKEN:env.BOOKING_ADMIN})).status,403);
assert.equal((await poll('undefined',{...env,MAIL_BRIDGE_TOKEN:undefined})).status,403);
assert.equal((await poll(undefined,env,'GET')).status,405);
assert.equal(await bridgeActive(env),false);
// Ist der Versand-PC aus, wartet der Auftrag bis zur nächsten Anmeldung.
assert.equal(await queue(book(),'spaeter@example.invalid'),'queued');
assert.equal((await (await poll()).json()).to,'spaeter@example.invalid');
assert.deepEqual(await (await poll()).json(),{});
assert.equal(await bridgeActive(env),true);
assert.equal(await queue('missing'),'failed');
assert.equal(await queue(book(),address+'\r\nBcc: other@example.invalid'),'failed');
const key=book();
assert.equal(await queue(key),'queued');
assert.equal(await queue(key),'failed');
assert.doesNotMatch(JSON.stringify(db.prepare('SELECT * FROM bridge_jobs').get()),/guest@|Stornocode|Bestätigung/);
const results=await Promise.all([poll(),poll()].map(async r=>(await r).json()));
assert.equal(results.filter(r=>!r.to).length,1);
assert.deepEqual(results.find(r=>r.to),{to:address,...receipt});
assert.equal(count(),0);
assert.equal(await queue(key),'failed');
const cancelled=book();
assert.equal(await queue(cancelled),'queued');
db.prepare('DELETE FROM bookings WHERE id=?').run(cancelled);
assert.deepEqual(await (await poll()).json(),{});
assert.equal(await queue(),'queued');
assert.equal(await queue(book(),address.toUpperCase()),'failed');
db.exec('UPDATE bridge_jobs SET created=unixepoch()-86400');
assert.deepEqual(await (await poll()).json(),{});
assert.equal(count(),0);
db.exec('UPDATE bridge_heartbeat SET seen=unixepoch()-45');
assert.equal(await bridgeActive(env),false);
assert.equal(await queue(book(),'new@example.invalid'),'queued');
assert.equal((await (await poll()).json()).to,'new@example.invalid');
for(let i=5;i<30;i++) assert.equal(await queue(book(),i+'@example.invalid'),'queued');
assert.equal(await queue(book(),'extra@example.invalid'),'queued'); // kein Verlust bei Andrang
db.exec("UPDATE bridge_jobs SET payload='invalid'");
assert.equal((await poll()).status,503);
assert.equal(count(),25);
// Direkter Versand vom Server, ohne Versand-PC
db.exec('DELETE FROM bridge_jobs; DELETE FROM bridge_history; DELETE FROM bookings');
assert.equal(await deliver(env),'off');
assert.equal(await directActive(env),false);
let answer='accepted';
const gone=[], log=[];
const direct={...env,sendDirect:async(to,message)=>{ if(answer==='throw') throw new Error(); gone.push([to,message]); return to ? answer : answer==='accepted' ? 'authenticated' : answer; }};
const run=()=>deliver(direct,result=>log.push(result));
const endPause=()=>db.exec("UPDATE bridge_history SET created=unixepoch() WHERE booking='!pause'");
assert.equal(await directActive(direct),true);
assert.equal(await run(),'done');
const eins=book();
await queue(eins,'eins@example.invalid');
assert.equal(await run(),'done');
assert.deepEqual(gone.pop(),['eins@example.invalid',{to:'eins@example.invalid',...receipt}]);
assert.equal(count(),0);
assert.equal(await queue(eins,'eins@example.invalid'),'failed'); // kein Doppelversand
// Störung: Auftrag bleibt mit altem Zeitpunkt erhalten, nach der Pause folgt genau ein neuer Versuch.
for (const kind of ['failed','throw','denied']) {
  answer=kind;
  const id=book();
  await queue(id,kind+'@example.invalid');
  db.exec('UPDATE bridge_jobs SET created=created-100');
  const before={...db.prepare('SELECT booking,payload,nonce,recipient,created FROM bridge_jobs').get()};
  assert.equal(await run(),kind==='denied'?'denied':'failed');
  assert.deepEqual({...db.prepare('SELECT booking,payload,nonce,recipient,created FROM bridge_jobs').get()},before);
  assert.equal(await directActive(direct),kind!=='denied');
  const tries=gone.length;
  assert.equal(await run(),'paused');
  assert.equal(gone.length,tries);
  endPause(); answer='accepted';
  assert.equal(await run(),'done');
  assert.equal(gone.at(-1)[0],kind+'@example.invalid');
  assert.equal(count(),0);
}
// Endgültig abgelehnte oder unklare Nachrichten werden nicht wiederholt und halten die übrigen nicht auf.
for (const kind of ['rejected','unclear']) {
  answer=kind;
  await queue(book(),kind+'1@example.invalid'); await queue(book(),kind+'2@example.invalid');
  assert.equal(await run(),'done');
  assert.equal(count(),0);
}
// Während des Versands storniert: kein Zurücklegen
const weg=book(); await queue(weg,'weg@example.invalid');
assert.equal(await deliver({...env,sendDirect:async()=>{ db.prepare('DELETE FROM bookings WHERE id=?').run(weg); return 'failed'; }}),'failed');
assert.equal(count(),0); endPause();
answer='accepted';
for(let i=0;i<6;i++) await queue(book(),'viele'+i+'@example.invalid');
assert.deepEqual((await Promise.all([run(),run()])).sort(),['busy','more']); // nur ein Aufruf spricht mit GMX
assert.equal(await run(),'done');
assert.equal(new Set(gone.filter(g=>g[0]?.startsWith('viele')).map(g=>g[0])).size,6);
assert.equal(gone.filter(g=>g[0]?.startsWith('viele')).length,6);
// Erster Verkaufstag: 100 Buchungen auf einmal. Je zehn Minuten gehen 30 hinaus, am Ende hat jeder genau eine.
db.exec("DELETE FROM bridge_history WHERE booking LIKE '!%'");
for(let i=0;i<100;i++) assert.equal(await queue(book(),'start'+i+'@example.invalid'),'queued');
const started=()=>gone.filter(g=>g[0]?.startsWith('start')).map(g=>g[0]);
for (const total of [30,60,90,100]) {
  let state; do state=(await Promise.all([run(),run(),run()])).find(s=>s!=='busy'); while(state==='more');
  assert.equal(state,total<100?'limited':'done');
  assert.equal(started().length,total);
  if(total<100) assert.deepEqual(await (await poll()).json(),{}); // die Grenze gilt auch für den Versand-PC
  db.exec("UPDATE bridge_history SET created=created-600 WHERE booking LIKE '!sent:%'");
}
assert.equal(new Set(started()).size,100);
assert.deepEqual(started(),Array.from({length:100},(_,i)=>'start'+i+'@example.invalid')); // der Reihe nach
// Ein abgebrochener Aufruf blockiert den Versand nur kurz
db.exec("INSERT INTO bridge_history VALUES('!busy','abgebrochen',unixepoch()+30)");
await queue(book(),'danach@example.invalid');
assert.equal(await run(),'busy');
db.exec("UPDATE bridge_history SET created=unixepoch() WHERE booking='!busy'");
assert.equal(await run(),'done');
assert.equal(gone.at(-1)[0],'danach@example.invalid');
assert.equal(sendLimit,30);
assert.doesNotMatch(JSON.stringify(log),/@/);
// Anmeldetest
const check=(token,settings=direct,method='POST')=>mailTest(new Request('https://example.invalid/mailtest',{method,headers:{Authorization:'Bearer '+token}}),settings);
assert.equal((await check('falsch')).status,403);
assert.equal((await check(env.BOOKING_ADMIN)).status,403);
assert.equal((await check(env.MAIL_BRIDGE_TOKEN,direct,'GET')).status,405);
assert.deepEqual(await (await check(env.MAIL_BRIDGE_TOKEN,env)).json(),{result:'off'});
answer='denied';
assert.deepEqual(await (await check(env.MAIL_BRIDGE_TOKEN)).json(),{result:'denied'});
assert.equal(await directActive(direct),false);
answer='accepted';
assert.deepEqual(await (await check(env.MAIL_BRIDGE_TOKEN)).json(),{result:'authenticated'});
assert.equal(await directActive(direct),true);
// Antworten von GMX richtig einordnen
const smtp=(text,open=false)=>sendGMX(async()=>({
  readable:new ReadableStream({start(c){c.enqueue(new TextEncoder().encode(text)); if(!open) c.close();}}),
  writable:new WritableStream(),close() {}
}),{MAIL_FROM:'sender@example.invalid',GMX_APP_PASSWORD:'x'},address,receipt);
const login='220 a\r\n250 b\r\n334 c\r\n334 d\r\n', ok=login+'235 e\r\n250 f\r\n';
assert.equal(await smtp('554 blocked\r\n'),'denied');
assert.equal(await smtp(login+'535 wrong\r\n'),'denied');
assert.equal(await smtp(login+'454 later\r\n'),'failed');
assert.equal(await smtp(login+'235 e\r\n550 no\r\n'),'failed');
assert.equal(await smtp(ok+'550 unknown\r\n'),'rejected');
assert.equal(await smtp(ok+'450 later\r\n'),'failed');
assert.equal(await smtp(ok+'250 g\r\n354 h\r\n554 no\r\n'),'rejected');
assert.equal(await smtp(ok+'250 g\r\n354 h\r\n'),'unclear');
assert.equal(await smtp(ok+'250 g\r\n354 h\r\n250 i\r\n'),'accepted');
assert.equal(await sendGMX(async()=>{throw new Error('Netz');},{MAIL_FROM:'sender@example.invalid',GMX_APP_PASSWORD:'x'},address,receipt),'failed');
// Sicherungskopie als Blindkopie
const withCopy=async(text,to=address,extra={})=>{
  const lines=[]; let refused=0;
  const result=await sendGMX(async()=>({
    readable:new ReadableStream({start(c){c.enqueue(new TextEncoder().encode(text)); c.close();}}),
    writable:new WritableStream({write(chunk){lines.push(new TextDecoder().decode(chunk));}}),close() {}
  }),{MAIL_FROM:'verein@example.invalid',GMX_APP_PASSWORD:'x',MAIL_COPY:'verein@example.invalid',copyRefused:()=>refused++,...extra},to,receipt);
  return {result,refused,to:lines.filter(l=>l.startsWith('RCPT')).map(l=>l.slice(9,-3)),message:lines.at(-1)};
};
const done='354 h\r\n250 i\r\n';
let mail=await withCopy(ok+'250 g\r\n250 k\r\n'+done);
assert.deepEqual([mail.result,mail.refused,mail.to],['accepted',0,[address,'verein@example.invalid']]);
assert.doesNotMatch(mail.message,/^(?:Bcc|Cc):/mi);
assert.match(mail.message,/^To: <guest@example\.invalid>\r$/m);
// Der Gast bekommt seine Bestätigung auch, wenn GMX die Kopie ablehnt.
for (const no of ['550 voll\r\n','452 später\r\n','550-voll\r\n550 wirklich\r\n']) {
  mail=await withCopy(ok+'250 g\r\n'+no+done);
  assert.deepEqual([mail.result,mail.refused],['accepted',1]);
}
assert.equal((await withCopy(ok+'550 unknown\r\n')).result,'rejected'); // falsche Gastadresse: keine Kopie allein
assert.deepEqual((await withCopy(ok+'250 g\r\n'+done,'Verein@example.invalid')).to,['Verein@example.invalid']); // nicht doppelt
assert.deepEqual((await withCopy(ok+'250 g\r\n'+done,address,{MAIL_COPY:'a@b.de>\r\nX'})).to,[address]);
db.close();
console.log('Mail-Brücke, Verschlüsselung, Ablauf, Stornierung, Versandlimits und Direktversand geprüft.');

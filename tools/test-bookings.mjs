// node tools/test-bookings.mjs (Node 22.13+). In-memory SQLite, kein Netzwerk.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import worker from '../backend/worker.mjs';
import {sendGMX} from '../backend/gmx.mjs';

const db = new DatabaseSync(':memory:');
for (const file of ['schema.sql','0001_terms.sql']) {
  db.exec(readFileSync(new URL('../backend/'+file,import.meta.url),'utf8'));
}
const env = {
  BOOKING_ADMIN: crypto.randomUUID(),
  DB: { prepare(sql) {
    const stmt = db.prepare(sql);
    let params = [];
    return {
      bind(...values) { params = values; return this; },
      run: () => ({meta:stmt.run(...params)}),
      all: () => ({results:stmt.all(...params)}),
      first: () => stmt.get(...params)
    };
  }}
};
const call = (data, show='2026-09-25', admin) => worker.fetch(
  new Request('https://example.test/'+(admin?'admin':'tickets')+'?show='+show,{
    method:data?'POST':'GET',
    headers:{'Content-Type':'application/json','X-Booking-Key':admin||''},
    body:JSON.stringify(data)
  }),env);
const ticket = seat => ({id:crypto.randomUUID(),terms:'reservation-only-test',name:'<Test>',seat});
const t = ticket('4-6');
assert.equal((await call({...t,terms:null})).status,400);
assert.equal((await call(t,'2026-09-28')).status,400);
assert.equal((await call(ticket('11-8'))).status,400);
const result = await (await call(t)).json();
assert.equal(result.mail,'off');
assert.match(result.html,/Tisch 4 · Platz 6/);
assert.match(result.html,/verpflichtet Sie nicht zum Kauf/);
assert.doesNotMatch(result.html,/Test&gt;/);
assert.match(result.html,/Testgast [A-F0-9]{8}/);
assert.equal((await call(t)).status,201);
assert.equal((await call(ticket(t.seat))).status,409);
assert.equal((await call(ticket(t.seat),'2026-09-26')).status,201);
assert.deepEqual(await (await call()).json(),{free:135,mail:false,taken:['4-6']});
assert.equal((await call(undefined,undefined,'wrong')).status,403);
const adminRow = (await (await call(undefined,undefined,env.BOOKING_ADMIN)).json())[0];
assert.notEqual(adminRow.id,t.id);
assert.match(adminRow.name,/^Testgast [A-F0-9]{8}$/);
assert.notEqual(db.prepare('SELECT id FROM bookings LIMIT 1').get().id,t.id);
for (let i=0;i<135;i++) assert.equal((await call(ticket(null))).status,201);
assert.equal((await call(ticket(null))).status,409);
await call({id:t.id,cancel:true});
assert.equal((await call(ticket(t.seat))).status,201);
db.exec('UPDATE bookings SET created = unixepoch() - 86401');
assert.equal((await (await call()).json()).free,136);
assert.equal(db.prepare('SELECT COUNT(*) AS count FROM bookings').get().count,0);
// GMX-Test ohne Netzwerk oder echte Zugangsdaten.
const sent = [];
function fakeConnect(address, options) {
  assert.deepEqual(address, {hostname:'mail.gmx.net',port:465});
  assert.equal(options.secureTransport, 'on');
  return {
    readable:new ReadableStream({start(controller) {
      for (const piece of ['220 hi\r\n250-host\r', '\n250 AUTH LOGIN\r\n334 login\r\n334 pass\r\n235 ok\r\n250 ok\r\n250 ok\r\n354 data\r\n250 queued\r\n']) {
        controller.enqueue(new TextEncoder().encode(piece));
      }
      controller.close();
    }}),
    writable:new WritableStream({write(chunk) {sent.push(new TextDecoder().decode(chunk));}}),
    async close() {}
  };
}
Object.assign(env, {
  MAIL_PROVIDER:'gmx', SEND_CONFIRMATIONS:'1', MAIL_FROM:'sender@example.invalid',
  sendGMX:(to, receipt) => sendGMX(fakeConnect, env, to, receipt)
});
assert.equal((await (await call()).json()).mail,false);
env.GMX_APP_PASSWORD = crypto.randomUUID();
assert.equal((await (await call()).json()).mail,true);
const reservation = {...ticket('1-1'),email:'guest@example.invalid'};
assert.equal((await call({...reservation,email:reservation.email+'\r\nBcc: extra@example.invalid'})).status,400);
assert.equal((await (await call(reservation)).json()).mail,'accepted');
assert.equal((await (await call(reservation)).json()).mail,'duplicate');
assert.equal(sent.filter(s=>s.startsWith('RCPT TO:')).length,1);
assert.match(Buffer.from(sent.at(-1).split('\r\n\r\n')[1],'base64').toString(),/Tisch 1 · Platz 1/);
env.sendGMX = async () => { throw new Error('SMTP'); };
assert.equal((await (await call({...ticket(null),email:reservation.email})).json()).mail,'failed');
assert.equal((await (await call()).json()).free,134);
db.close();
console.log('Buchungen, Bestätigung, Kapazität und Zugriffsrechte geprüft.');

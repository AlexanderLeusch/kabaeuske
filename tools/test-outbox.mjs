import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {bridge,bridgeActive,enqueue} from '../backend/outbox.mjs';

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
assert.equal(await queue(book(),'extra@example.invalid'),'failed');
db.exec("UPDATE bridge_jobs SET payload='invalid'");
assert.equal((await poll()).status,503);
assert.equal(count(),24);
db.close();
console.log('Mail-Brücke, Verschlüsselung, Ablauf, Stornierung und Versandlimits geprüft.');

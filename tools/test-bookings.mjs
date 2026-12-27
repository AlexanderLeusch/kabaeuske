// node tools/test-bookings.mjs (Node 22.13+). In-memory SQLite, kein Netzwerk.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import worker from '../backend/worker.mjs';
import {sendGMX} from '../backend/gmx.mjs';

import {deadline} from '../js/receipt.mjs';
const realNow = Date.now;
const limit = Date.parse('2026-09-11T18:00:00Z');
assert.equal(deadline('2026-09-25').until,limit);
assert.equal(deadline('2026-10-18').until,Date.parse('2026-10-04T15:00:00Z'));
Date.now = () => limit-1;
const db = new DatabaseSync(':memory:');
for (const file of ['schema.sql','0001_terms.sql','0003_schutz.sql']) {
  db.exec(readFileSync(new URL('../backend/'+file,import.meta.url),'utf8'));
}
const env = {
  BOOKING_ADMIN: crypto.randomUUID(), BOOKING_SHEET: crypto.randomUUID(), BOOKING_PEPPER: crypto.randomUUID(),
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
// Kurzer Stornocode: buchen, falschen Code abweisen, stornieren
{
  const {newCode,readCode,shortCode} = await import('../js/receipt.mjs');
  const id = newCode();
  assert.match(id,shortCode);
  assert.equal(readCode(' '+id.toLowerCase().replace('-','')+' '),id);
  assert.equal(readCode('K7MF-3QX'),null);
  assert.equal(readCode('K0MF-3QX9'),null);
  const booked = await call({email:'kurz@example.invalid',id,terms:'reservation-only-test',seat:'9-1'});
  assert.equal(booked.status,201);
  assert.equal((await booked.json()).html.split(id).length,3);
  assert.equal((await call({id:id.toLowerCase(),cancel:true})).status,400);
  const taken = () => db.prepare("SELECT count(*) AS n FROM bookings WHERE seat='9-1'").get().n;
  await call({id:id==='AAAA-AAAA'?'BBBB-BBBB':'AAAA-AAAA',cancel:true});
  assert.equal(taken(),1);
  assert.equal((await call({id,cancel:true})).status,200);
  assert.equal(taken(),0);
}
// Bereichswahl: eigene Obergrenze je Bereich, ohne Tisch und Stuhl
{
  const show = '2026-10-02';
  const area = (zone,n,rest='') => ({email:crypto.randomUUID()+'@example.invalid',id:crypto.randomUUID(),terms:'reservation-only-test',seat:null,seats:Array(n).fill(null),note:'Wünsche: Bereich '+zone+rest});
  const zones = async () => (await (await call(undefined,show)).json()).zones;
  const first = area('Empore 2',10,'; mit Gabi Roth | Torte');
  const answer = await call(first,show);
  assert.equal(answer.status,201);
  assert.match((await answer.json()).html,/10 Karten auf der Empore 2 für Sie vorgemerkt/);
  assert.equal((await zones())['Empore 2'],18);
  assert.equal((await call(area('Empore 2',10),show)).status,201);
  assert.equal((await call(area('Empore 2',9),show)).status,409);
  // Zwei gleichzeitige Anfragen auf die letzten acht Plätze
  assert.deepEqual((await Promise.all([call(area('Empore 2',8),show),call(area('Empore 2',8),show)])).map(r=>r.status).sort(),[201,409]);
  assert.deepEqual(await zones(),{'Parkett':40,'Empore 1':40,'Empore 2':0,'Empore 3':28});
  // Feste Stühle und Bereiche zählen gemeinsam, ein Hinweistext zählt nicht als Bereich
  const chair = {email:'a@example.invalid',id:crypto.randomUUID(),terms:'reservation-only-test',seat:'11-1'};
  assert.equal((await call(chair,show)).status,409);
  assert.equal((await call({...chair,note:'Wünsche: Bereich Parkett'},show)).status,400);
  assert.equal((await call({...area('Parkett',1),note:'"note":"Wünsche: Bereich Empore 3'},show)).status,201);
  assert.equal((await zones())['Empore 3'],28);
  // Tickets ohne Bereich verringern den ganzen Saal
  for (let i=0;i<10;i++) assert.equal((await call({...area('',10),note:''},show)).status,201);
  assert.deepEqual(await zones(),{'Parkett':7,'Empore 1':7,'Empore 2':0,'Empore 3':7});
  assert.equal((await call({id:first.id,cancel:true},show)).status,200);
  assert.equal((await zones())['Empore 2'],10);
  db.exec("DELETE FROM bookings WHERE show_id='"+show+"'");
}
const ticket = seat => ({email:crypto.randomUUID()+'@example.invalid',id:crypto.randomUUID(),terms:'reservation-only-test',name:'<Test>',seat});
const t = ticket('4-6');
assert.equal((await call({...t,terms:null})).status,400);
for (const email of [undefined,'','keine-adresse']) assert.equal((await call({...t,email})).status,400);
assert.equal((await call(t,'2026-09-28')).status,400);
assert.equal((await call(ticket('11-8'))).status,400);
const result = await (await call(t)).json();
assert.equal(result.mail,'failed'); // ohne eingerichteten Versand bleibt die Buchung gültig
assert.match(result.html,/images\/kabaeuske.png/);
assert.match(result.html,/<img src="[^"]*images\/mail-kopf\.jpg"/);
assert.doesNotMatch(result.html,/url\(|background="/); // GMX verwirft die Größe von Hintergrundbildern
assert.match(result.html,/EINTRITT FÜR 1<[\s\S]*DATUM<.*>(So|Mo|Di|Mi|Do|Fr|Sa)\. \d\d\.\d\d\.2026<.*BEGINN<.*Uhr<[\s\S]*>PERSON<[\s\S]*>1<[\s\S]*>12,00 €</);
assert.match(result.html,/24 Stunden/);
assert.match(result.html,/Tisch 4 · Platz 6/);
assert.match(result.html,/Ihre Reservierung ist verbindlich/);
assert.doesNotMatch(result.html,/Test&gt;/);
assert.match(result.html,/Testgast [A-F0-9]{8}/);
assert.equal((await call(t)).status,201);
assert.equal((await call(ticket(t.seat))).status,409);
assert.equal((await call(ticket(t.seat),'2026-09-26')).status,201);
assert.deepEqual(await (await call()).json(),{groups:true,maxGroup:10,shortCodes:true,free:135,zones:{'Parkett':39,'Empore 1':40,'Empore 2':28,'Empore 3':28},mail:false,captcha:null,taken:['4-6']});
assert.equal((await call(undefined,undefined,'wrong')).status,403);
assert.equal((await call(undefined,undefined,env.BOOKING_SHEET)).status,200);
assert.equal((await worker.fetch(new Request('https://example.test/admin?show=2026-09-25'),{...env,BOOKING_ADMIN:undefined,BOOKING_SHEET:undefined})).status,403);
const adminRow = (await (await call(undefined,undefined,env.BOOKING_ADMIN)).json())[0];
assert.notEqual(adminRow.id,t.id);
assert.match(adminRow.name,/^Testgast [A-F0-9]{8}$/);
assert.notEqual(db.prepare('SELECT id FROM bookings LIMIT 1').get().id,t.id);
const group = (seats,note='') => ({...ticket(seats[0]),seats,note});
const named = {...group(['8-1','8-2']),booker:'Jörg Müller',names:['Aïcha O’Neil','Eva-Maria Weiß']};
for (const bad of [null, 8, '', '  ', 'a'.repeat(71),' =SUM(A1)', '+Peter', '@Anna', '-2','<b>Eva</b>', 'Eva\nMeier']) {
  assert.equal((await call({...named,booker:bad})).status,400);
  assert.equal((await call({...named,names:['Paul',bad]})).status,400);
}
for (const mismatch of [{names:undefined},{booker:undefined},{names:['Paul']}]) {
  assert.equal((await call({...named,...mismatch})).status,400);
}
assert.equal((await call(named)).status,201);
assert.equal((await (await call(named)).json()).mail,'duplicate');
assert.equal((await call({...named,booker:'Monika'})).status,409);
assert.equal((await call({...named,names:[...named.names].reverse()})).status,409);
const guests = (await (await call(undefined,undefined,env.BOOKING_ADMIN)).json()).filter(r=>r.group);
assert.deepEqual(guests.map(r=>r.name),named.names);
assert.deepEqual(guests.map(r=>r.seat),named.seats);
assert.ok(guests.every(r=>r.booker === named.booker));
assert.doesNotMatch(await (await call()).text(),/Müller|Weiß/);
await call({id:named.id,cancel:true});
for (const seats of [[],[null,'1-2'],['1-2','1-2'],Array(11).fill(null),['18-8']]) {
  assert.equal((await call(group(seats))).status,400);
}
assert.equal((await call(group([null],'a'.repeat(181)))).status,400);
assert.equal((await call(group(['1-1','4-6']))).status,409);
// Zehn Personen in fester Reihenfolge, auch bei einer Wiederholung
const ten = {...group(Array.from({length:10},(_,i)=>i<8?'6-'+(i+1):'7-'+(i-7))),booker:'Jörg Müller',names:[...'ABCDEFGHIJ'].map(c=>'Gast '+c)};
const beforeTen = (await (await call()).json());
assert.equal(beforeTen.maxGroup,10);
assert.equal((await call(ten)).status,201);
assert.equal((await (await call(ten)).json()).mail,'duplicate');
assert.equal((await (await call()).json()).free,beforeTen.free-10);
assert.deepEqual((await (await call(undefined,undefined,env.BOOKING_ADMIN)).json()).filter(r=>r.booker===ten.booker).map(r=>r.name),ten.names);
await call({id:ten.id,cancel:true});
assert.equal((await (await call()).json()).free,beforeTen.free);
const groupTicket = group(['1-1','1-2'],'Zusammen sitzen');
const competing = group(['1-2','1-3']);
const responses = await Promise.all([call(groupTicket), call(competing)]);
assert.deepEqual(responses.map(r=>r.status).sort(),[201,409]);
const winner = responses[0].status === 201 ? groupTicket : competing;
assert.equal((await (await call(winner)).json()).mail,'duplicate');
assert.equal((await call({...winner,note:'Anderer Wunsch'})).status,409);
assert.equal((await (await call()).json()).free,133);
const party = (await (await call(undefined,undefined,env.BOOKING_ADMIN)).json()).filter(row=>row.group);
assert.equal(party.length,2);
assert.equal(party[0].group,party[1].group);
assert.deepEqual(party.map(row=>row.seat),winner.seats);
assert.equal(party[0].note,winner.note);
await call({id:winner.id,cancel:true},'2026-09-26');
assert.equal((await (await call()).json()).free,133);
Date.now = () => limit+1;
assert.equal((await call({id:winner.id,cancel:true})).status,403);
assert.equal((await (await call()).json()).free,133);
Date.now = () => limit;
assert.equal((await call({id:winner.id,cancel:true})).status,200);
assert.equal((await (await call()).json()).free,135);
const flexible = group(Array(8).fill(null),'Am Gang');
assert.equal((await call(flexible)).status,201);
assert.equal((await (await call(flexible)).json()).mail,'duplicate');
assert.equal((await (await call()).json()).free,127);
for (let i=0;i<126;i++) assert.equal((await call(ticket(null))).status,201);
assert.equal((await call(group([null,null]))).status,409);
assert.equal((await call(ticket(null))).status,201);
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
assert.doesNotMatch(JSON.stringify(db.prepare('SELECT * FROM bookings').all()),/guest@example.invalid/);
Date.now = realNow;
db.close();
console.log('Buchungen, Bestätigung, Kapazität und Zugriffsrechte geprüft.');

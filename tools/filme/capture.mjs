import {spawn} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import {chrome,sleep} from './cdp.mjs';
// Der Tischplaner liegt als eigenes Projekt im Ordner daneben.
const plan=process.argv[2]+'/../kabaeuske-tischplaner', repo=process.argv[2], out=process.argv[3], part=+process.argv[4];mkdirSync(out,{recursive:true});
const require=createRequire(plan+'/tools/test.mjs');
const XLSX=require('xlsx'),P=require('../js/parse.js'),K=require('../js/gaesteliste.js');
const srv=spawn('node',[repo+'/tools/serve.mjs','--test'],{env:{...process.env,PORT:String(5190+part)},stdio:'ignore'});
await sleep(1500);
const U='http://localhost:'+(5190+part), SHOW='2026-10-10';
const c=await chrome(9340+part,out+'/../prof'+part);
const meta={};
try {
  await c.send('Page.addScriptToEvaluateOnNewDocument',{source:`{
    const shift=new Date('2026-09-01T10:00:00').getTime()-Date.now(), D=Date;
    window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+shift);}static now(){return D.now()+shift;}};
    const f=window.fetch;window.fetch=async(u,o)=>{const r=await f(u,o);if(!String(u).includes('/tickets')||!r.ok)return r;const d=await r.json();
      if(o?.method==='POST'){d.mail='queued';window.__html=d.html;}else d.mail=true;return new Response(JSON.stringify(d),{status:200,headers:{'Content-Type':'application/json'}});};
    window.confirm=()=>true;}`});
  // Beispielbuchungen aus der fiktiven Gästeliste
  const guests=P.readWorkbook(XLSX.readFile(plan+'/vorlage/Kabaeuske_Gaesteliste_Beispiel.xlsx'),XLSX).guests;
  const groups=new Map();
  guests.forEach((g,i)=>{const k=g.gruppe||'S'+i;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(g);});
  const list=[...groups.values()].filter(g=>g.length<=8);
  const post=async(g,seats,wish={})=>{
    const names=g.map(x=>x.vorname+' '+x.nachname);
    const r=await fetch(U+'/tickets?show='+SHOW,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:crypto.randomUUID(),email:'test@example.com',booker:names[0],names,terms:'reservation-only-test',seat:seats?seats[0]:null,seats:seats||names.map(()=>null),note:K.packNote(wish,'')})});
    if(!r.ok) console.log('seed',r.status,names[0]);
    return r.ok;
  };
  const fixedAt=['1-1','2-3','4-1','8-5','9-1','12-1','16-2','14-1','6-2'];
  let k=0;
  const big=list.filter(g=>g.length>1), rest=[];
  for(const g of big) {
    if(k<fixedAt.length && g.length<=4) {const [t,n]=fixedAt[k++].split('-').map(Number);await post(g,g.map((_,i)=>t+'-'+(n+i)));}
    else rest.push(g);
  }
  let img=0;
  async function snap(name,targets={}) {
    const rects=await c.ev(`const o={};for(const [k,s] of Object.entries(${JSON.stringify(targets)})){const e=typeof s==='string'&&s.startsWith('js:')?eval(s.slice(3)):document.querySelector(s);if(!e){o[k]=null;continue;}const r=e.getBoundingClientRect();o[k]=[r.left,r.top,r.width,r.height].map(Math.round);}return o;`);
    writeFileSync(`${out}/${name}.png`,await c.shot());
    meta[name]=rects;
    const miss=Object.entries(rects).filter(([,v])=>!v).map(([k])=>k);
    if(miss.length) console.log(name,'fehlt',miss.join());
    img++;
  }
  const type=(sel,text)=>c.ev(`const e=document.querySelector(${JSON.stringify(sel)});e.value=${JSON.stringify(text)};e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));`);
  const typed=async(prefix,sel,text,targets,n=5)=>{for(let i=1;i<=n;i++){await type(sel,text.slice(0,Math.round(text.length*i/n)));await snap(prefix+i,targets);}};
  const pick=(sel,v)=>type(sel,v);
  const click=async(sel,wait=500)=>{await c.ev(`(${sel.startsWith('js:')?sel.slice(3):`document.querySelector(${JSON.stringify(sel)})`}).click();`);await sleep(wait);};
  const see=(sel,block='center')=>c.ev(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({block:'${block}'});`);
  const T1={show:'#performance',free:'#available',qty:'#quantity',fixed:"js:document.querySelectorAll('.choices label')[0]",later:"js:document.querySelectorAll('.choices label')[1]",next:'#submit-ticket',sum:'.ticket'};

  const T4={booker:'#booker',email:'#email',g1:'#guest-names label:nth-child(1) input',g2:'#guest-names label:nth-child(2) input',finish:'#finish',total:'#checkout-total',names:'#guest-names'};
  const mailShot=async(name,h)=>{
    await c.send('Emulation.setDeviceMetricsOverride',{width:640,height:900,deviceScaleFactor:2,mobile:false});
    for(const [f,t] of [['kabaeuske.png','png'],['mail-saal.jpg','jpeg']]) h=h.replaceAll('https://alexanderleusch.github.io/kabaeuske/images/'+f,'data:image/'+t+';base64,'+readFileSync(repo+'/images/'+f).toString('base64'));
    const {frameTree}=await c.send('Page.getFrameTree');await c.send('Page.setDocumentContent',{frameId:frameTree.frame.id,html:h});
    await sleep(1500);await snap(name,{});
    await c.send('Emulation.setDeviceMetricsOverride',{width:1280,height:860,deviceScaleFactor:1.5,mobile:false});
  };
  // Film 1
  if(part===1){
  await c.go(U+'/');await sleep(800);
  await snap('a1',T1);
  await c.ev(`document.querySelector('.stepper').scrollIntoView({block:'start'});window.scrollBy(0,-95)`);
  await snap('a2',T1);
  await pick('#performance',SHOW);await sleep(700);await snap('a3',T1);
  await pick('#quantity','2');await snap('a4',T1);
  await click('#submit-ticket',7000);
  await c.ev(`document.querySelector('.hall').scrollIntoView({block:'center'});`);await sleep(500);
  const pin=(a)=>`js:document.querySelector('[data-pin="${a}"]')`;
  const T2={hall:'.hall',t7:pin('7-0'),sum:'.ticket',next:'#submit-ticket',view:"js:[...document.querySelectorAll('.hall button')].find(b=>/Bühnenblick/.test(b.textContent))"};
  await snap('b1',T2);
  await click(pin('7-0'),1200);
  const T3={...T2,s2:pin('7-2'),s3:pin('7-3'),t7:'.hall'};
  await snap('b2',T3);
  await click(pin('7-2'),500);await snap('b3',T3);
  await click(pin('7-3'),500);await snap('b4',T3);
  await click(T2.view,1200);await snap('b5',{hall:'.hall',next:'#submit-ticket',sum:'.ticket',view:T2.view});
  await click('#submit-ticket',700);
  await see('#email');await sleep(300);
  await snap('c1',T4);
  await typed('c2_','#booker','Anna Muster',T4);
  await typed('c3_','#email','anna@example.com',T4);
  await typed('c4_','#guest-names label:nth-child(2) input','Ben Muster',T4);
  await see('#finish');await sleep(300);await snap('c5',T4);
  await click('#finish',1500);
  await c.ev('window.scrollTo(0,0)');await sleep(300);
  await snap('d1',{box:'#receipt',code:'#booking-id',save:'#download',mail:'#delivery'});
  const html=await c.ev(`return window.__html;`);
  await c.go('about:blank');await mailShot('mail1',html);

  }
  // Film 2
  if(part===2){
  await c.go(U+'/?2');await sleep(500);
  await c.ev(`document.querySelector('.stepper').scrollIntoView({block:'start'});window.scrollBy(0,-95)`);
  await pick('#performance',SHOW);await sleep(700);await pick('#quantity','3');
  await snap('e1',T1);
  await click("js:document.querySelectorAll('[name=choice]')[1]",300);await snap('e2',T1);
  await click('#submit-ticket',700);
  const T5={...T4,g3:'#guest-names label:nth-child(3) input',with:'#with',club:'#club',zone:'#zone',edge:'#edge',wishes:'#wishes',step:'#step-free'};
  await see('#booker');await sleep(300);await snap('f1',T5);
  await type('#booker','Clara Beispiel');await type('#email','clara@example.com');await snap('f2',T5);
  await see('#guest-names');await sleep(200);await snap('f3',T5);
  await type('#guest-names label:nth-child(2) input','David Beispiel');await type('#guest-names label:nth-child(3) input','Emma Beispiel');await snap('f4',T5);
  await see('#club');await sleep(300);await snap('g1',T5);
  await typed('g2_','#with','Familie Becker',T5);
  await pick('#zone','vorne');await snap('g3',T5);
  await see('#finish');await sleep(200);await snap('g4',T5);
  await click('#finish',1500);await c.ev('window.scrollTo(0,0)');await sleep(300);
  await snap('h1',{box:'#receipt',code:'#booking-id',save:'#download',mail:'#delivery',text:'#confirmation'});
  const html2=await c.ev(`return window.__html;`);
  await c.go('about:blank');await mailShot('mail2',html2);

  }
  if(part===3){
  // Film 3 und Schluss von Film 2: Tischplaner
  const wishes=[{mit:['Familie Schmitz']},{bereich:'vorne'},{bereich:'hinten'},{mit:['Familie Hoffmann'],bereich:'empore'},{rand:true},{stufenlos:true}];
  let w=0;for(const g of rest) await post(g,null,wishes[w++]||{});
  for(const g of list.filter(g=>g.length===1).slice(0,16)) await post(g,null,{});
  await c.go(U+'/kabaeuske-tischplaner/');
  await click('#login',400);await type('#secret','test');await click('#auth button',1500);
  await click('[data-view=saal]',1200);
  await pick('#performance',SHOW);await sleep(2500);
  await c.ev('window.scrollTo(0,0)');
  await snap('p1',{show:'#performance',imp:'#import',room:'.room-wrap',side:'#sidebar',status:'#plan-status',run:'#btn-run'});
  await click('#import',6000);
  await c.ev('window.scrollTo(0,0)');await snap('p2',{room:'.room-wrap',side:'#sidebar',kpi:'#saal-kpis',status:'#plan-status',run:'#btn-run',exp:'#btn-export',print:'#btn-print'});
  await see('#saal');await sleep(300);await snap('p3',{room:'.room-wrap',side:'#sidebar',kpi:'#saal-kpis'});
  }
  writeFileSync(out+'/meta'+part+'.json',JSON.stringify(meta));
  console.log('fertig',img,c.logs.slice(0,5));
} finally {await c.close();srv.kill();}

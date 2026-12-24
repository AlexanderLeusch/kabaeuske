import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
// Rechnet mit dem Verfahren aus dem Projekt kabaeuske-tischplaner im Ordner daneben.
const repo=process.argv[2]+'/../kabaeuske-tischplaner', out=process.argv[3];
const require=createRequire(repo+'/tools/test.mjs');
const XLSX=require('xlsx'),P=require('../js/parse.js'),A=require('../js/allocate.js');
const d=P.readWorkbook(XLSX.readFile(repo+'/vorlage/Kabaeuske_Gaesteliste_Beispiel.xlsx'),XLSX);
const prefs=P.analyze(d.guests);
let src=readFileSync(repo+'/js/allocate.js','utf8').replace(/\r\n/g,'\n');
const sub=(a,b)=>{if(src.split(a).length!==2)throw Error(a);src=src.replace(a,()=>b);};
sub("    return { tableOf, occ };\n  }","    globalThis.__g.push(order.map(u=>[u,tableOf[m.units[u].members[0]]]));\n    return { tableOf, occ };\n  }");
sub("best = score; bestTO = Int32Array.from(tableOf); }","best = score; bestTO = Int32Array.from(tableOf); globalThis.__r.at(-1).push([it,best,m.units.map(u=>tableOf[u.members[0]])]); }");
sub("const T0 = 25,","globalThis.__r.push([[0,best,m.units.map(u=>tableOf[u.members[0]])]]); const T0 = 25,");
globalThis.__g=[];globalThis.__r=[];
const mod={exports:{}};new Function('module',src)(mod);
const B=mod.exports,res=await B.allocate(d.guests,prefs,d.tables,{seed:42});
const ref=await A.allocate(d.guests,prefs,d.tables,{seed:42});
const m=B.buildModel(d.guests,prefs,d.tables);
const runs=__r.map(r=>r.at(-1)[1]), bi=runs.indexOf(Math.max(...runs)), run=__r[bi];
const st=t=>{const a={};d.guests.forEach((g,i)=>a[g.id]=d.tables[t[m.unitOf[i]]].id);const e=A.evaluate(d.guests,prefs,d.tables,a);return {pct:e.wishPct,zone:e.zonePct,conf:e.conflicts,met:e.wishMet,total:e.wishTotal,over:e.overfull.length};};
const keep=[];const N=16;for(let i=0;i<N;i++){const target=run[0][1]+(run.at(-1)[1]-run[0][1])*i/(N-1);const s=run.find(r=>r[1]>=target-1e-6);if(keep.at(-1)?.it!==s[0]) keep.push({it:s[0],score:s[1],tables:s[2],...st(s[2])});}
const data={same:JSON.stringify(ref.assign)===JSON.stringify(res.assign),units:m.units.map(u=>({n:u.members.length,fixed:u.fixed,names:u.members.map(i=>d.guests[i].vorname+' '+d.guests[i].nachname),group:d.guests[u.members[0]].gruppe,praef:u.members.map(i=>d.guests[i].praef).filter(Boolean)})),tables:d.tables.map(t=>({nr:t.nr,cap:t.cap})),greedy:__g[bi],runs,best:bi,keep,guests:d.guests.length,wishes:st(run.at(-1)[2])};
writeFileSync(out+'/trace.json',JSON.stringify(data));
console.log(data.same,runs.map(r=>r.toFixed(1)),bi,data.units.length,run.length,keep.map(k=>[k.it,k.score.toFixed(0),k.pct,k.zone,k.conf,k.over].join('/')).join('  '));
console.log(JSON.stringify(data.units.filter(u=>u.praef.length).slice(0,30).map(u=>[u.names[0],u.n,u.praef])));

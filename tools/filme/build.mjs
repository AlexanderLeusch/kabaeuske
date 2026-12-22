import {chrome} from './cdp.mjs';import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs';
const [,,repo,name,mode,...times]=process.argv,dir=process.cwd();
const c=await chrome(9360+['mit','ohne','zuteilung'].indexOf(name),dir+'/profb-'+name,{w:800,h:600,scale:1});
try{
  const b64=f=>readFileSync(f).toString('base64');
  await c.go('http://localhost:5174/impressum.html');
  const run=code=>c.send('Runtime.evaluate',{expression:code}).then(r=>{if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);});
  await run(readFileSync('engine.js','utf8'));await run(readFileSync('films.js','utf8'));
  const meta=Object.assign({},...[1,2,3].map(i=>JSON.parse(readFileSync(`shots/meta${i}.json`))));
  await run(`Object.assign(META,${JSON.stringify(meta)});{const [x,y]=META.g3.step;META.g3.stepRow=[x-6,y-8,290,32];}TR=${readFileSync('trace.json','utf8')};plan(FILMS.${name});`);
  for(const [fam,w,f] of [['Lato',400,'lato-latin-400-normal'],['Lato',700,'lato-latin-700-normal'],['Raleway',700,'raleway-latin-700-normal']])
    await c.ev(`const b=Uint8Array.from(atob('${b64(repo+'/fonts/'+f+'.woff2')}'),x=>x.charCodeAt(0));const f=new FontFace('${fam}',b,{weight:'${w}'});await f.load();document.fonts.add(f);`);
  const need=await c.ev(`return [...new Set(FILMS.${name}.scenes.flatMap(s=>[...(s.shots||[]).map(x=>x[1]),...(s.mail?[s.mail[1]]:[])]))];`);
  for(const n of ['logo',...need]) await c.ev(`img['${n}']=await createImageBitmap(new Blob([Uint8Array.from(atob('${b64(n==='logo'?repo+'/images/kabaeuske.png':'shots/'+n+'.png')}'),x=>x.charCodeAt(0))]));`);
  if(mode==='still'){
    const list=times.length?times.map(Number):await c.ev(`const f=FILMS.${name};return [1.2,2.9,...f.scenes.flatMap(s=>[s.start+s.dur*.45,s.start+s.dur*.93]),f.total-1];`);
    const d=await c.ev(`const s=document.createElement('canvas');const L=${JSON.stringify(list)};const n=4;s.width=n*640;s.height=Math.ceil(L.length/n)*360;const x=s.getContext('2d');x.imageSmoothingQuality='high';L.forEach((t,i)=>{render(FILMS.${name},t);x.drawImage(cv,(i%n)*640,Math.floor(i/n)*360,640,360);});return s.toDataURL('image/jpeg',.88).split(',')[1];`);
    writeFileSync(`still-${name}.jpg`,Buffer.from(d,'base64'));
  }else if(mode==='poster'){
    writeFileSync(times[1],Buffer.from(await c.ev(`render(FILMS.${name},${times[0]});const s=document.createElement('canvas');s.width=1280;s.height=720;const x=s.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(cv,0,0,1280,720);return s.toDataURL('image/jpeg',.85).split(',')[1];`),'base64'));
  }else{
    const t0=Date.now();
    const len=await c.ev(`window.__v=await encode(FILMS.${name});return __v.length;`);
    const parts=[];const N=3e6;for(let i=0;i<len;i+=N)parts.push(Buffer.from(await c.ev(`const p=__v.subarray(${i},${i+N});let s='';for(let k=0;k<p.length;k+=32768)s+=String.fromCharCode(...p.subarray(k,k+32768));return btoa(s);`),'base64'));
    writeFileSync(times[0],Buffer.concat(parts));console.log(name,JSON.stringify(await c.ev(`return FILMS.${name}.check;`)),(len/1e6).toFixed(1)+' MB',await c.ev(`return FILMS.${name}.total;`)+' s',((Date.now()-t0)/1000).toFixed(0)+' s Rechenzeit');
  }
}finally{await c.close();}

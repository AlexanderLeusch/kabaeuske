// Zeichnet die Erklärfilme auf eine Leinwand und schreibt sie als MP4 (H.264).
const W=1920,H=1080,FPS=30;
const PX=610,PY=112,PW=1240,PH=833; // Fenster rechts
const C={deep:'#2f1129',plum:'#6e2f5c',lila:'#96467e',gold:'#f3d9b4',pale:'#f7f0f5',ink:'#2e2229',mute:'#75636e',ok:'#2f8f5b',bad:'#b9303f',line:'#e6dbe3'};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
const cv=document.createElement('canvas');cv.width=W;cv.height=H;
const g=cv.getContext('2d',{willReadFrequently:false});
const img={};
function rr(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}
function font(size,weight=400,fam='Lato'){g.font=`${weight} ${size}px ${fam}, sans-serif`;}
function wrap(text,w){
  const out=[];
  for(const para of text.split('\n')){let line='';
    for(const word of para.split(' ')){const t=line?line+' '+word:word;if(g.measureText(t).width>w&&line){out.push(line);line=word;}else line=t;}
    out.push(line);}
  return out;
}
function lines(text,x,y,w,lh){const l=wrap(text,w);l.forEach((s,i)=>g.fillText(s,x,y+i*lh));return y+l.length*lh;}
// Vorhang: open 0 = zu, 1 = offen
function curtain(open){
  if(open>=1)return;
  const half=(W/2+30)*(1-open);
  for(const s of [0,1]){
    g.save();
    if(s){g.translate(W,0);g.scale(-1,1);}
    const n=15;
    for(let i=0;i<n;i++){
      const w=half/n,x=i*w,gr=g.createLinearGradient(x,0,x+w,0);
      gr.addColorStop(0,'#6b2c78');gr.addColorStop(.35,'#b374c4');gr.addColorStop(.6,'#9b57ad');gr.addColorStop(1,'#5a2166');
      g.fillStyle=gr;g.fillRect(x-.5,0,w+1,H);
    }
    const sh=g.createLinearGradient(half-40,0,half+26,0);sh.addColorStop(0,'#1c071f00');sh.addColorStop(.6,'#1c071f88');sh.addColorStop(1,'#1c071f00');
    g.fillStyle=sh;g.fillRect(half-40,0,66,H);
    g.restore();
  }
  const top=g.createLinearGradient(0,0,0,H);top.addColorStop(0,'#1c071f66');top.addColorStop(.3,'#1c071f00');top.addColorStop(1,'#1c071f55');
  g.save();g.beginPath();g.rect(0,0,half,H);g.rect(W-half,0,half,H);g.clip();g.fillStyle=top;g.fillRect(0,0,W,H);g.restore();
}
function plate(film,a){
  g.save();g.globalAlpha=a;
  rr(410,250,1100,560,36);g.fillStyle='#2f1129f2';g.fill();g.strokeStyle='#f3d9b4';g.lineWidth=3;g.stroke();
  g.fillStyle='#fff';rr(835,285,250,150,20);g.fill();
  const im=img.logo,k=Math.min(230/im.width,136/im.height);g.drawImage(im,960-im.width*k/2,360-im.height*k/2,im.width*k,im.height*k);
  g.textAlign='center';g.fillStyle=C.gold;font(26,700);g.letterSpacing='4px';g.fillText(film.kicker.toUpperCase(),960,500);g.letterSpacing='0px';
  g.fillStyle='#fff';font(66,700,'Raleway');let y=585;for(const l of wrap(film.title,1000)){g.fillText(l,960,y);y+=76;}
  font(32);g.fillStyle='#ecd9e6';lines(film.sub,960,y+4,960,44);
  g.textAlign='left';g.restore();
}
const pt=r=>[r[0]+r[2]/2,r[1]+r[3]/2];
let META={};
const rect=ref=>{if(Array.isArray(ref))return ref;const [a,b]=ref.split('.');const r=META[a]?.[b];if(!r)throw Error('Ziel fehlt: '+ref);return r;};
// Ausschnitt der Seite, der ein Ziel mit Rand zeigt
function view(ref){
  if(!ref)return [0,0,1280];
  let [x,y,w,h]=rect(ref);
  const vw=clamp(Math.max(w*1.35,(h*1.45)*1280/860,700),700,1280),vh=vw*860/1280;
  return [clamp(x+w/2-vw/2,0,1280-vw),clamp(y+h/2-vh/2,0,860-vh),vw];
}
function at(keys,t,interp,span=.8){
  let cur=keys[0][1];
  for(let i=1;i<keys.length;i++){if(t<keys[i][0])break;const k=ease((t-keys[i][0])/span);cur=k>=1?keys[i][1]:interp(cur,keys[i][1],k);}
  return cur;
}
const arr=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
function frameBox(title){
  g.save();g.shadowColor='#3d193433';g.shadowBlur=44;g.shadowOffsetY=14;g.fillStyle='#fff';rr(PX,PY,PW,PH,22);g.fill();g.restore();
}
function screen(s,t){
  frameBox();
  g.save();rr(PX,PY,PW,PH,22);g.clip();
  const v=at(s.cam.map(([a,r])=>[a,view(r)]),t,arr,.9),k=PW/v[2];
  const X=x=>PX+(x-v[0])*k,Y=y=>PY+(y-v[1])*k;
  let i=0;while(i+1<s.shots.length&&t>=s.shots[i+1][0])i++;
  const draw=(n,a)=>{const im=img[n];g.globalAlpha=a;g.drawImage(im,X(0),Y(0),1280*k,860*k);g.globalAlpha=1;};
  const fade=s.shots[i][2]??.25,f=i?clamp((t-s.shots[i][0])/fade):1;
  if(f<1)draw(s.shots[i-1][1],1);
  draw(s.shots[i][1],f);
  for(const [a,b,ref] of s.ring||[])if(t>a&&t<b){
    const [x,y,w,h]=rect(ref),al=Math.min(clamp((t-a)/.3),clamp((b-t)/.3)),p=7+2*Math.sin(t*4);
    g.globalAlpha=al;g.strokeStyle='#f0a93b';g.lineWidth=6;rr(X(x)-p,Y(y)-p,w*k+2*p,h*k+2*p,16);g.stroke();g.globalAlpha=1;
  }
  if(s.cur){
    const p=at(s.cur.map(c=>[c[0],Array.isArray(c[1])&&c[1].length===2?c[1]:pt(rect(c[1]))]),t,arr,.8);
    const [cx,cy]=[X(p[0]),Y(p[1])];
    for(const c of s.click||[]){const d=t-c;if(d>0&&d<.55){g.globalAlpha=1-d/.55;g.strokeStyle='#d1428c';g.lineWidth=7;g.beginPath();g.arc(cx,cy,12+d*80,0,7);g.stroke();g.globalAlpha=1;}}
    const press=(s.click||[]).some(c=>t>c-.12&&t<c+.12)?.86:1;
    g.save();g.translate(cx,cy);g.scale(1.9*press,1.9*press);g.shadowColor='#0006';g.shadowBlur=8;g.shadowOffsetY=3;
    g.beginPath();g.moveTo(0,0);g.lineTo(0,20);g.lineTo(5,15.5);g.lineTo(8.6,23);g.lineTo(12,21.4);g.lineTo(8.5,14.2);g.lineTo(15,14);g.closePath();
    g.fillStyle='#2f1129';g.fill();g.shadowColor='transparent';g.strokeStyle='#fff';g.lineWidth=1.6;g.stroke();g.restore();
  }
  if(s.mail){
    const a=ease((t-s.mail[0])/.6);
    if(a>0){g.fillStyle=`rgba(47,17,41,${.55*a})`;g.fillRect(PX,PY,PW,PH);
      const im=img[s.mail[1]],w=560,h=w*im.height/im.width,x=PX+PW/2-w/2,y=PY+24+(1-a)*PH;
      g.save();g.shadowColor='#0008';g.shadowBlur=40;g.fillStyle='#fff';rr(x,y,w,h,18);g.fill();g.shadowColor='transparent';rr(x,y,w,h,18);g.clip();g.drawImage(im,x,y,w,h);g.restore();}
  }
  g.restore();
  g.strokeStyle='#d9c6d4';g.lineWidth=2;rr(PX,PY,PW,PH,22);g.stroke();
}
function side(film,s,t,steps){
  const a=ease(t/.5),dx=(1-a)*-24;
  g.save();g.globalAlpha=a;g.translate(dx,0);
  g.fillStyle=C.lila;g.beginPath();g.arc(116,196,46,0,7);g.fill();
  g.fillStyle='#fff';font(46,700);g.textAlign='center';g.fillText(String(s.step),116,212);g.textAlign='left';
  g.fillStyle=C.lila;font(24,700);g.letterSpacing='3px';g.fillText('SCHRITT '+s.step+' VON '+steps,184,205);g.letterSpacing='0px';
  g.fillStyle=C.deep;font(50,700,'Raleway');let y=lines(s.title,70,320,490,60);
  font(31);g.fillStyle=C.ink;y=lines(s.text,70,y+14,480,45);
  if(s.tip){const b=ease((t-(s.tipAt??1.6))/.5);g.globalAlpha=a*b;font(27);const l=wrap(s.tip,410),h=l.length*37+36;
    g.fillStyle='#f3e3ee';rr(70,y+4,480,h,16);g.fill();g.fillStyle=C.lila;rr(70,y+4,8,h,4);g.fill();g.fillStyle=C.plum;l.forEach((q,i)=>g.fillText(q,102,y+48+i*37));}
  g.restore();
}
function back(){
  const b=g.createLinearGradient(0,0,W,H);b.addColorStop(0,'#fbf7fa');b.addColorStop(1,'#efe2ec');g.fillStyle=b;g.fillRect(0,0,W,H);
  const n=48;for(let i=0;i<n;i++){const w=W/n,x=i*w,gr=g.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,'#7a3a89');gr.addColorStop(.45,'#b374c4');gr.addColorStop(1,'#6b2c78');g.fillStyle=gr;g.beginPath();g.moveTo(x,0);g.lineTo(x+w,0);g.lineTo(x+w,40);g.quadraticCurveTo(x+w/2,56,x,40);g.fill();}
}
const INTRO=3.6,OUTRO=6;
function plan(film){let t=INTRO;for(const s of film.scenes){s.start=t;t+=s.dur;}film.total=t+OUTRO;return film;}
function endCard(film,t){
  curtain(1-ease(t/1.2));
  const a=ease((t-.9)/.6);g.save();g.globalAlpha=a;
  rr(360,230,1200,600,36);g.fillStyle='#2f1129f5';g.fill();g.strokeStyle=C.gold;g.lineWidth=3;g.stroke();
  g.fillStyle=C.gold;font(26,700);g.letterSpacing='4px';g.fillText('KURZ GEFASST',440,320);g.letterSpacing='0px';
  let y=400;
  film.end.forEach((e,i)=>{const b=ease((t-1.2-i*.35)/.4);g.globalAlpha=a*b;g.strokeStyle='#e58abf';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(444,y-12);g.lineTo(456,y);g.lineTo(478,y-26);g.stroke();
    g.fillStyle='#fff';font(36);y=lines(e,510,y,970,48)+26;});
  g.globalAlpha=a;g.fillStyle='#ecd9e6';font(28);g.fillText('alexanderleusch.github.io/kabaeuske',440,775);g.restore();
}
function render(film,t){
  g.globalAlpha=1;g.textBaseline='alphabetic';g.textAlign='left';
  back();
  const steps=film.scenes.length,end=film.total-OUTRO;
  let s=film.scenes.findLast(q=>t>=q.start)||film.scenes[0];
  const local=Math.max(0,Math.min(t,end)-s.start);
  if(s.custom){frameBox();g.save();rr(PX,PY,PW,PH,22);g.clip();s.custom(local);g.restore();}else screen(s,local);
  side(film,s,t<INTRO?1:local,steps);
  g.fillStyle='#e1cfdc';rr(70,1004,1780,10,5);g.fill();g.fillStyle=C.lila;rr(70,1004,1780*clamp((t-INTRO)/(end-INTRO)),10,5);g.fill();
  if(t<INTRO+.2){curtain(ease((t-2.5)/1.1));plate(film,Math.min(ease((t+.4)/.6),1-ease((t-2.1)/.4)));}
  if(t>end)endCard(film,t-end);
}
// ---------- MP4 ----------
const u32=n=>[n>>>24&255,n>>>16&255,n>>>8&255,n&255],u16=n=>[n>>8&255,n&255],str=s=>[...s].map(c=>c.charCodeAt(0));
function box(type,...parts){const len=8+parts.reduce((a,p)=>a+p.length,0),o=new Uint8Array(len);o.set(u32(len));o.set(str(type),4);let i=8;for(const p of parts){o.set(p,i);i+=p.length;}return o;}
const full=(type,v,f,...p)=>box(type,[v,f>>16&255,f>>8&255,f&255],...p);
function mp4(samples,avcC){
  const ts=30000,d=1000,n=samples.length,dur=n*d,mdur=Math.round(n*1000/FPS),mat=[0x10000,0,0,0,0x10000,0,0,0,0x40000000].flatMap(u32);
  const size=samples.reduce((a,s)=>a+s.data.length,0);
  const table=(vals)=>{const o=new Uint8Array(vals.length*4);const v=new DataView(o.buffer);vals.forEach((x,i)=>v.setUint32(i*4,x));return o;};
  const make=off=>{
    const avc1=box('avc1',[0,0,0,0,0,0],u16(1),new Uint8Array(16),u16(W),u16(H),u32(0x480000),u32(0x480000),u32(0),u16(1),new Uint8Array(32),u16(24),[255,255],box('avcC',avcC),box('colr',str('nclx'),u16(1),u16(1),u16(1),[0]));
    const offs=[];let p=off;for(const s of samples){offs.push(p);p+=s.data.length;}
    const keys=samples.flatMap((s,i)=>s.key?[i+1]:[]);
    const stbl=box('stbl',full('stsd',0,0,u32(1),avc1),full('stts',0,0,u32(1),u32(n),u32(d)),full('stss',0,0,u32(keys.length),table(keys)),full('stsc',0,0,u32(1),u32(1),u32(1),u32(1)),full('stsz',0,0,u32(0),u32(n),table(samples.map(s=>s.data.length))),full('stco',0,0,u32(n),table(offs)));
    const minf=box('minf',full('vmhd',0,1,new Uint8Array(8)),box('dinf',full('dref',0,0,u32(1),full('url ',0,1))),stbl);
    const mdia=box('mdia',full('mdhd',0,0,u32(0),u32(0),u32(ts),u32(dur),u16(0x10a5),u16(0)),full('hdlr',0,0,u32(0),str('vide'),new Uint8Array(12),str('Video\0')),minf);
    const trak=box('trak',full('tkhd',0,3,u32(0),u32(0),u32(1),u32(0),u32(mdur),new Uint8Array(16),mat,u32(W<<16>>>0),u32(H<<16>>>0)),mdia);
    return box('moov',full('mvhd',0,0,u32(0),u32(0),u32(1000),u32(mdur),u32(0x10000),u16(0x100),new Uint8Array(10),mat,new Uint8Array(24),u32(2)),trak);
  };
  const ftyp=box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41'));
  const off=ftyp.length+make(0).length+8,moov=make(off);
  const o=new Uint8Array(off+size);o.set(ftyp);o.set(moov,ftyp.length);o.set(u32(size+8),off-8);o.set(str('mdat'),off-4);
  let p=off;for(const s of samples){o.set(s.data,p);p+=s.data.length;}
  return o;
}
async function encode(film,progress){
  const samples=[];let avcC,fail;
  const enc=new VideoEncoder({output:(c,m)=>{const data=new Uint8Array(c.byteLength);c.copyTo(data);if(m?.decoderConfig?.description)avcC=new Uint8Array(m.decoderConfig.description.slice(0));samples.push({data,key:c.type==='key'});},error:e=>{fail=e;}});
  enc.configure({codec:'avc1.640028',width:W,height:H,bitrate:2500000,bitrateMode:'variable',latencyMode:'quality',hardwareAcceleration:'prefer-software',framerate:FPS,avc:{format:'avc'}});
  const n=Math.round(film.total*FPS);
  for(let i=0;i<n;i++){
    render(film,i/FPS);
    const f=new VideoFrame(cv,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});
    enc.encode(f,{keyFrame:i%150===0});f.close();
    while(enc.encodeQueueSize>6)await new Promise(r=>setTimeout(r,1));
    if(fail)throw fail;
  }
  await enc.flush();
  if(samples.length!==n)throw Error('Bilder verloren: '+samples.length+' von '+n);
  film.check=await check(film,samples,avcC);
  return mp4(samples,avcC);
}
// Fertige Bilder wieder lesen und mit der Zeichnung vergleichen (mittlere und stärkste Abweichung je Bild)
async function check(film,samples,avcC){
  const wanted=new Set(),out=[];for(let i=20;i<samples.length;i+=97)wanted.add(i);
  const frames=[];let fail;
  const small=document.createElement('canvas');small.width=W;small.height=H;const x=small.getContext('2d',{willReadFrequently:true});
  const dec=new VideoDecoder({output:f=>{const i=Math.round(f.timestamp*FPS/1e6);if(wanted.has(i)){x.drawImage(f,0,0);const a=x.getImageData(PX,0,PW,H).data;render(film,i/FPS);x.drawImage(cv,0,0);const b=x.getImageData(PX,0,PW,H).data;let s=0,n=0,bad=0;for(let k=0;k<a.length;k+=16){const d=Math.abs(a[k+1]-b[k+1]);s+=d;n++;if(d>48)bad++;}out.push([i,+(s/n).toFixed(2),+(bad/n*100).toFixed(3)]);}f.close();},error:e=>{fail=e;}});
  dec.configure({codec:'avc1.640028',description:avcC,codedWidth:W,codedHeight:H});
  for(let i=0;i<samples.length;i++){dec.decode(new EncodedVideoChunk({type:samples[i].key?'key':'delta',timestamp:Math.round(i*1e6/FPS),data:samples[i].data}));while(dec.decodeQueueSize>8)await new Promise(r=>setTimeout(r,1));if(fail)throw fail;}
  await dec.flush();
  return {bilder:out.length,mittel:Math.max(...out.map(o=>o[1])),stark:Math.max(...out.map(o=>o[2])),schlechtestes:out.sort((a,b)=>b[2]-a[2])[0]};
}

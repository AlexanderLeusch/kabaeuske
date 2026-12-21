import * as T from '../vendor/three.module.min.js';

// Meter als Modellmaß. Die Bühne liegt auf der positiven Z-Achse.
export function buildRoom(scene, rows, repaint) {
  const box = new T.BoxGeometry(), round = new T.CylinderGeometry(.5,.5,1,32);
  const ball = new T.SphereGeometry(.5,10,7);
  const batches = new Map(), pose = new T.Object3D();
  const positions = [];
  let seed = 12;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function material(color, roughness=.76, map=null) {
    return new T.MeshStandardMaterial({color,roughness,map});
  }
  function grain(wood, repeatX, repeatY) {
    const canvas = document.createElement('canvas');
    canvas.width=canvas.height=256;
    const c=canvas.getContext('2d');
    c.fillStyle='#eee'; c.fillRect(0,0,256,256);
    for(let i=0;i<(wood?1300:20000);i++) {
      c.fillStyle='#351a0a';
      c.globalAlpha=random() * (wood ? .13 : .26);
      c.fillRect(random()*300-44,random()*256,wood?random()*94:2,wood?.8:2);
    }
    const tex=new T.CanvasTexture(canvas);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.repeat.set(repeatX,repeatY);
    tex.colorSpace=T.SRGBColorSpace;
    return tex;
  }
  const oak=material(0xbb7836,.36,grain(true,1,1));
  const golden=material(0xd99a51,.38,grain(true,1,1));
  const glass=material(0x5d1026,.16), signPink=material(0xe9418f,.7), curtain=material(0x85438f,.88);
  const walnut=material(0x754421,.43,grain(true,2,1));
  const glaze=material(0xe4c099,.26);
  const rim=material(0x584336,.24);
  const thread=material(0xe8c5e0,.82);
  const petal=new T.SphereGeometry(.5,7,5);
  const vase=new T.LatheGeometry([[0,0],[.038,0],[.046,.009],[.055,.084],[.039,.111],[.039,.126],[.044,.13],[.044,.135],[.034,.135],[.033,.125],[.032,.086]].map(([r,h])=>new T.Vector2(r,h)),24);
  const trim=new T.TorusGeometry(.472,.006,6,56);
  const beam=material(0xc38346,.65,grain(true,4,1));
  const carpet=material(0x928988,.94,grain(false,8,2));
  const black=material(0x302831,.4), steel=material(0x413539,.48);
  const wall=material(0xfff9e3), purple=material(0x712956), lilac=material(0xb688c2,.85,grain(false,1,1));
  const linen=material(0xdac59e), cream=material(0xffefd7);
  const pink=material(0xdf4287), green=material(0x567546);
  const led=new T.MeshBasicMaterial({color:0xb991ff});
  const lamp=new T.MeshBasicMaterial({color:0xfff0ce});
  const shadowCanvas=document.createElement('canvas');
  shadowCanvas.width=shadowCanvas.height=128;
  const ctx=shadowCanvas.getContext('2d'), fade=ctx.createRadialGradient(64,64,3,64,64,64);
  fade.addColorStop(0,'#1c091397');fade.addColorStop(.55,'#1c09133b');fade.addColorStop(1,'#1c091300');
  ctx.fillStyle=fade;ctx.fillRect(0,0,128,128);
  const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false});
  const plane=new T.PlaneGeometry();
  // Gleiche Bauteile in einem Zug zeichnen, auch bei 136 Stühlen.
  function part(mat,x,y,z,w,h,d,geo=box,ry=0,rx=0,rz=0) {
    const key=geo.uuid+mat.uuid;
    if(!batches.has(key)) batches.set(key,{geo,mat,matrices:[]});
    pose.position.set(x,y,z);pose.scale.set(w,h,d);
    pose.rotation.set(rx,ry,rz,'YXZ');pose.updateMatrix();
    batches.get(key).matrices.push(pose.matrix.clone());
  }
  // Kleine Beschriftungen wie Tischnummern und Stufenhinweise
  function label(lines,w,h,bg,fg,border) {
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const c=canvas.getContext('2d');
    c.fillStyle=border;c.fillRect(0,0,w,h);
    c.fillStyle=bg;c.fillRect(6,6,w-12,h-12);
    c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
    const size=Math.min(h/lines.length*.7,w/Math.max(...lines.map(l=>l.length))*1.5);
    c.font='bold '+size+'px Arial,sans-serif';
    lines.forEach((l,i)=>c.fillText(l,w/2,h*(i+.5)/lines.length+2,w-18));
    const tex=new T.CanvasTexture(canvas);
    tex.colorSpace=T.SRGBColorSpace;
    return new T.MeshStandardMaterial({map:tex,roughness:.8});
  }
  function shade(x,y,z,w,d) {part(shadow,x,y+.006,z,w,d,1,plane,0,-Math.PI/2);}
  const crown=new T.Shape();
  // Mittig erhöhte Rückenlehne mit flach auslaufenden Schultern.
  crown.moveTo(-.182,0); crown.lineTo(.182,0);
  crown.lineTo(.182,.068);
  crown.bezierCurveTo(.104,.068,.096,.126,0,.126);
  crown.bezierCurveTo(-.096,.126,-.104,.068,-.182,.068);
  crown.closePath();
  const topRail=new T.ExtrudeGeometry(crown,{depth:.021,bevelThickness:.004,bevelSize:.004,bevelSegments:2});
  const seatWood=material(0xd89948,.35,grain(true,2,2));
  // Sitz im Seitenprofil. Die vordere Kante läuft in einer Rundung nach unten.
  const pad=new T.Shape();
  pad.moveTo(.178,.452);
  pad.bezierCurveTo(.08,.449,-.03,.451,-.178,.461);
  pad.bezierCurveTo(-.218,.465,-.236,.453,-.236,.409);
  pad.lineTo(-.222,.409);
  pad.quadraticCurveTo(-.222,.45,-.18,.444);
  pad.lineTo(.178,.433);
  pad.closePath();
  const seatGeo=new T.ExtrudeGeometry(pad,{depth:.346,bevelThickness:.004,bevelSize:.003,bevelSegments:3});
  seatGeo.translate(0,0,-.173);
  seatGeo.rotateY(Math.PI/2);
  const brace=new T.BoxGeometry(.37,.061,.023,12,1,1);
  const points=brace.attributes.position;
  for(let i=0;i<points.count;i++) {
    const arc=.035-points.getX(i)**2;
    points.setZ(i,points.getZ(i)-arc*.45);
  }
  brace.computeVertexNormals();
  function chair(x,y,z,angle) {
    const sin=Math.sin(angle), cos=Math.cos(angle);
    const piece=(a,b,c,w,h,d,geo,tilt=0)=>part(oak,x+a*cos+c*sin,y+b,z+c*cos-a*sin,w,h,d,geo,angle,tilt);
    shade(x,y,z,.85,.85);
    for(const side of [-.192,.192]) {
      piece(side,.226,.183,.041,.452,.042);
      piece(side,.228,-.18,.04,.456,.044);
      piece(side,.661,-.202,.037,.422,.041,box,-.105);
      piece(side,.331,0,.024,.031,.36);
      piece(side,.432,0,.039,.056,.38);
      const postX=x+side*cos-.224*sin, postZ=z-.224*cos-side*sin;
      part(golden,postX,y+.872,postZ,.038,.014,.042,ball,angle);
      for (const foot of [-.18,.183]) {
        part(walnut,x+side*cos+foot*sin,y+.008,z+foot*cos-side*sin,.035,.014,.036,box,angle);
      }
    }
    piece(0,.325,.183,.36,.038,.03);
    piece(0,.33,-.18,.36,.031,.024);
    piece(0,.412,.18,.36,.051,.035);
    piece(0,.432,-.18,.36,.054,.04);
    part(seatWood,x,y,z,1,1,1,seatGeo,angle);
    piece(0,.71,-.208,1,1,1,brace,-.105);
    piece(0,.777,-.228,1,1,1,topRail,-.105);
  }
  function bistro(x,y,z,nr) {
    shade(x,y,z,1.58,1.42);
    part(black,x,y+.39,z,.072,.75,.072,round);
    for(const a of [-.8,.8])part(steel,x,y+.035,z,.8,.046,.048,box,a);
    part(black,x,y+.746,z,.96,.055,.96,round);
    part(rim,x,y+.77,z,1,1,1,trim,0,Math.PI/2);
    part(steel,x,y+.703,z,.38,.036,.38,round);
    const angle=.36+random()*.18;
    part(lilac,x,y+.778,z,.61,.009,.61,box,angle);
    for(let j=0;j<4;j++) {
      const a=angle+j*Math.PI/2;
      part(thread,x+.291*Math.sin(a),y+.783,z+.291*Math.cos(a),.584,.001,.004,box,a);
    }
    part(glaze,x,y+.784,z,1,1,1,vase);
    part(cream,x,y+.896,z,.083,.01,.083,round);
    for(let i=0;i<9;i++){
      const a=i*Math.PI/4, reach=i===8?0:.061, height=i===8?.212:.165+random()*.032;
      const u=x+reach*Math.cos(a),v=z+reach*Math.sin(a);
      part(green,x+reach*.5*Math.cos(a),y+.87+height/2,z+reach*.5*Math.sin(a),.005,height+.009,.005,round,-a,0,-Math.atan(reach/height));
      part(green,u,y+.97,v,.095,.013,.031,petal,-a,0,.36);
      for(let j=0;j<6;j++){
        const b=a+j*Math.PI/3;
        part(i%3?purple:pink,u+.021*Math.cos(b),y+.87+height,v+.021*Math.sin(b),.046,.021,.027,petal,-b,0,.42);
      }
      part(i%3?pink:thread,u,y+.875+height,v,.034,.035,.034,ball);
    }
    part(rim,x+.2,y+.801,z+.12,.093,.038,.093,round);
    part(cream,x+.2,y+.822,z+.12,.079,.009,.079,round);
    part(lamp,x+.2,y+.841,z+.12,.012,.033,.012,ball);
    // Dunkelrotes Windlicht und rosa Aufsteller mit Tischnummer wie auf dem Saalfoto
    part(glass,x+.17,y+.836,z-.15,.075,.115,.075,round);
    const card=label([String(nr)],96,72,'#e9418f','#ffffff','#fff2f8');
    part(signPink,x-.19,y+.83,z+.15,.145,.094,.012);
    part(card,x-.19,y+.83,z+.158,.14,.09,1,plane);
    part(card,x-.19,y+.83,z+.142,.14,.09,1,plane,Math.PI);
  }
  const stepSign=label(['ACHTUNG!','STUFE'],180,140,'#fff4fa','#b3226b','#e06aa5');
  // Grundriss nach dem Saalfoto. Links springt die Wand hinter Empore 1 ein, hinten verläuft ein Gang.
  const LEFT=-9.6, RIGHT=7.9, INNER=-6.6, JOG=-1.5, BACK=-10.4, AISLE=.84;
  const MID=(LEFT+RIGHT)/2, WIDTH=RIGHT-LEFT, REAR=(INNER+RIGHT)/2, REARWIDTH=RIGHT-INNER;
  // Sichtbare Podestkanten, seitliche Aufgänge und Metallgeländer.
  for(let level=0;level<4;level++){
    const row=rows[level], y=level*.42, z=3.6-level*3.4;
    const width=level<2?12.8:10.4;
    part(level?carpet:beam,0,y-.112,z,width,.22,3.40);
    if(level) {
      part(black,0,y-.227,z+1.69,width,.43,.045);
      part(led,0,y-.07,z+1.72,width,.023,.02);
      for(const sign of [-1,1]){
        // Links schließt hinten der erhöhte Gang an, dort entfallen die Stufen.
        if(sign>0 || level===1) part(beam,sign*(width/2+.38),y-.32,z+1.39,.76,.2,.61);
        part(steel,sign*(width/2-.055),y+.87,z,.043,.045,3.4);
        part(steel,sign*(width/2-.055),y+.45,z,.026,.028,3.4);
        part(stepSign,sign*(width/2-.055),y+.70,z+1.73,.27,.21,1,plane);
        for(let i=-1;i<=1;i++)part(steel,sign*(width/2-.055),y+.435,z+1.67*i,.036,.87,.036);
      }
    }
    if(!row) continue;
    row.forEach((t,index)=>{
      const x=(index-(row.length-1)/2)*2.5;
      const seats=[];
      bistro(x,y,z,t.nr);
      const n=t.cap, sides=Math.max(0,n-6), back=Math.ceil((n-sides)/2);
      function add(dx,dz,angle) {
        chair(x+dx,y,z+dz,angle);
        seats.push(new T.Vector3(x+dx,y+.58,z+dz));
      }
      for(let i=0;i<back;i++)add((i-(back-1)/2)*.52,-.72,0);
      if(sides)add(-.81,0,.22);
      if(sides===2)add(.81,0,-.22);
      for(let i=0;i<n-sides-back;i++)add((i-(n-sides-back-1)/2)*.52,.8,0);
      positions.push({nr:t.nr,center:new T.Vector3(x,y+.76,z),seats});
    });
  }
  // Parkett und Wände
  for(let i=0;i<44;i++) {
    const z=6.8-i*.394, rear=z<JOG;
    part(i%4?beam:oak,rear?REAR:MID,-.058,z,rear?REARWIDTH:WIDTH,.1,.39);
  }
  // Dachlinie der gebogenen Binder
  const top=x=>7.55-.0175*(x-MID)**2;
  function arched(from,to,bottom,depth) {
    const shape=new T.Shape(), steps=28;
    for(let i=0;i<=steps;i++) {
      const x=from+(to-from)*i/steps;
      if(i) shape.lineTo(x,top(x)); else shape.moveTo(x,top(x));
    }
    for(let i=steps;i>=0;i--) {
      const x=from+(to-from)*i/steps;
      shape.lineTo(x,bottom(x));
    }
    shape.closePath();
    return new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
  }
  part(wall,0,0,BACK-.18,1,1,1,arched(INNER,RIGHT,()=>-.1,.18));
  part(wall,0,0,JOG-.18,1,1,1,arched(LEFT,INNER,()=>-.1,.18));
  part(wall,LEFT-.09,2.95,2.6,.18,6.1,8.4);
  part(wall,INNER-.09,3.3,(JOG+BACK)/2,.18,6.8,JOG-BACK);
  part(wall,RIGHT+.09,3,-1.8,.18,6.2,17.4);
  // Erhöhter Gang links an der Kellnerbar vorbei und hinter der letzten Empore entlang
  const strip=-5.2-INNER;
  part(carpet,INNER+strip/2,AISLE/2-.01,(JOG-8.3)/2,strip,AISLE,-8.3-JOG);
  part(carpet,REAR,AISLE/2-.01,(BACK-8.3)/2,REARWIDTH,AISLE,8.3+BACK);
  part(beam,INNER+strip/2,.53,JOG+.17,strip,.21,.34);
  part(black,INNER+strip/2,AISLE-.02,JOG+.01,strip,.05,.03);
  for(let i=0;i<3;i++) part(beam,6.6,.315-i*.105,-8.14+i*.32,2.4,.63-i*.21,.32);
  // Geländer hinter Empore 3 mit Durchgang rechts, Handlauf an der Treppe zum Gang
  for(const h of [.9,.46]) part(steel,-.55,1.26+h,-8.27,9.3,.04,.04);
  for(let i=0;i<7;i++) part(steel,-5.2+i*1.55,1.71,-8.27,.036,.9,.036);
  part(steel,5.42,1.36,-7.75,.04,.04,1.34,box,0,.67);
  part(steel,5.42,1.35,-8.27,.036,1.02,.036);
  part(steel,5.42,.47,-7.23,.036,.94,.036);
  // Stoff und Schautafeln aus dem Saalfoto auf die passenden Flächen legen.
  const source=new T.TextureLoader().load('images/zuschauerraum.png',()=>{
    for(const {tex,mat} of samples) { tex.needsUpdate=true; mat.map=tex; mat.needsUpdate=true; }
    repaint();
  });
  const samples=[];
  function sample(x,y,w,h) {
    const tex=source.clone();
    tex.colorSpace=T.SRGBColorSpace;
    tex.offset.set(x/1984,1-(y+h)/1152);
    tex.repeat.set(w/1984,h/1152);
    const mat=material(0xffffff,.93);
    samples.push({tex,mat});
    return mat;
  }
  const drape=sample(1512,409,163,180);
  const fabric=new T.PlaneGeometry(1,1,80,1);
  const folds=fabric.attributes.position;
  for(let i=0;i<folds.count;i++) folds.setZ(i,.036*Math.sin(20*Math.PI*folds.getX(i)));
  fabric.computeVertexNormals();
  function hang(x,z,w,sign) {part(drape,x,2.21,z,w,3.98,1,fabric,-sign*Math.PI/2);}
  // Rechte Wand: Vorhänge bis zum Beistelltisch, dazwischen braune Pfosten und Lichtleiste am Boden
  part(steel,RIGHT-.06,.07,-1.8,.05,.14,17);
  part(linen,RIGHT-.1,4.25,-4,.14,.1,12.4);
  for(let i=0;i<7;i++) {
    hang(RIGHT-.17,-9.35+i*1.72,1.72,1);
    if(i) part(walnut,RIGHT-.11,2.21,-10.21+i*1.72,.07,3.98,.07);
  }
  hang(RIGHT-.17,5.5,1.1,1);
  part(led,RIGHT-.1,.17,-2,.03,.025,7.6);
  const exit=sample(597,386,21,11);
  part(exit,RIGHT-.02,4.75,.6,.36,.18,1,plane,-Math.PI/2);
  // Linke Wand im vorderen Saal: Vorhang, Lautsprecher und Wandschrank
  part(steel,LEFT+.04,.07,2.6,.05,.14,8.2);
  part(linen,LEFT+.1,4.25,4.5,.14,.1,2.6);
  for(const z of [3.9,5.4]) hang(LEFT+.17,z,1.5,-1);
  part(linen,LEFT+.3,4.05,.5,.45,.85,.42);
  part(black,LEFT+.3,4.05,.72,.4,.8,.03);
  part(steel,LEFT+.02,1.75,.45,.03,1.32,.92);
  part(linen,LEFT+.04,1.75,.45,.03,1.26,.86);
  // Vorhang neben der Bühne
  for(const sign of [-1,1]) {
    const edge=sign<0?LEFT:RIGHT, folds=sign<0?58:32;
    for(let i=0;i<folds;i++) part(curtain,edge-sign*(.16+i*.065),2.95,5.7+(i%2)*.07,.21,6,.22,round,0,0,-sign*.10);
  }
  // Einspringende Wand mit Doppeltür, Kreuz, Fluchtwegzeichen und Aushang
  const face=JOG+.02, door=-8.3;
  part(green,door,1.2,face,2.34,2.4,.06);
  part(linen,door,1.17,face+.03,2.22,2.33,.05);
  part(steel,door,1.17,face+.06,.014,2.33,.01);
  part(cream,door-.09,1.15,face+.08,.05,.26,.05);
  part(steel,door+.1,.72,face+.07,.16,.3,.02);
  part(walnut,door,3.3,face+.03,.15,.66,.06);
  part(walnut,door,3.38,face+.03,.6,.15,.06);
  part(exit,door,4.3,face+.03,.42,.21,1,plane);
  part(signPink,-6.95,1.95,face+.01,.34,.46,.03);
  part(cream,-6.95,1.95,face+.03,.28,.4,.02);
  // Linke Seitenwand hinten: grüne Tür, Kellnerbar mit Rollladen, helle Tür
  const side=INNER+.02;
  part(steel,side,AISLE+1.06,-3.7,.05,2.12,1.06);
  part(material(0x1f4a35,.6),side+.03,AISLE+1.03,-3.7,.04,2.05,.95);
  part(cream,side+.08,AISLE+1,-3.35,.05,.04,.15);
  part(exit,side+.03,AISLE+2.4,-3.7,.32,.16,1,plane,Math.PI/2);
  part(steel,side,AISLE+1.05,-9.45,.05,2.1,1);
  part(linen,side+.03,AISLE+1.03,-9.45,.04,2.04,.9);
  part(cream,side+.08,AISLE+1,-9.1,.05,.04,.15);
  part(exit,side+.03,AISLE+2.4,-9.45,.32,.16,1,plane,Math.PI/2);
  const bar=-6.7, barWidth=2.7;
  part(material(0x3a2a22,.8),side,AISLE+1.6,bar,.04,1.36,barWidth);
  part(lamp,side+.03,AISLE+1.72,bar,.02,.05,barWidth-.3);
  for(const s of [-1,1]) part(beam,side+.09,AISLE+1.6,bar+s*(barWidth/2+.04),.2,1.46,.09);
  part(linen,side+.1,AISLE+2.38,bar,.24,.24,barWidth+.18);
  const slat=material(0xb9b6ad,.45);
  for(let i=0;i<8;i++) part(slat,side+.09,AISLE+2.22-i*.066,bar,.04,.058,barWidth-.04);
  part(oak,side+.24,AISLE+.95,bar,.52,.07,barWidth+.3);
  part(walnut,side+.03,AISLE+.46,bar,.05,.92,barWidth+.1);
  part(label(['Kellnerbar'],560,110,'#582141','#ffe2a8','#c79a5d'),side+.8,AISLE+2.3,bar+barWidth/2+.2,1.5,.32,1,plane);
  part(walnut,side+.8,AISLE+2.3,bar+barWidth/2+.17,1.56,.38,.04);
  // Rückwand: zwei Tafeln links der Tür, drei rechts, Bild und Lautsprecher in den Ecken
  const rear=BACK+.03;
  part(green,-1.15,AISLE+1.05,rear,1.5,2.1,.06);
  part(linen,-1.15,AISLE+1.02,rear+.03,1.36,2.03,.04);
  part(steel,-.6,AISLE+1,rear+.07,.14,.04,.05);
  for(let i=0;i<5;i++) {
    const x=[-5.2,-3.1,1.4,3.4,5.35][i];
    part(steel,x,2.42,rear,1.74,1.16,.07);
    part(sample([837,895,1021,1076,1130][i],468,47,34),x,2.42,rear+.05,1.7,1.12,1,plane);
  }
  const board=sample(1076,468,47,34);
  for(const [z,y] of [[-9.6,2.5],[-6.3,2.6],[-3.7,2.6]]) {
    part(steel,RIGHT-.3,y,z,.07,1.1,1.3);
    part(board,RIGHT-.345,y,z,1.26,1.06,1,plane,-Math.PI/2);
  }
  for(const x of [INNER+.45,RIGHT-.5]) part(black,x,4.5,BACK+.35,.42,.75,.4,box,x<0?.4:-.4);
  part(material(0xc22525,.4),INNER+.42,AISLE+.75,BACK+.14,.17,.5,.17,round);
  part(material(0xc22525,.6),INNER+.42,AISLE+1.75,BACK+.03,.28,.28,.02);
  // Gebogene Leimholzbinder. Sie liegen quer zum Saal und tragen die Pfetten.
  const glulam=material(0xc07c38,.55,grain(true,.35,1.4));
  for(const [z,from] of [[2.2,LEFT],[JOG,INNER],[-6,INNER]]) part(glulam,0,0,z-.13,1,1,1,arched(from,RIGHT,x=>top(x)-.68,.26));
  // Binder am Wandversatz mit Zugbalken, Pfosten und Laufschiene der Trennwand
  part(glulam,REAR,5.78,JOG,REARWIDTH,.26,.24);
  part(steel,REAR,5.6,JOG+.02,REARWIDTH,.09,.16);
  for(const x of [INNER+.12,-2.6,1.1,4.6,RIGHT-.12]) {
    const high=top(x)-.6;
    part(glulam,x,(5.8+high)/2,JOG,.24,Math.max(.1,high-5.8),.22);
  }
  for(const x of [-3.7,-.2]) {
    part(steel,x,5.45,JOG+.05,.03,.24,.03);
    part(black,x,5.27,JOG+.05,.3,.2,.16);
  }
  for(let x=LEFT+.75;x<RIGHT;x+=1.42) {
    const end=x<INNER?JOG:BACK, length=5.6-end;
    part(glulam,x,top(x)-.13,(5.6+end)/2,.11,.22,length);
  }
  // Holzdecke. Nur von unten sichtbar, damit der Blick von oben frei bleibt.
  const lining=new T.PlaneGeometry(WIDTH,17.4,30,1);
  lining.rotateX(Math.PI/2);
  const roofline=lining.attributes.position;
  for(let i=0;i<roofline.count;i++) roofline.setY(i,top(roofline.getX(i)+MID));
  lining.computeVertexNormals();
  part(material(0x9a6231,.8,grain(true,10,14)),MID,0,-1.8,1,1,1,lining);
  // Bild über der Rückwandtür und Beistelltisch rechts mit lila Läufer und Blumen
  part(steel,-.8,4.2,BACK+.03,.6,.76,.05);
  part(sample(975,427,18,24),-.8,4.2,BACK+.07,.52,.68,1,plane);
  part(linen,7.2,.73,3.7,.62,.04,2.8);
  for(const z of [2.45,4.95]) for(const x of [6.96,7.44]) part(steel,x,.36,z,.03,.72,.03);
  part(lilac,7.2,.755,3.7,.3,.008,1.1);
  part(cream,7.2,.83,3.7,.09,.14,.09,round);
  for(let i=0;i<6;i++) part(i%2?pink:purple,7.2+.045*Math.cos(i),.94+(i%3)*.02,3.7+.045*Math.sin(i),.08,.07,.08,ball);
  // Bühnenrand der Übersicht: Bretter, gerüschter Stoff und Souffleurkasten.
  // Im Bühnenblick übernimmt das Kulissenfoto.
  const front=new T.Group();
  scene.add(front);
  function add(mat,x,y,z,w,h,d,geo=box,rx=0) {
    const mesh=new T.Mesh(geo,mat);
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.x=rx;
    front.add(mesh);
  }
  add(beam,MID,.4,6.55,WIDTH,.8,1.5);
  for(let i=0;i<5;i++) add(black,MID,.803,5.95+i*.3,WIDTH,.004,.012);
  add(curtain,MID,.4,5.78,WIDTH,.78,.04);
  for(let i=0;i<87;i++) add(curtain,LEFT+.1+i*.2,.39,5.75,.1,.76,.09,round);
  const prompt=material(0x4d3229,.8);
  for(const s of [-1,1]) add(prompt,s*.66,1,6.05,.14,.42,.56);
  add(black,0,1,5.82,1.24,.42,.05);
  add(prompt,0,1.24,6.05,1.55,.045,.7,box,-.1);
  add(material(0x6a3324,.5),0,1,6.02,.56,.34,.12);
  // Traverse, Scheinwerfer und Blende nur im Bühnenblick. Von oben würden sie die Tische verdecken.
  const roof=new T.Group();
  scene.add(roof);
  function rig(mat,x,y,z,w,h,d,geo=box,ry=0,rx=0,rz=0) {
    const mesh=new T.Mesh(geo,mat);
    mesh.scale.set(w,h,d);
    mesh.position.set(x,y,z);
    mesh.rotation.set(rx,ry,rz);
    roof.add(mesh);
  }
  // Lichttraverse und gefaltete Blende über der Spielfläche.
  for(const height of [4.93,5.19]) rig(steel,0,height,5.12,12.7,.04,.04);
  for(let i=0;i<38;i++) rig(steel,-6.1+i*.33,5.06,5.12,.43,.018,.018,box,0,0,i%2?.67:-.67);
  for (const x of [-5.45,-3.5,3.5,5.45]) {
    rig(black,x,4.85,5.12,.32,.28,.31,box,0,.35);
    rig(lamp,x,4.8,4.97,.25,.19,.018,box,0,.35);
  }
  rig(curtain,MID,6.4,5.75,WIDTH,2.5,.08);
  for(const {geo,mat,matrices} of batches.values()) {
    const mesh=new T.InstancedMesh(geo,mat,matrices.length);
    matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));
    mesh.receiveShadow=mat!==shadow;
    mesh.castShadow=[seatWood,oak,black,steel,lilac,cream].includes(mat);
    scene.add(mesh);
  }
  scene.background=new T.Color(0xf2e5d7);
  scene.add(new T.HemisphereLight(0xfff5e9,0xcebcac,1.54));
  const sun=new T.DirectionalLight(0xfff8ea,1.9);
  sun.position.set(-3.2,9,4);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-10,right:10,bottom:-10,top:10,near:.1,far:27});
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.bias=-.00015;sun.shadow.normalBias=.012;
  scene.add(sun);
  return {positions,roof,front};
}

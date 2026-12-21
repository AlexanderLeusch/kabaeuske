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
  // Sichtbare Podestkanten, seitliche Aufgänge und Metallgeländer.
  for(let level=0;level<4;level++){
    const row=rows[level], y=level*.42, z=3.6-level*3.4;
    const width=level<2?12.8:10.4;
    part(level?carpet:beam,0,y-.112,z,width,.22,3.40);
    if(level) {
      part(black,0,y-.227,z+1.69,width,.43,.045);
      part(led,0,y-.07,z+1.72,width,.023,.02);
      for(const sign of [-1,1]){
        part(beam,sign*(width/2+.38),y-.32,z+1.39,.76,.2,.61);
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
  // Parkett, Bühnenkante, Wände und Vorhänge
  for(let i=0;i<43;i++)part(i%4?beam:oak,0,-.058,6.8-i*.394,16,.1,.39);
  part(wall,0,2.85,-9.52,16,5.9,.18);
  part(wall,-7.94,2.85,-1.55,.18,5.9,16.3);
  part(wall,7.94,2.85,-1.55,.18,5.9,16.3);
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
  for(const sign of [-1,1]) {
    part(beam,sign*7.79,.084,-1.6,.1,.16,15.6);
    part(linen,sign*7.76,4.24,-1.6,.1,.08,15.6);
    for(let i=0;i<9;i++) {
      if(sign<0 && i!==8) continue;
      part(drape,sign*7.71,2.21,-8.51+i*1.72,1.72,3.98,1,fabric,-sign*Math.PI/2);
    }
    for(let i=0;i<32;i++)part(purple,sign*(7.74-i*.065),2.95,5.7+(i%2)*.07,.21,6,.22,round,0,0,-sign*.10);
    for(const z of [-4,2.9]) {
      part(black,sign*7.45,3.79,z,.42,.71,.46);
      part(steel,sign*7.45,3.79,z+.236,.37,.66,.024);
    }
  }
  // Seitentür mit Kreuz, Fluchtwegzeichen, Rückwand und Schaukasten
  part(steel,-7.8,1.19,1.55,.09,2.38,2.27);
  part(linen,-7.74,1.16,1.55,.06,2.32,2.20);
  part(steel,-7.69,1.16,1.55,.02,2.32,.014);
  part(steel,-7.66,1.12,1.65,.05,.04,.16);
  part(beam,-7.76,2.76,1.55,.055,.47,.105);
  part(beam,-7.76,2.81,1.55,.055,.109,.42);
  const exit=sample(597,386,21,11);
  part(exit,-7.76,3.33,1.55,.36,.18,1,plane,Math.PI/2);
  // Servicebereich an der linken Saalwand, von der Bühne aus gesehen.
  part(steel,-7.8,1.21,-3.64,.11,2.42,1.12);
  part(green,-7.73,1.18,-3.64,.045,2.36,1.02);
  part(cream,-7.68,1.12,-3.31,.06,.035,.16);
  part(exit,-7.69,2.67,-3.64,.36,.18,1,plane,Math.PI/2);
  // Leere Durchreiche in der Rückwand links mit umlaufender Laibung und Ausgabebrett.
  const hatchX=-6.17;
  part(walnut,hatchX,1.88,-9.36,2.62,1.62,.06);
  part(material(0x514839),hatchX,1.84,-9.31,2.44,1.49,.045);
  for(const side of [-1,1])part(beam,hatchX+side*1.27,1.89,-9.19,.10,1.61,.36);
  part(beam,hatchX,2.66,-9.19,2.64,.11,.36);
  part(oak,hatchX,1.11,-9.02,2.86,.09,.75);
  part(walnut,hatchX,1.06,-8.66,2.84,.045,.045);
  for(const side of [-1,1])part(beam,hatchX+side*1.09,.90,-8.99,.062,.41,.068,box,0,.79);
  part(purple,hatchX,3.10,-9.36,2.62,.64,.04);
  const signCanvas=document.createElement('canvas');
  signCanvas.width=512;signCanvas.height=128;
  const lettering=signCanvas.getContext('2d');
  lettering.fillStyle='#582141';lettering.fillRect(0,0,512,128);
  lettering.fillStyle='#ffe2a8';lettering.font='bold 86px Georgia';lettering.textAlign='center';
  lettering.fillText('Kellnerbar',256,86);
  const signTex=new T.CanvasTexture(signCanvas);
  signTex.colorSpace=T.SRGBColorSpace;
  part(new T.MeshBasicMaterial({map:signTex}),hatchX,3.10,-9.32,2.56,.60,1,plane);
  part(beam,0,1.28,-8.85,10.4,.12,1.10);
  part(steel,0,2.38,-9.17,1.49,2.25,.1);
  part(linen,0,2.36,-9.1,1.4,2.19,.06);
  part(steel,0,2.36,-9.05,.014,2.18,.04);
  part(exit,0,3.68,-9.07,.37,.18,1,plane);
  for(let i=0;i<5;i++){
    const x=[-3.1,-1.69,1.69,3.1,4.51][i];
    part(steel,x,3,-9.15,1.25,.9,.09);
    part(sample([837,895,1021,1076,1130][i],468,47,34),x,3,-9.09,1.22,.87,1,plane);
  }
  part(beam,0,4.64,-9.11,15.7,.24,.18);
  part(steel,0,4.34,-9.17,15.7,.043,.045);
  for(const x of [-5,-2,2,5])part(black,x,4.21,-9.17,.18,.22,.21);
  // Bild über der Rückwandtür und Beistelltisch rechts mit lila Läufer und Blumen
  part(steel,0,4.06,-9.12,.38,.47,.05);
  part(sample(975,427,18,24),0,4.06,-9.08,.33,.42,1,plane);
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
  add(beam,0,.4,6.55,16,.8,1.5);
  for(let i=0;i<5;i++) add(black,0,.803,5.95+i*.3,16,.004,.012);
  add(curtain,0,.4,5.78,16,.78,.04);
  for(let i=0;i<80;i++) add(curtain,-7.9+i*.2,.39,5.75,.1,.76,.09,round);
  const prompt=material(0x4d3229,.8);
  for(const s of [-1,1]) add(prompt,s*.66,1,6.05,.14,.42,.56);
  add(black,0,1,5.82,1.24,.42,.05);
  add(prompt,0,1.24,6.05,1.55,.045,.7,box,-.1);
  add(material(0x6a3324,.5),0,1,6.02,.56,.34,.12);
  // Freie Sicht von oben im Plan. Dachbögen nur in der Bühnenperspektive.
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
  for(let z=-9;z<6;z+=2.5) {
    for(let i=-8;i<8;i++){
      const x=i+.5;
      const mesh=new T.Mesh(box,beam);
      mesh.scale.set(1.05,.29,.21);mesh.position.set(x,5.72-.018*x*x,z);
      mesh.rotation.z=-.036*x;roof.add(mesh);
    }
    for(const x of [-4,4]){
      const light=new T.Mesh(round,lamp);
      light.scale.set(.32,.08,.32);light.position.set(x,5.17,z);roof.add(light);
    }
  }
  const ceiling=new T.Mesh(box,linen);
  ceiling.position.set(0,6,-1.5);ceiling.scale.set(17,.1,17);roof.add(ceiling);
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

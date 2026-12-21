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
  const beam=material(0xc38346,.65,grain(true,4,1));
  const carpet=material(0x928988,.94,grain(false,8,2));
  const black=material(0x302831,.4), steel=material(0x413539,.48);
  const wall=material(0xfff9e3), purple=material(0x712956), lilac=material(0xb688c2,.85,grain(false,1,1));
  const linen=material(0xdac59e), cream=material(0xffefd7);
  const curtain=material(0x85438f,.88), glass=material(0x5d1026,.16), signPink=material(0xe9418f,.7);
  const pink=material(0xdf4287), green=material(0x567546);
  const led=new T.MeshBasicMaterial({color:0xb991ff});
  const truss=material(0xc3c3cb,.35);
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
    c.fillStyle=border||bg;c.fillRect(0,0,w,h);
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
    }
    piece(0,.325,.183,.36,.038,.03);
    piece(0,.33,-.18,.36,.031,.024);
    piece(0,.412,.18,.36,.051,.035);
    piece(0,.432,-.18,.36,.054,.04);
    part(seatWood,x,y,z,1,1,1,seatGeo,angle);
    piece(0,.71,-.208,1,1,1,brace,-.105);
    piece(0,.777,-.228,1,1,1,topRail,-.105);
  }
  function flowers(x,y,z) {
    // Weiße Vase mit rosa Blüten auf dem Beistelltisch
    part(cream,x,y+.07,z,.09,.14,.09,round);
    for(let i=0;i<6;i++) part(i%2?pink:purple,x+.045*Math.cos(i),y+.18+(i%3)*.02,z+.045*Math.sin(i),.08,.07,.08,ball);
  }
  function bistro(x,y,z,nr) {
    shade(x,y,z,1.58,1.42);
    part(black,x,y+.39,z,.072,.75,.072,round);
    for(const a of [-.8,.8])part(steel,x,y+.035,z,.8,.046,.048,box,a);
    part(black,x,y+.746,z,.96,.055,.96,round);
    part(lilac,x,y+.778,z,.61,.009,.61,box,.44);
    part(cream,x,y+.844,z,.094,.126,.094,round);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      part(green,x+.025*Math.cos(a),y+.92,z+.025*Math.sin(a),.009,.12,.009,round);
      part(i%2?purple:pink,x+.053*Math.cos(a),y+.962+random()*.045,z+.053*Math.sin(a),.086,.072,.082,ball);
    }
    part(cream,x+.20,y+.80,z+.12,.11,.036,.11,round);
    // Dunkelrotes Windlicht und rosa Aufsteller mit Tischnummer
    part(glass,x+.19,y+.836,z-.13,.075,.115,.075,round);
    const card=label([String(nr)],96,72,'#e9418f','#ffffff','#fff2f8');
    part(signPink,x-.19,y+.83,z+.15,.145,.094,.012);
    part(card,x-.19,y+.83,z+.158,.14,.09,1,plane);
    part(card,x-.19,y+.83,z+.142,.14,.09,1,plane,Math.PI);
  }
  const stepSign=label(['ACHTUNG!','STUFE'],180,140,'#fff4fa','#b3226b','#e06aa5');
  // Sichtbare Podestkanten, seitliche Aufgänge und Metallgeländer.
  for(let level=0;level<4;level++){
    const row=rows[level], y=level*.42, z=3.9-level*2.6;
    const width=level<2?12:10;
    part(level?carpet:beam,0,y-.112,z,width,.22,2.60);
    if(level) {
      part(black,0,y-.227,z+1.29,width,.43,.045);
      part(led,0,y-.07,z+1.32,width,.023,.02);
      for(const sign of [-1,1]){
        part(beam,sign*(width/2+.38),y-.32,z+.99,.76,.2,.61);
        part(steel,sign*(width/2-.055),y+.87,z,.043,.045,2.6);
        // Hinweisschild an jedem Aufgang
        part(stepSign,sign*(width/2-.055),y+.70,z+1.33,.27,.21,1,plane);
        part(steel,sign*(width/2-.055),y+.45,z,.028,.03,2.6);
        for(let i=-1;i<=1;i++)part(steel,sign*(width/2-.055),y+.435,z+1.27*i,.036,.87,.036);
      }
    }
    if(!row) continue;
    row.forEach((t,index)=>{
      const x=(index-(row.length-1)/2)*2.34;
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
  for(let i=0;i<36;i++)part(i%4?beam:oak,0,-.058,6.8-i*.394,14,.1,.39);
  part(wall,0,2.85,-6.32,14,5.9,.18);
  part(wall,-6.94,2.85,0,.18,5.9,13);
  part(wall,6.94,2.85,0,.18,5.9,13);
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
    part(beam,sign*6.79,.084,0,.1,.16,12.4);
    part(linen,sign*6.76,4.24,0,.1,.08,12.4);
    for(let i=0;i<7;i++) {
      if(sign<0 && i!==6) continue;
      part(drape,sign*6.71,2.21,-5.27+i*1.72,1.72,3.98,1,fabric,-sign*Math.PI/2);
    }
    for(let i=0;i<17;i++)part(curtain,sign*(6.74-i*.065),2.95,5.7+(i%2)*.07,.21,6,.22,round,0,0,-sign*.10);
    for(const z of [-4,2.9]) {
      part(black,sign*6.45,3.79,z,.42,.71,.46);
      part(steel,sign*6.45,3.79,z+.236,.37,.66,.024);
    }
  }
  // Seitentür mit Kreuz, Fluchtwegzeichen, Rückwand und Schaukasten
  part(steel,-6.8,1.19,1.55,.09,2.38,2.27);
  part(linen,-6.74,1.16,1.55,.06,2.32,2.20);
  part(steel,-6.69,1.16,1.55,.02,2.32,.014);
  part(steel,-6.66,1.12,1.65,.05,.04,.16);
  part(beam,-6.76,2.76,1.55,.055,.47,.105);
  part(beam,-6.76,2.81,1.55,.055,.109,.42);
  const exit=sample(597,386,21,11);
  part(exit,-6.76,3.33,1.55,.36,.18,1,plane,Math.PI/2);
  part(steel,0,2.38,-6.17,1.49,2.25,.1);
  part(linen,0,2.36,-6.1,1.4,2.19,.06);
  part(steel,0,2.36,-6.05,.014,2.18,.04);
  part(exit,0,3.62,-6.07,.37,.18,1,plane);
  part(steel,0,4.06,-6.09,.38,.47,.05);
  part(sample(975,427,18,24),0,4.06,-6.05,.33,.42,1,plane);
  // Durchreiche hinten links mit halb geöffnetem Rollladen
  part(steel,-6.8,1.98,-4,.08,1.5,2.2);
  part(black,-6.75,1.86,-4,.05,1.16,2.02);
  for(let i=0;i<7;i++) part(linen,-6.71,2.62-i*.075,-4,.04,.062,2.02);
  part(beam,-6.62,1.26,-4,.36,.06,2.3);
  part(label(['Kellnerbar'],360,80,'#6b2a5c','#ffffff','#d5a9c9'),-6.72,2.92,-4,1.35,.3,1,plane,Math.PI/2);
  // Beistelltisch rechts vor den Vorhängen, lila Läufer und Blumen
  part(linen,6.3,.73,3.7,.62,.04,2.8);
  for(const z of [2.45,4.95]) for(const x of [6.06,6.54]) part(steel,x,.36,z,.03,.72,.03);
  part(lilac,6.3,.755,3.7,.3,.008,1.1);
  flowers(6.3,.76,3.7);
  for(let i=0;i<5;i++){
    const x=[-3.1,-1.69,1.69,3.1,4.51][i];
    part(steel,x,3,-6.15,1.25,.9,.09);
    part(sample([837,895,1021,1076,1130][i],468,47,34),x,3,-6.09,1.22,.87,1,plane);
  }
  part(beam,0,4.64,-6.11,13.7,.24,.18);
  part(steel,0,4.34,-5.97,13.7,.043,.045);
  for(const x of [-5,-2,2,5])part(black,x,4.21,-5.97,.18,.22,.21);
  // Freie Sicht von oben im Plan. Dachbögen nur in der Bühnenperspektive.
  const roof=new T.Group();
  scene.add(roof);
  for(let z=-6;z<6;z+=2.5) {
    for(let i=-7;i<7;i++){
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
  // Kulisse nach dem Bühnenfoto, sichtbar nur im Bühnenblick
  const set=new T.TextureLoader().load('images/buehne.webp',repaint);
  set.colorSpace=T.SRGBColorSpace;
  set.anisotropy=8;
  const scenery=new T.Mesh(plane,new T.MeshBasicMaterial({map:set}));
  scenery.scale.set(12.9,12.9*822/2000,1);
  scenery.position.set(0,12.9*411/2000,7.3);
  scenery.rotation.y=Math.PI;
  roof.add(scenery);
  function add(group,mat,x,y,z,w,h,d,geo=box,rz=0,rx=0) {
    const mesh=new T.Mesh(geo,mat);
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.set(rx,0,rz);
    group.add(mesh);
  }
  // Querbehang, Traverse und Scheinwerfer über der Bühnenkante
  add(roof,curtain,0,5.52,6.9,14,.56,.12);
  for(const [y,z] of [[5.52,6.0],[5.52,6.3],[5.24,6.15]]) add(roof,truss,0,y,z,.05,13.4,.05,round,Math.PI/2);
  for(let i=0;i<26;i++) add(roof,truss,-6.25+i*.5,5.38,6.15,.025,.58,.025,round,i%2?.95:-.95);
  for(const x of [-4.6,-2.8,2.8,4.6]) {
    add(roof,black,x,5.0,6.1,.3,.34,.3,round,0,-.7);
    add(roof,lamp,x,4.9,6.24,.23,.03,.23,round,0,-.7);
  }
  // Von hinten gesehenes Podium in der Übersicht: Bretter, Rüschen und Souffleurkasten
  const front=new T.Group();
  scene.add(front);
  add(front,beam,0,.4,6.55,14,.8,1.5);
  for(let i=0;i<5;i++) add(front,black,0,.803,5.95+i*.3,14,.004,.012);
  add(front,curtain,0,.4,5.78,14,.78,.04);
  for(let i=0;i<70;i++) add(front,curtain,-6.9+i*.2,.39,5.75,.1,.76,.09,round);
  const prompt=material(0x4d3229,.8);
  for(const s of [-1,1]) add(front,prompt,s*.62,1.0,6.05,.05,.42,.52);
  add(front,black,0,1.0,5.82,1.24,.42,.05);
  add(front,prompt,0,1.24,6.05,1.55,.045,.7,box,0,-.1);
  add(front,material(0x6a3324,.5),0,1.0,6.02,.56,.34,.12);
  const ceiling=new T.Mesh(box,linen);
  ceiling.position.y=6;ceiling.scale.set(15,.1,15);roof.add(ceiling);
  for(const {geo,mat,matrices} of batches.values()) {
    const mesh=new T.InstancedMesh(geo,mat,matrices.length);
    matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));
    mesh.receiveShadow=mat!==shadow;
    mesh.castShadow=[seatWood,oak,black,steel,lilac,cream,glass,signPink].includes(mat);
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

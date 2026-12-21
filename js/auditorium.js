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
  function bistro(x,y,z) {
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
  }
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
        for(let i=-1;i<=1;i++)part(steel,sign*(width/2-.055),y+.435,z+1.27*i,.036,.87,.036);
      }
    }
    if(!row) continue;
    row.forEach((t,index)=>{
      const x=(index-(row.length-1)/2)*2.34;
      const seats=[];
      bistro(x,y,z);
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
  part(beam,0,.16,6.5,14,.32,1.55);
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
    for(let i=0;i<17;i++)part(purple,sign*(6.74-i*.065),2.95,5.7+(i%2)*.07,.21,6,.22,round,0,0,-sign*.10);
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
  part(exit,0,3.68,-6.07,.37,.18,1,plane);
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
  const ceiling=new T.Mesh(box,linen);
  ceiling.position.y=6;ceiling.scale.set(15,.1,15);roof.add(ceiling);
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
  return {positions,roof};
}

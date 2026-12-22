import * as T from '../vendor/three.module.min.js';

// Räumliche Bühne nach dem Kulissenfoto. Wände, Dach, Treppe und Möbel sind echte Körper,
// damit die Kulisse von jedem Platz aus stimmt. Aus dem Foto stammen Tapete, Gemälde und Vorhang.
const W=2083, H=856, FLOOR=.812, TOP=5.05;
// Standpunkt der Kamera und Bildebene im Modell. Daraus ergeben sich die Maße der Kulisse.
const LENS=[0,2.87,1.8], FRONT=6.1, REACH=FRONT-LENS[2];
const planeX=px=>6.375-px/W*12.75, planeY=py=>5.32-py/H*5.24;
// Bodenpunkt [x,z] zu einem Fußpunkt im Foto
function ground(px,py) {
  const k=(LENS[1]-FLOOR)/(LENS[1]-planeY(py));
  return [planeX(px)*k,LENS[2]+k*REACH];
}
// Punkt einer Wand, der im Foto bei px, py liegt: Abstand vom Wandanfang und Höhe
function onWall(wall,px,py) {
  const [ax,az]=wall.a, [dx,dz]=wall.dir, x=planeX(px)/REACH;
  const u=(ax-x*(az-LENS[2]))/(x*dz-dx);
  const k=(az+u*dz-LENS[2])/REACH;
  return [u,LENS[1]+(planeY(py)-LENS[1])*k];
}
function sheet(w,h) {
  const canvas=document.createElement('canvas');
  canvas.width=Math.round(w);canvas.height=Math.round(h);
  return [canvas,canvas.getContext('2d',{willReadFrequently:true})];
}
function texture(canvas) {
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  return tex;
}
const flatColor=(map,extra)=>new T.MeshBasicMaterial({map,side:T.DoubleSide,...extra});

// Tapete als Muster, das sich ohne Naht wiederholt. Der Helligkeitsverlauf im Ausschnitt wird ausgeglichen.
function wallpaper(img) {
  const [x,y,tw,th]=[305,190,97,208], [tile,t]=sheet(tw,th);
  t.drawImage(img,x*img.width/W,y*img.height/H,tw*img.width/W,th*img.height/H,0,0,tw,th);
  const pixels=t.getImageData(0,0,tw,th), p=pixels.data;
  for(let k=0;k<3;k++) for(const [n,m,at] of [[tw,th,(a,b)=>b*tw+a],[th,tw,(a,b)=>a*tw+b]]) {
    const sums=Array.from({length:n},(_,a)=>{let v=0;for(let b=0;b<m;b++)v+=p[at(a,b)*4+k];return v/m;});
    const mean=sums.reduce((a,b)=>a+b)/n;
    const [first,last]=[sums.slice(0,n/3|0),sums.slice(-(n/3|0))].map(v=>v.reduce((a,b)=>a+b)/v.length);
    for(let a=0;a<n;a++) {
      const gain=mean/(mean+(last-first)*1.5*((a+.5)/n-.5));
      for(let b=0;b<m;b++) p[at(a,b)*4+k]*=gain;
    }
  }
  t.putImageData(pixels,0,0);
  return tile;
}
// Graues Rautenmuster der unteren Wandhälfte
function lattice() {
  const [tile,t]=sheet(56,76);
  t.fillStyle='#5b544d';t.fillRect(0,0,56,76);
  t.strokeStyle='#b9ae9c';t.lineWidth=3;
  for(const [ox,oy] of [[0,0],[28,38],[-28,38],[28,-38],[-28,-38],[56,0]]) {
    t.beginPath();t.moveTo(ox,oy);
    t.bezierCurveTo(ox+3,oy+16,ox+27,oy+8,ox+28,oy+38);
    t.bezierCurveTo(ox+27,oy+68,ox+3,oy+60,ox,oy+76);
    t.bezierCurveTo(ox-3,oy+60,ox-27,oy+68,ox-28,oy+38);
    t.bezierCurveTo(ox-27,oy+8,ox-3,oy+16,ox,oy);
    t.stroke();
  }
  return tile;
}

const SCALE=130; // Bildpunkte je Meter Wand
function buildSet(img,{top,arched},group) {
  const [photo,pc]=sheet(W,H);
  pc.drawImage(img,0,0,W,H);
  const shot=pc.getImageData(0,0,W,H).data;
  const paper=wallpaper(img), trellis=lattice();

  // Einfarbige Teile: Licht von vorn oben ist fest in die Farben eingerechnet.
  const points=[], colors=[], normal=new T.Vector3(), light=new T.Vector3(.28,.66,-.7).normalize();
  const box=new T.BoxGeometry(), round=new T.CylinderGeometry(.5,.5,1,14), ball=new T.SphereGeometry(.5,12,8);
  const pose=new T.Object3D(), tint=new T.Color();
  pose.rotation.order='YXZ';
  let base=new T.Matrix4();
  function solid(color,x,y,z,w,h,d,geo=box,ry=0,rx=0,rz=0) {
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz);pose.updateMatrix();
    const g=geo.index?geo.toNonIndexed():geo.clone();
    g.applyMatrix4(pose.matrix.clone().premultiply(base));
    const {position:p,normal:n}=g.attributes;
    tint.set(color);
    for(let i=0;i<p.count;i++) {
      points.push(p.getX(i),p.getY(i),p.getZ(i));
      const shade=.42+.58*Math.max(0,normal.fromBufferAttribute(n,i).dot(light));
      colors.push(tint.r*shade,tint.g*shade,tint.b*shade);
    }
  }
  // Stab zwischen zwei Punkten
  const up=new T.Vector3(0,1,0);
  function rod(color,from,to,size,geo=box) {
    const a=new T.Vector3(...from), b=new T.Vector3(...to), way=b.clone().sub(a), length=way.length();
    const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(up,way.normalize()),'YXZ');
    a.add(b).multiplyScalar(.5);
    solid(color,a.x,a.y,a.z,size,length,size,geo,e.y,e.x,e.z);
  }
  function place(x,y,z,angle=0,scale=1) {base=new T.Matrix4().makeRotationY(angle).scale(new T.Vector3(scale,scale,scale)).setPosition(x,y,z);}
  function quad(map,corners,extra) {
    const g=new T.BufferGeometry(), [a,b,c,d]=corners;
    g.setAttribute('position',new T.Float32BufferAttribute([a,b,c,a,c,d].flat(),3));
    g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));
    const mesh=new T.Mesh(g,flatColor(map,extra));
    group.add(mesh);
    return mesh;
  }

  // Wände: von links nach rechts im Zuschauerblick
  function wall(a,b,height,paint) {
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const it={a,length,dir:[(b[0]-a[0])/length,(b[1]-a[1])/length]};
    const [canvas,c]=sheet(length*SCALE,(height-FLOOR)*SCALE);
    const fill=(tile,scale,x,y,w,h)=>{
      const pattern=c.createPattern(tile,'repeat');
      pattern.setTransform(new DOMMatrix().translate(0,y).scale(scale));
      c.fillStyle=pattern;c.fillRect(x,y,w,h);
    };
    paint({c,w:canvas.width,h:canvas.height,fill,row:y=>(height-y)*SCALE,wall:it});
    // Weicher Verlauf in den Ecken
    const soft=c.createLinearGradient(0,0,canvas.width,0), edge=Math.min(.3,.5/length);
    soft.addColorStop(0,'#2a150c30');soft.addColorStop(edge,'#2a150c00');
    soft.addColorStop(1-edge,'#2a150c00');soft.addColorStop(1,'#2a150c30');
    c.fillStyle=soft;c.fillRect(0,0,canvas.width,canvas.height);
    quad(texture(canvas),[[a[0],FLOOR,a[1]],[b[0],FLOOR,b[1]],[b[0],height,b[1]],[a[0],height,a[1]]]);
    // Abschlussleiste
    place(0,0,0);
    solid(it.trim||'#1f1a1c',(a[0]+b[0])/2,height+.02,(a[1]+b[1])/2,length+.05,.06,.07,box,-Math.atan2(b[1]-a[1],b[0]-a[0]));
    return it;
  }
  const DADO=2.42;
  function plaster({c,w,h,fill,row}) {
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#e2d3c5');g.addColorStop(.5,'#f3e6d6');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    fill(trellis,.85,0,row(DADO),w,h);
    c.fillStyle='#3b3532';c.fillRect(0,row(DADO)-3,w,5);
    c.fillStyle='#1b1719';c.fillRect(0,h-13,w,13);
  }
  function papered({c,w,h,fill,wall:it}) {
    fill(paper,.86,0,0,w,h);
    c.fillStyle='#efe6dc';c.fillRect(0,h-13,w,13);
    it.trim='#efe6dc';
  }
  const corner=(px,py)=>ground(px,py);
  const [l1,l2,l3]=[corner(132,735),corner(525,612),corner(650,556)];
  const a2=[corner(837,556)[0],l3[1]], b1=[a2[0],corner(838,549)[1]], b2=[corner(1440,549)[0],b1[1]];
  const [r2,r3]=[corner(1762,632),corner(2083,712)];
  // Seitenwände bis hinter den Vorhang verlängern
  const extend=(a,b)=>{const t=(5.56-a[1])/(b[1]-a[1]);return [a[0]+(b[0]-a[0])*t,5.56];};
  const left=wall(extend(l1,l2),l2,TOP,papered);
  const portrait=wall(l2,l3,TOP,plaster);
  const back1=wall(l3,a2,TOP,plaster);
  wall(a2,b1,TOP,plaster);
  const back2=wall(b1,b2,TOP,plaster);
  const split=[b2[0]+(r2[0]-b2[0])*.62,b2[1]+(r2[1]-b2[1])*.62];
  const LANDING=2.48;
  const tall=wall(b2,split,5.95,({c,w,row,...rest})=>{
    plaster({c,w,row,...rest});
    // Durchgang am oberen Ende der Treppe
    const g=c.createLinearGradient(0,row(4.9),0,row(LANDING));
    g.addColorStop(0,'#4b494f');g.addColorStop(1,'#77747a');
    c.fillStyle='#d8cabb';c.fillRect(.16*SCALE,row(4.98),1.02*SCALE,row(LANDING)-row(4.98));
    c.fillStyle=g;c.fillRect(.24*SCALE,row(4.9),.86*SCALE,row(LANDING)-row(4.9));
  });
  const right=wall(split,r2,TOP,plaster);
  wall(r2,extend(r3,r2),TOP,papered);

  // Gemälde entzerrt aus dem Foto, mit Rahmen vor der Wand
  function painting(on,corners) {
    const spots=corners.map(([px,py])=>onWall(on,px,py)), avg=(i,j,k)=>(spots[i][k]+spots[j][k])/2;
    const [u0,u1,y1,y0]=[avg(0,3,0),avg(1,2,0),avg(0,1,1),avg(2,3,1)];
    const [canvas,c]=sheet((u1-u0)*190,(y1-y0)*190), {width:w,height:h}=canvas;
    const out=c.createImageData(w,h);
    // Zweiseitig zwischen den vier Ecken mitteln, mit richtiger Tiefenverkürzung entlang der Wand
    const depth=u=>on.a[1]+u*on.dir[1]-LENS[2], [z0,z1]=[depth(u0),depth(u1)];
    for(let i=0;i<w;i++) {
      const s=(i+.5)/w, m=s*z1/(z0+(z1-z0)*s);
      const mix=(p,q,k)=>p[k]+(q[k]-p[k])*m;
      const [tx,ty,bx,by]=[mix(corners[0],corners[1],0),mix(corners[0],corners[1],1),mix(corners[3],corners[2],0),mix(corners[3],corners[2],1)];
      for(let j=0;j<h;j++) {
        const v=(j+.5)/h, x=Math.min(W-2,tx+(bx-tx)*v), y=Math.min(H-2,ty+(by-ty)*v), xi=x|0, yi=y|0, fx=x-xi, fy=y-yi;
        for(let k=0;k<3;k++) {
          const at=(a,b)=>shot[((yi+b)*W+xi+a)*4+k];
          out.data[(j*w+i)*4+k]=(at(0,0)*(1-fx)+at(1,0)*fx)*(1-fy)+(at(0,1)*(1-fx)+at(1,1)*fx)*fy;
        }
        out.data[(j*w+i)*4+3]=255;
      }
    }
    c.putImageData(out,0,0);
    const inward=[-on.dir[1],on.dir[0]], spot=(u,off)=>[on.a[0]+u*on.dir[0]+inward[0]*off,on.a[1]+u*on.dir[1]+inward[1]*off];
    const p=spot(u0,.075), q=spot(u1,.075), mid=spot((u0+u1)/2,.035);
    quad(texture(canvas),[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]]);
    place(0,0,0);
    solid('#2b2523',mid[0],(y0+y1)/2,mid[1],u1-u0+.01,y1-y0+.01,.07,box,-Math.atan2(on.dir[1],on.dir[0]));
  }
  painting(portrait,[[553,274],[588,277],[582,357],[547,358]]);
  painting(back1,[[710,279],[772,278],[772,354],[710,354]]);
  painting(back2,[[873,295],[928,294],[928,360],[873,360]]);
  painting(back2,[[1252,279],[1359,278],[1359,389],[1252,390]]);
  painting(right,[[1560,243],[1661,228],[1675,385],[1571,390]]);

  // Boden: Teppich, davor Bühnenbretter
  const [ground2d,g]=sheet(1400,640), depthRow=z=>640-(z-5.6)/6.4*640;
  g.fillStyle='#dcbd89';g.fillRect(0,0,1400,640);
  const glow=g.createRadialGradient(700,330,60,700,330,760);
  glow.addColorStop(0,'#f2d9a5');glow.addColorStop(1,'#c9a46b00');
  g.fillStyle=glow;g.fillRect(0,0,1400,640);
  let seed=7;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  for(let i=0;i<14000;i++) {g.fillStyle=random()>.5?'#fff2cf22':'#7a552a1c';g.fillRect(random()*1400,random()*640,2,2);}
  const rim=depthRow(6.45);
  g.fillStyle='#7c4a2a';g.fillRect(0,rim,1400,640-rim);
  for(let i=0;i<260;i++) {g.fillStyle='#2d150933';g.fillRect(random()*1400,rim+random()*(640-rim),60+random()*160,1);}
  g.fillStyle='#3a1f10';for(const z of [5.9,6.18]) g.fillRect(0,depthRow(z),1400,1.5);
  g.fillStyle='#e9d9bb';g.fillRect(0,rim-3,1400,4);
  quad(texture(ground2d),[[5.9,FLOOR,5.6],[-7.4,FLOOR,5.6],[-7.4,FLOOR,12],[5.9,FLOOR,12]]);
  // Weiche Schatten unter den Möbeln
  const [dark,s]=sheet(64,64), fade=s.createRadialGradient(32,32,4,32,32,32);
  fade.addColorStop(0,'#24120788');fade.addColorStop(.6,'#24120744');fade.addColorStop(1,'#24120700');
  s.fillStyle=fade;s.fillRect(0,0,64,64);
  const shadow=texture(dark);
  function shade(x,z,w,d) {
    const y=FLOOR+.006;
    quad(shadow,[[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2]],{transparent:true,depthWrite:false});
  }

  // Dach, Binder und Pfetten des Saals laufen über der Bühne weiter. Dahinter schwarzer Aushang.
  const END=12.4, L=-10.2, R=8.5;
  place(0,0,0);
  const steps=26;
  const [boards,b]=sheet(1024,512);
  for(let i=0;i<32;i++) {
    b.fillStyle=['#8a5127','#81491f','#90572b','#7b441b'][i*7%4];b.fillRect(0,i*16,1024,16);
    b.fillStyle='#4d2810';b.fillRect(0,i*16,1024,1.5);
  }
  const lid=new T.PlaneGeometry(R-L,END-5.4,steps,1);
  lid.rotateX(Math.PI/2);lid.translate((L+R)/2,0,(END+5.4)/2);
  const roof=lid.attributes.position;
  for(let i=0;i<roof.count;i++) roof.setY(i,top(roof.getX(i)));
  group.add(new T.Mesh(lid,flatColor(texture(boards))));
  for(let x=L+.75;x<R;x+=1.42) solid('#a9672f',x,top(x)-.13,(5.6+END)/2,.13,.24,END-5.6);
  for(const [z,deep] of [[8.3,.62],[11.9,.95]]) solid('#c67d3a',0,0,z,1,1,1,arched(L,R,x=>top(x)-deep,.3));
  solid('#17131a',(L+R)/2,3.9,END,R-L,7.8,.05);
  for(const x of [L+.02,R-.02]) solid('#efe4d8',x,3.9,(5.5+END)/2,.05,7.8,END-5.5);

  // Kamin mit Sims, Vase und Kelchen
  const stoneTop=2.98, fireX=planeX(1060)*(b1[1]-LENS[2])/REACH, fireZ=b1[1]-.26;
  const [stones,st]=sheet(330,280);
  st.fillStyle='#c4b296';st.fillRect(0,0,330,280);
  for(let y=0;y<280;y+=8) for(let x=-random()*30,n;x<330;x+=n) {
    n=12+random()*34;
    st.fillStyle=['#efe2cb','#e4d3b6','#d9c8ab','#f3e9d6','#cdbb9d'][random()*5|0];
    st.fillRect(x,y,n-1,7);
  }
  const box2=(map,x,y,z,w,h)=>quad(map,[[x+w/2,y-h/2,z],[x-w/2,y-h/2,z],[x-w/2,y+h/2,z],[x+w/2,y+h/2,z]]);
  solid('#dccbb0',fireX,(FLOOR+stoneTop)/2,fireZ,2.56,stoneTop-FLOOR,.5);
  box2(texture(stones),fireX,(FLOOR+stoneTop)/2,fireZ-.255,2.56,stoneTop-FLOOR);
  const [hearth,he]=sheet(160,140);
  he.fillStyle='#0d0a0c';he.fillRect(0,0,160,140);
  const ember=he.createRadialGradient(80,122,4,80,122,60);
  ember.addColorStop(0,'#c9572a');ember.addColorStop(1,'#c9572a00');
  he.fillStyle=ember;he.fillRect(0,60,160,80);
  he.fillStyle='#1c1210';for(let i=0;i<5;i++) he.fillRect(28+i*22,104+i%2*8,34,8);
  he.strokeStyle='#3a3436';he.lineWidth=6;he.strokeRect(3,3,154,140);
  box2(texture(hearth),fireX,FLOOR+.66,fireZ-.262,1.26,1.12);
  solid('#2a2222',fireX,FLOOR+.045,fireZ-.12,2.75,.09,.85);
  solid('#4b3c35',fireX,stoneTop+.05,fireZ-.04,3.05,.1,.68);
  const shelf=stoneTop+.1, cup=new T.CylinderGeometry(.5,.22,1,14);
  for(const side of [-1,1]) {
    solid('#4a4038',fireX+side*1.05,shelf+.02,fireZ-.08,.13,.03,.13,round);
    solid('#4a4038',fireX+side*1.05,shelf+.09,fireZ-.08,.035,.14,.035,round);
    solid('#5d5147',fireX+side*1.05,shelf+.22,fireZ-.08,.14,.15,.14,cup);
  }
  solid('#75603d',fireX,shelf+.16,fireZ-.08,.17,.32,.17,round);
  for(let i=0;i<26;i++) {
    const a=i*2.4, r=.045*Math.sqrt(i);
    solid(i%3?'#b3122c':'#8d0d22',fireX+r*Math.cos(a),shelf+.6-r*.7,fireZ-.08+r*Math.sin(a),.13,.12,.13,ball);
    if(i%3===0) solid('#3f6a37',fireX+r*1.1*Math.cos(a),shelf+.4,fireZ-.08+r*Math.sin(a),.1,.14,.05,ball);
  }

  // Treppe an der Rückwand zum Durchgang rechts oben
  const STEPS=7, stairZ=b1[1]-.52, foot=-3.05, reach=(-b2[0]-.62+foot)/STEPS, grey='#b7b1aa';
  const rise=(LANDING-FLOOR)/(STEPS+1);
  for(let i=0;i<STEPS;i++) solid(grey,foot-(i+.5)*reach,FLOOR+(i+1)*rise,stairZ,reach+.05,.07,.86);
  const head=foot-STEPS*reach;
  solid(grey,head-.42,LANDING-.04,stairZ-.02,.9,.09,.95);
  for(const z of [stairZ-.43,stairZ+.43]) {
    rod(grey,[foot,FLOOR+.05,z],[head-.05,LANDING-.1,z],.12);
    rod(grey,[foot-.05,FLOOR+rise+.98,z],[head,LANDING+1.08,z],.08);
    rod(grey,[foot-.05,FLOOR+rise+.52,z],[head,LANDING+.6,z],.045);
    solid(grey,foot-.05,FLOOR+.64,z,.1,1.28,.1);
    solid(grey,head,(FLOOR+LANDING+1.2)/2,z,.12,LANDING+1.2-FLOOR,.12);
    for(let i=1;i<STEPS;i++) solid(grey,foot-i*reach,FLOOR+(i+.5)*rise+.52,z,.035,1.02,.035);
  }
  solid(grey,head-.8,(FLOOR+LANDING+1.2)/2,stairZ-.43,.12,LANDING+1.2-FLOOR,.12);
  for(const h of [.6,1.08]) solid(grey,head-.4,LANDING+h,stairZ-.43,.8,.07,.06);
  shade((foot+head)/2,stairZ,3,1.3);

  // Tür links in der Tapetenwand
  {
    const [u0]=onWall(left,476,400), u1=left.length-.03, mid=(u0+u1)/2, high=4.3;
    const angle=-Math.atan2(left.dir[1],left.dir[0]), n=[-left.dir[1],left.dir[0]];
    const at=(u,off)=>[left.a[0]+u*left.dir[0]+n[0]*off,left.a[1]+u*left.dir[1]+n[1]*off];
    const put=(color,u,y,off,w,h,d)=>{const [x,z]=at(u,off);solid(color,x,y,z,w,h,d,box,angle);};
    put('#e2ac62',mid,(FLOOR+high)/2,.02,u1-u0,high-FLOOR,.05);
    for(const u of [u0+.05,u1-.05]) put('#c98d45',u,(FLOOR+high)/2,.05,.11,high-FLOOR,.08);
    put('#c98d45',mid,high,.05,u1-u0,.12,.08);
    put('#6d6660',u0+.22,FLOOR+1.5,.09,.16,.04,.05);
  }

  // Esstisch mit weißem Tuch, Gedecken und Federstrauß
  const tableX=-2.2, tableZ=9.1, cloth=2.17, wide=3.3, deep=1.45, ebony='#2b2224';
  shade(tableX,tableZ,4.6,3.1);
  for(const x of [-1,1]) for(const z of [-1,1]) {
    const [lx,lz]=[tableX+x*(wide/2-.32),tableZ+z*(deep/2-.2)];
    solid(ebony,lx,FLOOR+.62,lz,.13,1.24,.13,round);
    for(const h of [.18,.45,.8]) solid(ebony,lx,FLOOR+h,lz,.19,.15,.19,ball);
  }
  solid('#fbf6ec',tableX,cloth-.03,tableZ,wide,.06,deep);
  // Überhang des Tuchs mit Falten und Zipfeln
  {
    const loop=[], count=36, half=[wide/2,deep/2];
    for(let side=0;side<4;side++) for(let i=0;i<count;i++) {
      const t=i/count*2-1, [x,z,nx,nz]=[[t*half[0],-half[1],0,-1],[half[0],t*half[1],1,0],[-t*half[0],half[1],0,1],[-half[0],-t*half[1],-1,0]][side];
      loop.push([x,z,nx,nz,Math.max(0,Math.abs(t)-.78)/.22,i+side*count]);
    }
    const verts=[];
    loop.forEach((p,i)=>{
      const q=loop[(i+1)%loop.length];
      const low=([x,z,nx,nz,tip,n])=>{const out=.05+.035*Math.sin(n*1.05);return [x+nx*out,-.44-.16*tip,z+nz*out];};
      const [a,b,c,d]=[[p[0],0,p[1]],[q[0],0,q[1]],low(q),low(p)];
      verts.push(...a,...b,...c,...a,...c,...d);
    });
    const skirt=new T.BufferGeometry();
    skirt.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    skirt.computeVertexNormals();
    solid('#fbf6ec',tableX,cloth,tableZ,1,1,1,skirt);
  }
  for(const [x,z] of [[-1.05,-.42],[0,-.42],[1.05,-.42],[-1.05,.42],[0,.42],[1.05,.42]]) {
    solid('#e9e4de',tableX+x,cloth+.012,tableZ+z,.44,.022,.44,round);
    solid('#ffffff',tableX+x,cloth+.13,tableZ+z,.2,.24,.2,new T.ConeGeometry(.5,1,8));
    solid('#6b5c4c',tableX+x-.32,cloth+.12,tableZ+z,.025,.24,.025,round);
    solid('#7d6d5a',tableX+x-.32,cloth+.29,tableZ+z,.12,.14,.12,cup);
  }
  solid('#54432f',tableX,cloth+.2,tableZ,.15,.4,.15,round);
  for(let i=0;i<30;i++) {
    const a=i*2.4, r=.052*Math.sqrt(i);
    solid(['#1d191b','#e8dccb','#7b5b38'][i%3],tableX+r*Math.cos(a),cloth+.68-r*.6,tableZ+r*Math.sin(a),.13,.2,.08,ball,a,0,.4);
  }

  // Dunkle Stühle mit Sprossenlehne und geflochtenem Sitz. Die Lehne steht bei z=-.3.
  function spindle(x,z,angle) {
    shade(x,z,1.25,1.25);
    place(x,FLOOR,z,angle);
    for(const s of [-.29,.29]) {
      solid(ebony,s,.92,-.3,.075,1.84,.075);
      solid(ebony,s,.39,.29,.08,.78,.08,round);
      for(const h of [.2,.42]) solid(ebony,s,h,0,.045,.045,.6);
    }
    for(const z2 of [-.3,.29]) solid(ebony,0,.3,z2,.6,.05,.045);
    solid('#e9d8b0',0,.8,0,.66,.09,.66);
    solid(ebony,0,.72,0,.64,.08,.62);
    solid(ebony,0,1.72,-.3,.62,.2,.06);
    solid(ebony,0,1.88,-.3,.4,.12,.06);
    for(const h of [1.02,1.42]) solid(ebony,0,h,-.3,.58,.07,.05);
    for(let i=0;i<5;i++) {
      solid(ebony,-.2+i*.1,1.36,-.3,.035,.64,.035,round);
      solid(ebony,-.2+i*.1,1.22,-.3,.06,.1,.06,ball);
    }
    place(0,0,0);
  }
  spindle(tableX+.62,8.08,.06);spindle(tableX-.62,8.08,-.08);
  spindle(tableX+1.05,10.12,Math.PI);spindle(tableX-.45,10.12,Math.PI);
  spindle(tableX-2.02,9.1,Math.PI/2);

  // Schwarze Anrichte mit Flaschen und Schalen
  {
    const [x,z]=[4.42,10.42], wood='#2f2829', w=1.05, h=1.4, d=.62;
    shade(x,z,1.9,1.4);
    place(x,FLOOR,z,-.12);
    solid(wood,0,h/2+.04,0,w,h-.1,d);
    solid('#3d3435',0,h,0,w+.12,.07,d+.1);
    for(const s of [-1,1]) {
      solid('#3f3637',s*.255,.45,-d/2-.012,.46,.68,.03);
      solid('#4a4041',s*.255,.45,-d/2-.026,.32,.54,.02);
      solid('#a59a8c',s*.05,.5,-d/2-.045,.03,.09,.03);
    }
    solid('#151113',0,1.06,-d/2-.01,.92,.38,.02);
    solid('#e4ded6',-.12,.95,-d/2-.03,.34,.07,.1,ball);
    for(const [bx,bh,c] of [[.36,.42,'#31220f'],[.25,.5,'#1d2a17'],[.14,.38,'#4d2a12']]) {
      solid(c,bx,h+.04+bh*.35,.05,.1,bh*.7,.1,round);
      solid(c,bx,h+.04+bh*.8,.05,.04,bh*.4,.04,round);
    }
    solid('#8a5a2c',.36,h+.2,-.14,.32,.32,.05,round,0,Math.PI/2);
    for(let i=0;i<3;i++) solid('#efe9e0',-.22,h+.06+i*.06,-.05,.5-i*.06,.05,.42-i*.05,round);
    place(0,0,0);
  }

  // Kiefernschreibtisch links mit Schreibmaschine
  {
    const [x,z]=[4.28,7.3], pine='#e09a4b', edge='#c67f35';
    shade(x,z,2.1,1.5);
    place(x,FLOOR,z);
    for(const s of [-1,1]) {
      solid(pine,s*.5,.66,0,.08,1.2,.52);
      solid(edge,s*.5,.05,0,.12,.1,.92);
    }
    solid(pine,0,.72,.18,.94,.85,.05);
    solid(edge,0,1.3,0,1.3,.08,.82);
    solid(pine,0,1.18,-.34,1,.18,.04);
    solid('#1b1719',.1,1.42,.05,.52,.16,.4);
    solid('#1b1719',.1,1.54,.13,.44,.12,.2);
    solid('#2c2628',.1,1.62,.15,.6,.07,.07,round,0,0,Math.PI/2);
    solid('#f5efe4',.1,1.73,.17,.32,.2,.012);
    solid('#f7f2e8',-.42,1.35,-.05,.28,.012,.36,box,.2);
    place(0,0,0);
  }

  // Polsterstuhl, zur Bühnenmitte gedreht
  {
    const [fabric,f]=sheet(96,96);
    f.fillStyle='#9a5a4c';f.fillRect(0,0,96,96);
    for(let i=0;i<70;i++) {
      f.fillStyle=['#c98a58','#5f6076','#7d3a3e','#d8b27a','#8a6a80'][i%5];
      f.beginPath();f.ellipse(random()*96,random()*96,3+random()*7,2+random()*4,random()*3,0,7);f.fill();
    }
    const stuff=texture(fabric), [x,z,angle]=[4.05,8.35,Math.PI/2+.35], dark='#38241d';
    shade(x,z,1.3,1.3);
    place(x,FLOOR,z,angle+Math.PI);
    for(const s of [-.3,.3]) {
      solid(dark,s,.9,-.32,.08,1.72,.08);
      solid(dark,s,.36,.32,.1,.72,.1,round);
      solid(dark,s,.55,.32,.14,.12,.14,ball);
    }
    solid(dark,0,.7,0,.72,.1,.74);
    solid(dark,0,1.72,-.32,.66,.16,.08);
    solid(dark,0,1.82,-.32,.34,.14,.08,ball);
    solid(dark,0,1.02,-.32,.6,.08,.06);
    for(const [y,z2,h,d] of [[.8,.02,.13,.68],[1.36,-.32,.6,.13]]) {
      const cushion=new T.Mesh(box,flatColor(stuff));
      cushion.applyMatrix4(new T.Matrix4().makeScale(h>.3?.5:.68,h,d).setPosition(0,y,z2).premultiply(base));
      group.add(cushion);
    }
    place(0,0,0);
  }

  // Topfpflanzen: blühende Bougainvillea links, Bambus rechts
  function pot(x,z) {
    shade(x,z,.9,.9);
    solid('#1c181a',x,FLOOR+.13,z,.3,.26,.3,round);
  }
  {
    const [x,z]=[4.95,6.72];
    pot(x,z);
    for(const [dx,dz] of [[-.05,0],[.05,.03],[0,-.04]]) rod('#a98350',[x+dx,FLOOR+.2,z+dz],[x+dx*2.4,FLOOR+1.15,z+dz*2],.05,round);
    for(let i=0;i<150;i++) {
      const a=i*2.4, h=random(), r=(.12+.3*Math.sin(Math.PI*(.12+h*.8)))*Math.sqrt(random()*.8+.2);
      const color=i%4===0?['#d61f72','#ef4f97'][i%8/4]:['#3c6b33','#54883f','#2f5829'][i%3];
      solid(color,x+r*Math.cos(a),FLOOR+.62+h*.95,z+r*Math.sin(a),.14,.045,.1,ball,a,random()-.5,random()-.5);
    }
  }
  {
    const [x,z]=[-6.12,7.05];
    pot(x,z);
    for(let i=0;i<6;i++) {
      const a=i*1.05;
      rod('#a98a4c',[x+.07*Math.cos(a),FLOOR+.2,z+.07*Math.sin(a)],[x+.1*Math.cos(a),FLOOR+1.2+.08*(i%3),z+.1*Math.sin(a)],.04,round);
    }
    for(let i=0;i<110;i++) {
      const a=i*2.4, h=random(), r=.1+.32*random(), tilt=.5+random()*.5;
      solid(['#5d7a33','#7c9640','#47662b'][i%3],x+r*Math.cos(a),FLOOR+.85+h*.85,z+r*Math.sin(a),.34,.018,.05,ball,-a,0,h>.5?tilt*.7:-tilt*.5);
    }
  }

  const merged=new T.BufferGeometry();
  merged.setAttribute('position',new T.Float32BufferAttribute(points,3));
  merged.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  group.add(new T.Mesh(merged,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
}
// Blende über der Bühne: gefalteter Stoff bis unter das Dach, davor geraffte Bögen mit goldener Borte
function pelmet({top,arched}) {
  const points=[], colors=[], light=new T.Vector3(.35,.72,-.6).normalize(), normal=new T.Vector3(), tint=new T.Color();
  function paint(geometry,color,low=.3) {
    const g=geometry.index?geometry.toNonIndexed():geometry, {position:p,normal:n}=g.attributes;
    tint.set(color);
    for(let i=0;i<p.count;i++) {
      points.push(p.getX(i),p.getY(i),p.getZ(i));
      const shade=low+(1.12-low)*Math.max(0,normal.fromBufferAttribute(n,i).dot(light));
      colors.push(tint.r*shade,tint.g*shade,tint.b*shade);
    }
  }
  // Stofffläche aus einer Formel, u von links nach rechts und v von oben nach unten
  function cloth(nu,nv,color,shape,low) {
    const spots=[], index=[];
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++) spots.push(...shape(i/nu,j/nv));
    for(let j=0;j<nv;j++) for(let i=0;i<nu;i++) {
      const a=j*(nu+1)+i, b=a+nu+1;
      index.push(a,b,a+1,a+1,b,b+1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(spots,3));
    g.setIndex(index);
    g.computeVertexNormals();
    paint(g,color,low);
  }
  function cord(path,radius,color) {
    paint(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),path.length*3,radius,6),color,.45);
  }
  const L=-10.2, R=8.5, lilac='#b678c6', deep='#a463b6', gold='#e3b356', HANG=5.52, SPAN=2.55;
  // Hinterer Stoff in unregelmäßigen Falten
  cloth(560,3,deep,(u,v)=>{
    const x=R+(L-R)*u, high=top(x)-.1;
    return [x,high+(4.62-high)*v,5.3+.05*Math.sin(x*15+1.3*Math.sin(x*1.9))+.012*Math.sin(x*37)];
  },.34);
  cord(Array.from({length:60},(_,i)=>{const x=R+(L-R)*i/59;return [x,4.64,5.23];}),.022,gold);
  // Fünf geraffte Bögen über der Bühnenöffnung
  for(let k=0;k<5;k++) {
    const from=2.5*SPAN-k*SPAN, low=u=>.24+.82*Math.sin(Math.PI*u)**.8;
    const drape=(u,v)=>{
      const sag=Math.sin(Math.PI*u);
      return [from-u*SPAN,HANG-low(u)*v,5.17-.1*sag*Math.sin(Math.PI*Math.min(1,v*.8+.1))-(.012+.03*sag)*Math.sin(v*Math.PI*11)];
    };
    cloth(36,66,lilac,drape,.36);
    cord(Array.from({length:25},(_,i)=>{const [x,y,z]=drape(i/24,1);return [x,y,z-.01];}),.026,gold);
    // Fransen
    for(let i=1;i<64;i++) {
      const [x,y,z]=drape(i/64,1), thread=new T.BoxGeometry(.02,.1,.012);
      thread.translate(x,y-.06,z-.01);paint(thread,i%2?gold:'#c9973f',.5);
    }
  }
  // Fallende Stoffbahnen mit Rosette zwischen den Bögen
  for(let k=0;k<=5;k++) {
    const x=2.5*SPAN-k*SPAN;
    const tail=(u,v)=>{
      const wide=.17+.1*v, drop=.78+.34*(1-Math.abs(2*u-1));
      return [x+wide*(1-2*u),HANG+.02-drop*v,5.03-.028*Math.cos(u*Math.PI*8)];
    };
    cloth(48,10,lilac,tail,.36);
    cord(Array.from({length:17},(_,i)=>{const [a,b,c]=tail(i/16,1);return [a,b,c-.01];}),.02,gold);
    const knot=new T.SphereGeometry(.085,14,10);
    knot.scale(1,1,.6);knot.translate(x,HANG-.02,4.97);paint(knot,gold,.45);
    const ring=new T.TorusGeometry(.1,.022,8,20);
    ring.translate(x,HANG-.02,4.99);paint(ring,'#c9973f',.5);
  }
  // Goldene Stange über den Bögen, Holzbinder als oberer Abschluss
  const rail=new T.CylinderGeometry(.045,.045,5*SPAN+.3,12);
  rail.rotateZ(Math.PI/2);rail.translate(0,HANG+.03,5.09);paint(rail,gold,.45);
  for(const side of [-1,1]) {
    const knob=new T.SphereGeometry(.1,14,10);
    knob.translate(side*(2.5*SPAN+.17),HANG+.03,5.09);paint(knob,gold,.45);
  }
  const arch=arched(L,R,x=>top(x)-.42,.2);
  arch.translate(0,0,5.08);paint(arch,'#c67d3a',.5);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  return new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
}
export function stageSet(img,frame) {
  const group=new T.Group();
  buildSet(img,frame,group);
  group.add(drapery(img),pelmet(frame));
  group.visible=false;
  return group;
}
// Vorhang, Blende und Rüschen mit dem Stoff aus dem Foto
function drapery(img) {
  const group=new T.Group(), smooth=new T.PlaneGeometry(), cloth=new T.PlaneGeometry(1,1,90,1), wave=cloth.attributes.position;
  for(let i=0;i<wave.count;i++) wave.setZ(i,.05*Math.sin(wave.getX(i)*70));
  function fabric(px,py,w,h,shape) {
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const c=canvas.getContext('2d');
    if(shape) {
      c.beginPath();
      shape.forEach(([a,b],i)=>i?c.lineTo(a-px,b-py):c.moveTo(a-px,b-py));
      c.clip();
    }
    c.drawImage(img,px*img.width/W,py*img.height/H,w*img.width/W,h*img.height/H,0,0,w,h);
    const tex=new T.CanvasTexture(canvas);
    tex.colorSpace=T.SRGBColorSpace;
    tex.wrapS=T.MirroredRepeatWrapping;
    return tex;
  }
  function hang(tex,from,to,bottom,top,z,repeat=1,mirror=1,geo=smooth) {
    tex.repeat.x=repeat;
    const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,alphaTest:.5}));
    mesh.rotation.y=Math.PI;
    mesh.scale.set((to-from)*mirror,top-bottom,1);
    mesh.position.set((from+to)/2,(top+bottom)/2,z);
    group.add(mesh);
  }
  const folds=fabric(6,480,60,220);
  hang(folds,5.6,8.5,0,6,5.56,6);
  hang(folds.clone(),-10.2,-5.6,0,6,5.56,11);
  // Seitlich geraffter Vorhang, rechts gespiegelt
  const tied=fabric(0,88,310,768,[[0,88],[292,88],[274,140],[238,233],[193,297],[148,351],[116,382],[74,418],[56,455],[70,540],[84,640],[94,720],[98,856],[0,856]]);
  hang(tied,4.477,6.375,.08,4.78,5.44,1,1,cloth);
  hang(tied.clone(),-6.375,-4.477,.08,4.78,5.44,1,-1,cloth);
  hang(fabric(130,742,1590,110),-10.2,8.5,0,.79,5.69,1.4);
  return group;
}

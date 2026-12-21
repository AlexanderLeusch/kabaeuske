import * as T from '../vendor/three.module.min.js';

// Räumliche Bühne aus dem Kulissenfoto. Boden und Wände bekommen das Bild so aufprojiziert,
// wie die Kamera es aufgenommen hat. So stimmt die Perspektive auch von seitlichen Plätzen.
const W=2083, H=856, LENS=[0,2.87,1.8], FRONT=6.1, FLOOR=.812;
// Die Decke liegt genau in der Sichtebene knapp unter der Blende im Foto. Wände und Decke schließen so ohne Lücke an.
const SLOPE=(5.32-97/H*5.24-LENS[1])/(FRONT-LENS[2]), roofAt=z=>LENS[1]+SLOPE*(z-LENS[2]);
// Fußpunkte der Wände im Foto, von links vorn über die Rückwand nach rechts vorn
// Ausschnitt der Tapete, der sich ohne Naht wiederholt
const PAPER=[305,190,97,208];
const outline=[[132,735],[525,612],[650,556],[1440,549],[1762,632],[2083,712]];

// Seitlicher Rand der Textur für die Wandstücke hinter dem Vorhang
const PAD=260;
const rowDepth=py=>(LENS[1]-FLOOR)/(LENS[1]-(5.32-py/H*5.24));
// Möbel vor den Wänden stehen als eigene Ebenen im Raum: Umriss und Standlinie im Foto
const furniture=[
  {foot:626,shape:[[1094,472],[1128,469],[1128,430],[1196,430],[1216,422],[1213,391],[1239,381],[1262,396],[1262,427],[1279,443],[1401,443],[1401,432],[1448,432],[1448,458],[1440,542],[1453,615],[1385,634],[1200,634],[1200,610],[1120,610],[1112,568],[1130,550],[1106,526],[1091,500]]},
  {foot:684,shape:[[290,520],[300,494],[345,480],[400,496],[440,496],[444,432],[492,436],[502,538],[588,546],[592,660],[520,668],[430,692],[330,698],[296,640]]},
  {foot:680,shape:[[1824,466],[1850,460],[1880,480],[1932,474],[1936,500],[1922,560],[1916,625],[1906,682],[1868,682],[1866,600],[1836,560]]}
];
export function cutouts(img) {
  const canvas=document.createElement('canvas');
  canvas.width=W+2*PAD;canvas.height=H;
  const c=canvas.getContext('2d',{willReadFrequently:true});
  c.translate(PAD,0);
  c.beginPath();
  for(const {shape} of furniture) {shape.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();}
  c.clip();
  c.drawImage(img,0,0,W,H);
  // Teppich zwischen den Beinen, Tapete und Wand hinter den Möbeln durchsichtig machen
  const data=c.getImageData(0,0,canvas.width,H), d=data.data, wide=canvas.width;
  const behind=new Uint8Array(wide*H), open=[];
  for(let i=0;i<d.length;i+=4) {
    const [r,g,b]=[d[i],d[i+1],d[i+2]], x=(i/4)%canvas.width-PAD, y=i/4/canvas.width|0;
    const carpet=y>(x<700?604:545) && r>135 && g/r>.72 && b/r<.8;
    const paper=(x<475 || x>1760) && y<672 && r>120 && r-g>(x>1760?34:52) && Math.abs(g-b)<44 && !(x<475 && r-b>95);
    const plaster=y<428 && x>1200 && x<1280 && r>150 && g/r>.8;
    if(carpet || plaster) d[i+3]=0;
    else if(paper) behind[i/4]=1;
    if(!d[i+3]) open.push(i/4);
  }
  // Tapete nur vom Rand her entfernen, sonst bekommen Polster und Blüten Löcher
  while(open.length) {
    const at=open.pop();
    for(const next of [at-1,at+1,at-wide,at+wide]) if(behind[next]) {behind[next]=0;d[next*4+3]=0;open.push(next);}
  }
  c.putImageData(data,0,0);
  return canvas;
}
// Vorhang, Blende, Souffleurkasten und Möbel stehen vor der Kulisse und werden aus dem Wandbild entfernt.
export function clean(img) {
  const canvas=document.createElement('canvas');
  canvas.width=W+2*PAD;canvas.height=H;
  const c=canvas.getContext('2d');
  c.translate(PAD,0);
  c.drawImage(img,0,0,W,H);
  const copy=(x,y,w,h,...to)=>c.drawImage(canvas,x+PAD,y,w,h,...to);
  function trace(shape) {c.beginPath();shape.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));}
  // Teppich ohne Souffleurkasten, Möbel und Schatten: ein sauberer Streifen über die ganze Breite
  c.save();
  trace([[190,704],[525,614],[612,581],[694,581],[700,562],[838,562],[838,551],[1440,551],[1762,634],[2050,704]]);c.clip();
  copy(660,580,110,122,180,580,1880,124);
  copy(660,580,110,3,180,549,1880,32);
  c.restore();
  copy(480,704,350,32,838,704,366,32);
  copy(1250,704,430,32,1690,704,393,32);
  // Kamin gespiegelt ergänzen, Rautenmuster hinter dem Tisch fortsetzen
  c.save();c.translate(2120,0);c.scale(-1,1);
  copy(948,388,84,166,948,388,84,166);
  c.restore();
  copy(842,434,122,118,1172,434,122,118);
  copy(842,434,122,118,1294,434,122,118);
  copy(842,434,24,118,1416,434,24,118);
  copy(1178,398,28,36,1178,398,86,36);
  copy(1178,380,20,18,1205,380,44,18);
  copy(1178,394,20,10,1246,394,30,10);
  // Tür und Wandstück hinter dem Klavierstuhl
  copy(475,340,51,80,475,420,51,196);
  copy(527,446,62,86,527,532,62,60);
  // Tapete auf beiden Seiten durchgehend neu bespannen, mit weißer Fußleiste
  const tile=document.createElement('canvas');
  const [tw,th]=PAPER.slice(2);
  tile.width=tw;tile.height=th;
  const t=tile.getContext('2d',{willReadFrequently:true});
  t.drawImage(canvas,PAPER[0]+PAD,PAPER[1],tw,th,0,0,tw,th);
  // Helligkeitsverlauf im Ausschnitt ausgleichen, damit keine Felder zu sehen sind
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
  c.fillStyle=c.createPattern(tile,'repeat');
  for(const shape of [
    [[-PAD,0],[180,0],[180,92],[290,115],[474,157],[474,630],[132,735],[-PAD,735]],
    [[1756,146],[1980,98],[2000,0],[W+PAD,0],[W+PAD,735],[2151,735],[1762,632]]
  ]) {trace(shape);c.fill();}
  copy(475,340,51,80,475,240,51,376);
  c.strokeStyle='#efe6dc';c.lineWidth=9;
  trace([[-PAD,730],[132,730],[474,626]]);c.stroke();
  trace([[1764,628],[2151,730],[W+PAD,730]]);c.stroke();
  return canvas;
}
// Vorhang, Blende und Rüschen mit dem Stoff aus dem Foto
function drapery(img) {
  const group=new T.Group();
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
  function hang(tex,from,to,bottom,top,z,repeat=1,mirror=1) {
    tex.repeat.x=repeat;
    const mesh=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,alphaTest:.5}));
    mesh.rotation.y=Math.PI;
    mesh.scale.set((to-from)*mirror,top-bottom,1);
    mesh.position.set((from+to)/2,(top+bottom)/2,z);
    group.add(mesh);
  }
  const folds=fabric(6,480,60,220);
  hang(folds,5.6,8.5,0,6,5.56,6);
  hang(folds.clone(),-10.2,-5.6,0,6,5.56,11);
  // Seitlich geraffter Vorhang, rechts gespiegelt
  const tied=fabric(0,88,310,768,[[0,88],[303,88],[286,140],[250,235],[205,300],[160,355],[128,388],[82,425],[64,455],[78,540],[92,640],[102,720],[106,856],[0,856]]);
  hang(tied,4.477,6.375,.08,4.78,5.53);
  hang(tied.clone(),-6.375,-4.477,.08,4.78,5.53,1,-1);
  hang(fabric(320,4,540,56),-10.2,8.5,4.4,7.6,5.5,4);
  hang(fabric(130,742,1590,110),-10.2,8.5,0,.79,5.69,1.4);
  return group;
}
export function stageSet(img) {
  function projected(canvas,transparent) {
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return new T.ShaderMaterial({
    side:T.DoubleSide,transparent,
    uniforms:{map:{value:map}},
    vertexShader:'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:`uniform sampler2D map; varying vec3 p;
      void main(){
        vec3 lens=vec3(${LENS.map(v=>v.toFixed(3)).join(',')});
        float k=max(p.z-lens.z,${(FRONT-LENS[2]).toFixed(3)})/${(FRONT-LENS[2]).toFixed(3)};
        vec2 hit=lens.xy+(p.xy-lens.xy)/k;
        gl_FragColor=texture2D(map,vec2(((.5-hit.x/12.75)*${W}.+${PAD}.)/${W+2*PAD}.,clamp((hit.y-.08)/5.24,.002,.998)));
        if(gl_FragColor.a<.4) discard;
        #include <colorspace_fragment>
      }`
  });
  }
  const material=projected(clean(img),false);
  const ground=outline.map(([px,py])=>{
    const x=6.375-px/W*12.75, y=5.32-py/H*5.24;
    const k=Math.max(1,(LENS[1]-FLOOR)/(LENS[1]-y));
    return [x*k,LENS[2]+k*(FRONT-LENS[2])];
  });
  // Seitenwände bis hinter den Vorhang verlängern
  function extend(a,b) {const t=(5.56-a[1])/(b[1]-a[1]);return [a[0]+(b[0]-a[0])*t,5.56];}
  ground.unshift(extend(ground[0],ground[1]));
  ground.push(extend(ground.at(-1),ground.at(-2)));
  const points=[];
  const quad=(a,b,c,d)=>points.push(...a,...b,...c,...a,...c,...d);
  for(let i=1;i<ground.length;i++) {
    const [ax,az]=ground[i-1], [bx,bz]=ground[i];
    quad([ax,FLOOR,az],[bx,FLOOR,bz],[bx,roofAt(bz),bz],[ax,roofAt(az),az]);
    quad([ax,FLOOR,az],[bx,FLOOR,bz],[bx,FLOOR,Math.min(bz,6.24)],[ax,FLOOR,Math.min(az,6.24)]);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const mesh=new T.Mesh(geometry,material);
  const pieces=[];
  for(const {foot,shape} of furniture) {
    const k=rowDepth(foot), z=LENS[2]+k*(FRONT-LENS[2]);
    const at=([px,py])=>[(6.375-px/W*12.75)*k,LENS[1]+(5.32-py/H*5.24-LENS[1])*k,z];
    const xs=shape.map(p=>p[0]), ys=shape.map(p=>p[1]);
    const [l,r,t,b]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];
    const corners=[[l,b],[r,b],[r,t],[l,t]].map(at);
    pieces.push(...[0,1,2,0,2,3].flatMap(i=>corners[i]));
  }
  const cut=new T.BufferGeometry();
  cut.setAttribute('position',new T.Float32BufferAttribute(pieces,3));
  mesh.add(new T.Mesh(cut,projected(cutouts(img),true)));
  // Holzdecke über der Bühne, von den vorderen Plätzen aus sichtbar
  const boards=document.createElement('canvas');
  boards.width=boards.height=512;
  const b=boards.getContext('2d');
  for(let i=0;i<16;i++) {
    b.fillStyle=['#8a4f22','#82491e','#8f5426','#7d451c'][i*7%4];
    b.fillRect(i*32,0,32,512);
    b.fillStyle='#4d2810';b.fillRect(i*32,0,1.5,512);
  }
  // Pfetten quer zur Blickrichtung mit weichem Schatten
  for(const y of [90,260,430]) {
    const g=b.createLinearGradient(0,y,0,y+52);
    g.addColorStop(0,'#4a260fcc');g.addColorStop(.3,'#a4642f');g.addColorStop(.8,'#965724');g.addColorStop(1,'#4a260f99');
    b.fillStyle=g;b.fillRect(0,y,512,52);
  }
  const planks=new T.CanvasTexture(boards);
  planks.colorSpace=T.SRGBColorSpace;planks.anisotropy=4;
  planks.wrapS=T.RepeatWrapping;planks.repeat.x=5;
  const near=5.47, far=Math.max(...ground.map(g=>g[1]))+.3;
  const lid=new T.Mesh(new T.PlaneGeometry(24,(far-near)*Math.hypot(1,SLOPE)),new T.MeshBasicMaterial({map:planks,side:T.DoubleSide}));
  lid.rotation.x=Math.PI/2-Math.atan(SLOPE);
  lid.position.set(0,roofAt((near+far)/2),(near+far)/2);
  mesh.add(lid,drapery(img));
  mesh.visible=false;
  return mesh;
}

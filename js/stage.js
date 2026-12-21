import * as T from '../vendor/three.module.min.js';

// Räumliche Bühne aus dem Kulissenfoto. Boden und Wände bekommen das Bild so aufprojiziert,
// wie die Kamera es aufgenommen hat. So stimmt die Perspektive auch von seitlichen Plätzen.
const W=2083, H=856, LENS=[0,2.87,1.8], FRONT=6.1, FLOOR=.812, TOP=6.7;
// Fußpunkte der Wände im Foto, von links vorn über die Rückwand nach rechts vorn
const outline=[[132,735],[525,612],[650,556],[1440,549],[1762,632],[2083,712]];

// Vorhang, Blende und Souffleurkasten stehen vor der Kulisse und werden aus dem Wandbild entfernt.
function clean(img) {
  const canvas=document.createElement('canvas');
  canvas.width=W;canvas.height=H;
  const c=canvas.getContext('2d');
  c.drawImage(img,0,0,W,H);
  function paper(x,y,w,h,shape) {
    const tile=document.createElement('canvas');
    tile.width=w;tile.height=h;
    tile.getContext('2d').drawImage(canvas,x,y,w,h,0,0,w,h);
    c.fillStyle=c.createPattern(tile,'repeat');
    c.beginPath();
    shape.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));
    c.fill();
  }
  paper(305,190,125,270,[[0,0],[318,0],[312,100],[245,255],[136,392],[130,856],[0,856]]);
  paper(1790,190,150,250,[[1948,0],[1955,95],[2000,190],[2083,310],[2083,0]]);
  c.drawImage(canvas,1250,703,430,33,1690,703,393,33);
  c.drawImage(canvas,600,640,235,60,838,596,366,107);
  c.drawImage(canvas,480,703,350,33,838,703,366,33);
  c.save();c.translate(0,190);c.scale(1,-1);
  c.drawImage(canvas,320,95,1620,95,320,95,1620,95);
  c.restore();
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
  hang(folds,5.6,7.9,0,6,5.56,6);
  hang(folds.clone(),-9.6,-5.6,0,6,5.56,11);
  // Seitlich geraffter Vorhang, rechts gespiegelt
  const tied=fabric(0,88,310,768,[[0,88],[303,88],[286,140],[250,235],[205,300],[160,355],[128,388],[82,425],[72,455],[92,540],[106,640],[114,720],[118,856],[0,856]]);
  hang(tied,4.477,6.375,.08,4.78,5.53);
  hang(tied.clone(),-6.375,-4.477,.08,4.78,5.53,1,-1);
  hang(fabric(320,4,540,56),-9.6,7.9,4.76,7.6,5.5,4);
  hang(fabric(130,742,1590,110),-9.6,7.9,0,.79,5.69,1.4);
  return group;
}
export function stageSet(img) {
  const map=new T.CanvasTexture(clean(img));
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{map:{value:map}},
    vertexShader:'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:`uniform sampler2D map; varying vec3 p;
      void main(){
        vec3 lens=vec3(${LENS.map(v=>v.toFixed(3)).join(',')});
        float k=max(p.z-lens.z,.1)/${(FRONT-LENS[2]).toFixed(3)};
        vec2 hit=lens.xy+(p.xy-lens.xy)/k;
        gl_FragColor=texture2D(map,clamp(vec2(.5-hit.x/12.75,(hit.y-.08)/5.24),.002,.998));
        #include <colorspace_fragment>
      }`
  });
  const ground=outline.map(([px,py])=>{
    const x=6.375-px/W*12.75, y=5.32-py/H*5.24;
    const k=Math.max(1,(LENS[1]-FLOOR)/(LENS[1]-y));
    return [x*k,LENS[2]+k*(FRONT-LENS[2])];
  });
  const points=[];
  const quad=(a,b,c,d)=>points.push(...a,...b,...c,...a,...c,...d);
  for(let i=1;i<ground.length;i++) {
    const [ax,az]=ground[i-1], [bx,bz]=ground[i];
    quad([ax,FLOOR,az],[bx,FLOOR,bz],[bx,TOP,bz],[ax,TOP,az]);
    quad([ax,FLOOR,az],[bx,FLOOR,bz],[bx,FLOOR,6.24],[ax,FLOOR,6.24]);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const mesh=new T.Mesh(geometry,material);
  // Dunkle Bühnendecke, von den vorderen Plätzen aus sichtbar
  const lid=new T.Mesh(new T.BoxGeometry(15.5,.1,7),new T.MeshBasicMaterial({color:0x3b2113}));
  lid.position.set(0,TOP,9.2);
  mesh.add(lid,drapery(img));
  mesh.visible=false;
  return mesh;
}

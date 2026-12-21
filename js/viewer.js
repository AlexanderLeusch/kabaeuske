import * as T from '../vendor/three.module.min.js';
import {buildRoom} from './auditorium.js';

export function viewer(panel,rows,resize) {
  const canvas=panel.querySelector('canvas'), pins=panel.querySelector('.pins');
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
  Object.assign(renderer.shadowMap,{enabled:true,autoUpdate:false,needsUpdate:true,type:T.PCFSoftShadowMap});
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(45,1,.05,60);
  const {positions,roof,front}=buildRoom(scene,rows,resize);
  new ResizeObserver(resize).observe(canvas.parentElement);
  function draw(focus,get,admin) {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width!==Math.floor(w*renderer.getPixelRatio()) || canvas.height!==Math.floor(h*renderer.getPixelRatio())) renderer.setSize(w,h,false);
    const detail=positions.find(p=>p.nr===focus);
    camera.aspect=w/h;
    // Bühnenblick: Kulisse und Dach zeigen, das von hinten gesehene Podium ausblenden.
    roof.visible=focus==='stage';
    front.visible=!roof.visible;
    renderer.shadowMap.needsUpdate=true;
    if (detail) {
      const {x,y,z}=detail.center;
      camera.position.set(x,y+2.55,z+2.55);
      camera.lookAt(x,y-.22,z+.17);
      camera.fov=2*Math.atan(Math.max(.315,.39/camera.aspect))*180/Math.PI;
    } else if (roof.visible) {
      // Augenhöhe auf Empore 3, zwischen den beiden mittleren Tischen von Empore 2
      camera.position.set(0,2.95,-4.75);
      camera.lookAt(0,1.55,7.4);
      camera.fov=2*Math.atan(Math.max(.31,.5/camera.aspect))*180/Math.PI;
    } else {
      camera.position.set(0,8.5,12.8);
      camera.lookAt(0,1.06,1.25);
      camera.fov=2*Math.atan(Math.max(.345,.565/camera.aspect))*180/Math.PI;
    }
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    const previous=document.activeElement?.dataset.pin;
    pins.replaceChildren();
    function pin(pos,nr,n) {
      const {x,y}=pos.clone().project(camera);
      const info=get(nr,n);
      const b=document.createElement(admin && n?'span':'button');
      b.style.left=(x+1)*50+'%';
      b.style.top=(1-y)*50+'%';
      b.dataset.pin=nr+'-'+n;
      b.className=n?'seat-pin':'table-pin';
      b.textContent=n||nr;
      b.setAttribute('aria-label',(n?'Platz '+n:'Tisch '+nr)+', '+info.status);
      b.setAttribute('aria-pressed',String(info.selected));
      b.toggleAttribute('disabled',info.disabled);
      b.onclick=info.click;
      const small=document.createElement('small');
      small.textContent=info.status;
      b.append(small);
      pins.append(b);
      if(previous===b.dataset.pin) b.focus({preventScroll:true});
    }
    if(detail) detail.seats.forEach((v,i)=>pin(v,focus,i+1));
    else if (!roof.visible) positions.forEach(t=>pin(t.center,t.nr,0));
  }
  return {draw};
}

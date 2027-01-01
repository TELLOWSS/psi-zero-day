import {loadSurfaces,surfacePass} from './Alloy';
import * as T from 'three';
import {officer} from './models';
import {release} from './Rig';
import type {Operator} from '../../engine/watch-campaign';
import type {Pilot} from '../../engine/watch-career';
import {WestGate} from '../../engine/watch-remaster';

// The dressing room uses the same skeleton, harness and surface geometry as combat.
export function fitting(el:HTMLCanvasElement){
  const gl=new T.WebGLRenderer({canvas:el,alpha:true,antialias:true});
  const scene=new T.Scene(),body=new T.Group(),camera=new T.PerspectiveCamera(32,1,.1,20);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const key=new T.DirectionalLight(0xffecd6,2.55),rim=new T.DirectionalLight(0x72dfff,4);
  key.position.set(4,6,4);rim.position.set(-4,3,-3);
  scene.add(body,key,rim,new T.HemisphereLight(0xddefff,0x7686a1,1.5));
  const floor=new T.Mesh(new T.CylinderGeometry(.86,.91,.076,64),new T.MeshPhongMaterial({color:0x203743}));
  floor.position.y=-.058;scene.add(floor);
  const ring=new T.Mesh(new T.RingGeometry(.78,.795,72),new T.MeshBasicMaterial({color:0x62ffef}));
  ring.rotation.x=-Math.PI/2;ring.position.y=-.015;scene.add(ring);
  let frame=0,angle=-.45,last=0,model:ReturnType<typeof officer>|undefined,example:WestGate|undefined;
  let dirty=true;
  let closed=false,maps:T.Texture[]=[];
  void loadSurfaces(new T.TextureLoader()).then(textures=>{
    if(closed){textures.forEach(t=>t.dispose());return}
    maps=textures;surfacePass(maps)(body);dirty=true;
  });
  function resize(){
    const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);
    gl.setPixelRatio(Math.min(2,devicePixelRatio));gl.setSize(w,h,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();
    camera.position.set(0,1.46,Math.max(5.12,3.75/camera.aspect));camera.lookAt(0,1.17,0);dirty=true;
  }
  function draw(now:number){
    frame=requestAnimationFrame(draw);
    if(!model||!example||(!dirty&&(reduced||now-last<33)))return;
    const dt=dirty?1:Math.min(.1,(now-last)*.001);last=now;dirty=false;
    model(example,reduced?0:now*.001,dt,true,undefined,angle,Infinity,reduced);
    gl.render(scene,camera);
  }
  const observer=new ResizeObserver(resize);observer.observe(el);resize();draw(0);
  return {
    display(id:Operator,p:Pilot){
      if(example?.operator!==id){release(body);model=officer(body,id,undefined,undefined,true);if(maps.length)surfacePass(maps)(body)}
      example=new WestGate('harbor',1,{}, {operator:id,difficulty:'standard'},undefined,false,undefined,'harbor',p);
      body.position.set(-example.player.x,0,-example.player.z);
      dirty=true;
    },
    rotate(delta:number){angle+=delta;dirty=true},
    turn(back:boolean){angle=back?Math.PI-.38:-.45;dirty=true},
    dispose(){closed=true;maps.forEach(t=>t.dispose());cancelAnimationFrame(frame);observer.disconnect();release(scene);gl.dispose()}
  };
}

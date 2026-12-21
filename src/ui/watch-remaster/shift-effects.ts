import {sortieEffects} from './sortie-effects';
import {arsenalEffects} from './arsenal-effects';
import * as T from 'three';
import {escortRadius} from '../../engine/watch-shift';
import {gate,type WestGate} from '../../engine/watch-remaster';

// One reusable pool per harbor view. A full salvo still uses a single bolt draw.
export function shiftEffects(scene:T.Scene,reduced=false){
  const group=new T.Group(),pose=new T.Object3D();
  scene.add(group);
  const updateSorties=sortieEffects(group);
  const updateArsenal=arsenalEffects(group);
  function batch(geometry:T.BufferGeometry,color:number,size:number){
    const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({color,side:T.DoubleSide}),size);
    mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(mesh);
    return mesh;
  }
  const xp=batch(new T.OctahedronGeometry(.22),0x36ffec,72);
  const blade=new T.Shape();
  blade.moveTo(-.85,0);blade.quadraticCurveTo(-.2,.64,.85,.15);
  blade.lineTo(.3,.03);blade.lineTo(.51,-.17);blade.quadraticCurveTo(-.1,.11,-.85,0);
  const blades=new T.InstancedMesh(new T.ExtrudeGeometry(blade,{depth:.09,bevelEnabled:true,
    bevelThickness:.028,bevelSize:.035,bevelSegments:2}),new T.MeshPhongMaterial({color:0x9e6530,
      specular:0xffebbd,shininess:38,emissive:0x512313}),8);
  blades.frustumCulled=false;group.add(blades);
  const edgeShape=new T.Shape();
  edgeShape.moveTo(-.85,0);edgeShape.quadraticCurveTo(-.2,.64,.85,.15);
  edgeShape.quadraticCurveTo(-.18,.37,-.85,0);
  const edge=batch(new T.ShapeGeometry(edgeShape).translate(0,0,.133),0xffe99a,8);
  const inset=batch(new T.CylinderGeometry(.132,.132,.16,12).rotateX(Math.PI/2).translate(0,.13,.09),0xff9224,8);
  const spindle=batch(new T.CylinderGeometry(.064,.064,.13,12).rotateX(Math.PI/2).translate(0,.13,.148),0xfffac7,8);
  const bolts=batch(new T.CylinderGeometry(.034,.034,1,5),0xffffff,48*6);
  const palette={split:new T.Color(0x5bffff),shield:new T.Color(0xffdf75),boots:new T.Color(0xe3adff)};
  const start=new T.Vector3(),end=new T.Vector3(),delta=new T.Vector3(),up=new T.Vector3(0,1,0);
  function ground(geo:T.BufferGeometry,color:number,opacity:number){
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity,depthWrite:false}));
    m.rotation.x=-Math.PI/2;group.add(m);return m;
  }
  const target=ground(new T.RingGeometry(.956,1,64),0xc85bff,.95);
  const flash=ground(new T.CircleGeometry(1,64),0xa011f5,.26);
  const timer=ground(new T.RingGeometry(.96,1,64),0xffffff,.9);
  const route=ground(new T.PlaneGeometry(.16,1),0xff4716,.85);
  const hull=ground(new T.RingGeometry(1.6,1.81,48),0x56fff2,.88);
  hull.position.set(gate.x,.075,gate.z);
  const blasts=Array.from({length:6},()=>ground(new T.RingGeometry(.83,1,36),0xd98aff,1));
  return (g:WestGate)=>{
    const a=g.shift,t=g.time;
    group.visible=!!a;
    if(!a)return;
    hull.visible=g.objective!=='exit';
    hull.scale.setScalar(g.rescue==='escort'?escortRadius/1.81:1);
    updateArsenal(g);
    updateSorties(a.sorties.active,t,reduced);
    xp.count=a.drops.length;
    for(const [i,d] of a.drops.entries()){
      pose.position.set(d.x,.45+.12*Math.sin(t*5+i),d.z);
      pose.rotation.set(.25,t*3+i,.12);pose.scale.setScalar(d.value===2?1.45:1);
      pose.updateMatrix();xp.setMatrixAt(i,pose.matrix);
    }
    const layers=[blades,edge,inset,spindle];
    for(const layer of layers)layer.count=a.blades.length;
    for(const [i,b] of a.blades.entries()){
      pose.position.set(b.x,1.06,b.z);
      pose.rotation.set(-Math.PI/2,0,Math.atan2(g.player.z-b.z,b.x-g.player.x)-Math.PI/2);
      pose.scale.setScalar(a.legend?1.45:1);pose.updateMatrix();for(const layer of layers)layer.setMatrixAt(i,pose.matrix);
    }
    bolts.count=0;
    for(const arc of a.arcs){
      const {a:from,b:to,kind,start:born}=arc;
      start.set(from.x,1.24,from.z);
      const w=(1-(t-born)/.21)*(a.legend?1.7:1);
      for(let i=1;i<=6;i++){
        const f=i/6,j=i===6?0:Math.sin(i*19+born*50)*.32;
        end.set(from.x+(to.x-from.x)*f+j,1.22+j,from.z+(to.z-from.z)*f-j);
        delta.subVectors(end,start);pose.scale.set(w,delta.length()+.045,w);
        pose.position.lerpVectors(start,end,.5);
        pose.quaternion.setFromUnitVectors(up,delta.normalize());pose.updateMatrix();
        bolts.setColorAt(bolts.count,palette[kind]);bolts.setMatrixAt(bolts.count++,pose.matrix);
        start.copy(end);
      }
    }
    for(const mesh of [...layers,xp,bolts])mesh.instanceMatrix.needsUpdate=true;
    if(bolts.instanceColor)bolts.instanceColor.needsUpdate=true;
    const m=a.mark;
    target.visible=timer.visible=flash.visible=!!m;
    if(m){
      const locked=t>=m.lock;
      target.material.color.setHex(locked?0xff3c0b:0xd379ff);
      flash.material.color.copy(target.material.color);
      for(const o of [flash,target,timer])o.position.set(m.x,.095,m.z);
      target.scale.setScalar(4.7);flash.scale.setScalar(4.7);
      timer.scale.setScalar(4.7*(m.impact-t)/(m.impact-m.lock+1.75));
    }
    const r=a.raider;
    route.visible=!!r;
    hull.material.color.setHex(r?0xff502a:0x56fff2);
    if(r){
      route.position.set(r.x/2,.067,(gate.z+r.z)/2);
      route.scale.y=Math.hypot(r.x,r.z-gate.z);
      route.rotation.z=Math.atan2(r.x,r.z-gate.z);
    }
    blasts.forEach((b,i)=>{
      const field=a.fields[i];b.visible=!!field;if(!field)return;
      b.material.color.setHex(field.radius===4.7?0xff7040:0xdf83ff);
      const u=(t-field.time)/.48;
      b.position.set(field.x,.18,field.z);b.scale.setScalar(field.radius*Math.sqrt(u));
      b.material.opacity=1-u;
    });
  };
}

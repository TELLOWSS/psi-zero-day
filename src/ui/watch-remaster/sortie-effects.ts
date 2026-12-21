import * as T from 'three';
import {courierPosition,pickupRadius,type Sortie} from '../../engine/watch-sortie';
import {Parts,ice,amber} from './parts';

const mint=0x4affb8,violet=0xdc84ff,steel=0x364d68,carbon=0x0d1629,white=0xe7f5ff;
function payload(index:number){
  const body=new Parts(),light=new Parts(),root=new T.Group();
  if(index<2){
    const tint=index?mint:amber;
    body.plate(0,0,0,1.42,.72,1.08,carbon);
    body.plate(0,.34,0,1.54,.19,1.16,index?white:0xf07217);
    for(const side of [-1,1]){
      body.plate(side*.57,0,0,.16,.98,1.22,steel);
      light.box(0,.12,side*.56,.84,.08,.06,tint);
      light.box(side*.575,.51,0,.12,.04,.63,tint);
    }
    if(index){
      light.box(0,.472,0,.23,.07,.81,0x098858);
      light.box(0,.472,0,.79,.07,.23,0x098858);
    }else for(const x of [-.31,0,.31]){
      body.tube(x,.51,0,.132,.132,.74,steel,Math.PI/2);
      light.tube(x,.51,-.43,.13,.02,.21,amber,Math.PI/2);
    }
  }else if(index===2){
    // Twin nacelles and an exposed, suspended cargo cell.
    body.oval(.12,0,0,.97,.36,.42,steel);
    body.oval(.47,.2,0,.51,.23,.29,carbon);
    light.oval(.63,.21,0,.38,.2,.23,violet);
    body.box(-.18,0,0,.47,.13,1.7,white);
    for(const side of [-1,1]){
      const z=side*.73;
      body.tube(-.24,0,z,.19,.25,1.23,carbon,0,-Math.PI/2);
      body.plate(-.24,.16,z,.76,.13,.39,0x9656e3);
      light.tube(-1.08,0,z,.19,.01,.47,violet,0,-Math.PI/2);
      light.box(-.2,.24,z,.59,.044,.1,white);
      body.line([-.45,.07,z],[-.88,.57,z+side*.14],.13,steel);
    }
    light.box(-.27,-.33,0,.58,.58,.58,amber,.78,0,.78);
  }else{
    for(let i=0;i<3;i++){
      const angle=Math.PI*2*i/3,x=Math.cos(angle),z=Math.sin(angle);
      body.line([x*.53,.35,z*.53],[x*.34,-.45,z*.34],.17,steel);
      light.box(x*.53,.37,z*.53,.16,.15,.16,ice);
    }
    body.tube(0,-.49,0,.62,.42,.21,carbon);
    light.box(0,.12,0,.51,.51,.51,ice,Math.PI/4,0,Math.PI/4);
    light.tube(0,-.35,0,.51,.56,.07,white);
  }
  body.build(root);light.build(root,true);
  return root;
}

export function sortieEffects(parent:T.Group){
  const root=new T.Group();
  parent.add(root);
  const models=Array.from({length:6},(_,i)=>payload(i));
  root.add(...models);
  const pads=Array.from({length:3},()=>{
    const disc=(geom:T.BufferGeometry,opacity:number)=>{
      const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({transparent:true,opacity,depthWrite:false}));
      mesh.rotation.x=-Math.PI/2;root.add(mesh);return mesh;
    };
    return {rim:disc(new T.RingGeometry(pickupRadius-.096,pickupRadius,48),.96),
      glow:disc(new T.CircleGeometry(pickupRadius,48),.23)};
  });
  const dots=new T.InstancedMesh(new T.OctahedronGeometry(.112),new T.MeshBasicMaterial(),40);
  dots.frustumCulled=false;
  const transform=new T.Matrix4();
  root.add(dots);
  return (event:Sortie|undefined,time:number,reduced:boolean)=>{
    root.visible=!!event;
    if(!event)return;
    const {kind,points,step,direction}=event,t=reduced?0:time;
    for(const model of models)model.visible=false;
    for(const [i,{rim,glow}] of pads.entries()){
      const p=points[i];
      rim.visible=glow.visible=!!p;
      if(!p)continue;
      const circuit=kind==='circuit',courier=kind==='courier';
      const color=circuit?(i===step?ice:i<step?mint:0x8698bc):courier?violet:i?mint:amber;
      rim.material.color.setHex(color);glow.material.color.setHex(color);
      rim.position.set(p.x,.092,p.z);glow.position.set(p.x,.08,p.z);
      const size=!circuit||i===step?1:i<step?.23:.65;
      rim.scale.setScalar(size);glow.scale.setScalar(size);
      glow.material.opacity=.19+.065*Math.cos(t*5);
      if(circuit&&i<step)continue;
      const model=models[circuit?i+3:courier?2:i]!;
      model.visible=true;model.scale.setScalar(size);
      model.position.set(p.x,(courier?1.49:.81)+.09*Math.sin(t*3+i),p.z);
      model.rotation.y=courier?-Math.atan2(8*Math.PI*Math.cos((time-event.start)/(event.until-event.start)*2*Math.PI)*direction,20*direction):circuit?t*1.5:Math.sin(t)*.13;
    }
    dots.count=0;
    if(kind==='courier'){
      dots.material.color.setHex(violet);
      for(let i=1;i<=40;i++){
        const u=i/40;
        if(u<(time-event.start)/(event.until-event.start))continue;
        const p=courierPosition(u,direction);
        dots.setMatrixAt(dots.count++,transform.makeTranslation(p.x,.22,p.z));
      }
    }else if(kind==='circuit'){
      dots.material.color.setHex(ice);
      for(let i=step;i<points.length-1;i++){
        const a=points[i]!,b=points[i+1]!;
        for(let j=3;j<18;j++){
          const u=(j+t*4%1)/20;
          dots.setMatrixAt(dots.count++,transform.makeTranslation(a.x+(b.x-a.x)*u,.18,a.z+(b.z-a.z)*u));
        }
      }
    }
    if(dots.count)dots.instanceMatrix.needsUpdate=true;
  };
}

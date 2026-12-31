import * as T from 'three';
import type {WorkfaceSpecies,Hazard} from '../../domain/patrol-survivors';
import {Parts,amber,red} from '../watch-remaster/parts';
import {debrisElevation} from '../survivors-animation-rig';
import {craneAttackElevation} from '../survivors-industrial-art';
import {depth} from './projection';
import {pool} from './yard';
import {turnTo} from './motion';
import type {ProjectileFeedback} from '../../domain/survivors-projectile-feedback';

const sides=[-1,1],steel=0x718b9a,edge=0xb7cdd6,dark=0x192633,paint=0xea911e,glass=0x18405b;
const half=Math.PI/2;
type Model=WorkfaceSpecies|'hoist'|'transformer';

export function plant(kind:Model){
  const root=new T.Group(),body=new T.Group(),p=new Parts(),lamps=new Parts();
  root.add(body);
  const wheels:T.Mesh[]=[];
  const mobile=['forklift','excavator','rebar_rack','pump_trolley'].includes(kind);
  if(mobile){
    p.plate(0,11,0,39,9,58,dark);
    for(const s of sides){
      for(const t of sides){
        const hub=new Parts();
        hub.tube(0,0,0,9,9,9,0x12171c,0,half);
        hub.tube(s*4,0,0,5,5,2,steel,0,half);
        hub.box(s*5,0,0,1,2,7,edge);
        const tyre=hub.build(root);tyre.position.set(s*19,9,t*19);wheels.push(tyre);
      }
      lamps.box(14*s,14,30,6,3,2,0xffdf99);
      lamps.box(14*s,14,-30,6,3,2,red);
    }
  }
  if(kind==='forklift'||kind==='excavator'){
    p.plate(0,21,-6,42,15,43,paint);
    p.box(0,36,-4,28,20,23,glass);
    p.box(0,47,-4,34,4,30,paint);
    for(const s of sides){
      for(const t of sides)p.box(s*15,36,-4+t*12,3,22,3,dark);
      p.box(s*15,22,-28,9,5,2,steel);
      if(kind==='forklift'){
        p.box(s*12,34,23,5,58,6,dark);
        p.box(s*12,32,27,2,50,2,edge);
        p.box(s*12,8,36,4,3,26,steel);
      }else{
        p.plate(s*19,9,0,11,18,58,dark);
        for(let z=-25;z<26;z+=6)p.box(s*19,18,z,12,2,3,steel);
      }
    }
    if(kind==='excavator'){
      p.line([0,19,14],[0,52,31],9,paint);
      p.line([0,52,31],[0,16,47],7,paint);
      p.line([0,43,28],[0,20,37],3,edge);
      p.box(0,12,44,25,14,11,steel,.4);
      for(let i=-2;i<=2;i++)p.box(5*i,5,39,3,4,9,dark);
    }else{
      p.box(0,58,23,30,5,6,steel);p.box(0,18,23,30,7,7,paint);
    }
    lamps.tube(10,52,-9,3,3,6,amber);
  }else if(kind==='rebar_rack'||kind==='scaffold_tubes'){
    const rack=kind==='rebar_rack',y=rack?18:4;
    for(const s of sides){
      p.box(0,y,20*s,43,5,7,paint);
      for(const t of sides)p.box(t*19,y+11,20*s,4,24,5,paint);
    }
    for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
      p.tube(i*6,y+5+j*6,0,3,3,64,rack?0x9d5740:edge,half);
      p.tube(i*6,y+5+j*6,32,2,2,1,dark,half);
    }
  }else if(kind==='pump_trolley'||kind==='coolant_manifold'||kind==='transformer'){
    const cart=kind==='pump_trolley',base=cart?15:2;
    p.plate(0,base+15,0,36,30,cart?52:38,cart?0x3878aa:0x427672);
    for(const s of sides){
      for(let i=-3;i<=3;i++)p.box(s*19,base+15,i*5,4,25,2,steel);
      p.tube(s*10,base+34,0,4,4,12,edge);
      p.tube(s*10,base+39,0,5,5,3,red);
    }
    p.box(0,base+19,cart?27:20,19,14,4,dark);
    lamps.box(0,base+20,cart?29:22,11,4,1,0x61ffbe);
    if(kind==='transformer'){
      for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)p.tube(i*12,base+32+j*4,-12,3,4,3,0xe2ded4);
      p.box(0,base+8,22,9,9,1,paint,0,.78);
    }else p.hose([[-10,base+38,0],[-22,base+45,6],[-24,base+7,19],[0,base+3,27],[10,base+38,0]],2,dark);
  }else if(kind==='chemical_drum'||kind==='curing_heater'||kind==='gas_cylinders'){
    if(kind==='gas_cylinders'){
      for(const s of sides){
        p.tube(s*7,17,0,6,6,32,s===1?0x529591:0xafc837);
        p.tube(s*7,35,0,3,6,5,edge);p.box(s*7,40,0,8,4,3,red);
      }
      p.box(0,14,0,29,4,13,dark);
    }else if(kind==='curing_heater'){
      p.box(0,4,0,28,6,34,dark);
      p.tube(0,19,0,13,13,36,paint,half);
      lamps.tube(0,19,19,10,10,2,0xff5020,half);
      for(let i=-2;i<=2;i++)p.box(i*4,19,21,2,21,2,steel);
    }else{
      p.tube(0,17,0,13,13,33,0xe5bb36);
      for(const y of [2,10,23,33])p.tube(0,y,0,14,14,2,dark);
      p.box(0,17,13,9,9,1,edge,0,.785);
    }
  }else{
    for(const s of sides)p.box(0,3,s*17,52,6,8,0x996436);
    if(kind==='masonry'){
      for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)p.box(i*16,10+j*9,0,15,8,40,(i+j)%2?0x937267:0xb09172);
    }else if(kind==='ductwork'){
      p.box(0,22,0,43,32,45,edge);p.box(0,22,23,39,28,2,dark);
      for(const s of sides)p.box(0,22,20*s,46,35,3,steel);
    }else{
      for(let i=0;i<5;i++)p.box(0,8+i*4,0,57,3,45,i%2?steel:0xc28a48);
    }
    for(const s of sides)p.box(s*16,18,0,4,32,47,paint);
    if(kind==='hoist'){
      for(const s of sides){
        for(const t of sides)p.line([s*18,30,t*19],[0,60,0],2,paint);
        p.line([s*8,73,0],[s*14,255,0],1.3,steel);
        p.tube(0,72,s*8,9,9,3,dark,half);
        lamps.box(s*10,73,0,4,5,6,red);
      }
      p.plate(0,69,0,23,21,14,paint);
      p.tube(0,72,0,5,5,21,edge,half);
      p.hose([[0,63,0],[0,56,0],[-4,52,0],[-10,56,0]],2,steel);
    }
  }
  p.build(body);
  if(mobile||kind==='hoist'||kind==='transformer'||kind==='coolant_manifold'||kind==='curing_heater')lamps.build(body,true);
  root.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=true});
  return {root,body,wheels};
}

export function equipmentKind(h:Hazard){
  if(h.type==='CRANE_BOSS')return 'hoist';
  if(h.isStageBoss)return h.type==='FALLING_DEBRIS'?'formwork_panel':h.type==='GAS_LEAK'?'coolant_manifold':undefined;
  return h.species??(h.type==='FALLING_DEBRIS'?'masonry':undefined);
}

export function machinery(scene:T.Scene,map:T.Texture){
  const rigs=new Map<Model,ReturnType<typeof make>[]>();
  function make(kind:Model){
    const rig=plant(kind);scene.add(rig.root);
    return {...rig,shadow:pool(scene,map,0,93,90,.75),used:false,id:'',kick:0};
  }
  function draw(h:Hazard,kind:Model,angle:number,distance:number,dt:number,t:number,reduced:boolean,events:readonly ProjectileFeedback[]){
    const group=rigs.get(kind)??[];rigs.set(kind,group);
    let unit=group.find(v=>!v.used&&v.id===h.id)??group.find(v=>!v.used);
    if(!unit){unit=make(kind);group.push(unit)}
    unit.used=true;
    const {body,root,shadow,wheels}=unit,m=h.motion;
    const lifted=h.type==='FALLING_DEBRIS';
    root.visible=shadow.visible=!lifted||m?.phase!=='warning'||m.timer<=.3;
    root.position.set(h.x,0,depth(h.y));shadow.position.set(h.x,1,depth(h.y));
    const scale=h.isStageBoss?1.68:lifted?.82:1;
    root.scale.setScalar(scale);shadow.scale.setScalar(scale);
    const aim=m&&(m.phase==='charge'||m.phase==='warning')?Math.atan2(m.directionX,depth(m.directionY)):angle;
    if(unit.id!==h.id){unit.id=h.id;unit.kick=0;root.rotation.y=wheels.length?aim:.32}
    if(wheels.length&&(distance||m?.phase==='warning'))root.rotation.y=turnTo(root.rotation.y,aim,22,dt);
    for(const wheel of wheels)wheel.rotation.x+=distance/(9*scale);
    unit.kick=!reduced&&events.some(e=>e.phase==='impact'&&e.targetId===h.id)?.085:unit.kick*Math.exp(-dt*18);
    const y=lifted&&!reduced?debrisElevation(m?.phase??'fall',m?.timer??0):kind==='hoist'?craneAttackElevation(h,reduced):0;
    body.position.y=y/scale;
    body.rotation.x=unit.kick+(m?.phase==='charge'&&!reduced?-.06:0);
    body.rotation.z=kind==='hoist'&&!reduced?.046*Math.sin(t*2):0;
    shadow.material.opacity=.75-y*.004;
  }
  return {draw,reset(){for(const group of rigs.values())for(const v of group){v.used=false;v.root.visible=v.shadow.visible=false}}};
}

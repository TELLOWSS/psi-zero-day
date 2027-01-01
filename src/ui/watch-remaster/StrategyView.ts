import * as T from 'three';
import {coverRadius,walls} from '../../engine/watch-strategy';
import type {WestGate} from '../../engine/watch-remaster';
import {officer,Parts} from './models';

function ring(parent:T.Group,size:number,tint:number){
  const band=new T.Mesh(new T.RingGeometry(size-.045,size,48),
    new T.MeshBasicMaterial({color:tint,transparent:true,opacity:.68,depthWrite:false}));
  band.rotation.x=-Math.PI/2;band.position.y=.075;parent.add(band);
  return band;
}
function barricade(root:T.Group){
  const base=new T.Group(),slabs=new T.Group(),pieces=new T.Group();
  root.add(base);base.add(slabs,pieces);
  const b=new Parts(),paint=new Parts(),rubble=new Parts();
  b.plate(0,.14,0,2.35,.28,.75,0x353f49);
  b.plate(0,.44,0,2.25,.5,.52,0x87909a);
  b.plate(0,.75,0,2.17,.14,.39,0xd0d5d2);
  for(const side of [-1,1]){
    b.box(side*.94,.42,0,.14,.83,.58,0x202a34);
    for(let j=-3;j<=3;j++)b.box(j*.245,.45,side*.266,.116,.39,.016,j%2?0xf8a32b:0x1e252b,0,-.42);
    paint.box(side*.94,.85,0,.145,.055,.4,0x9efffc);
  }
  b.build(slabs);const stripe=paint.build(slabs,true);
  for(let i=0;i<14;i++)rubble.box(Math.sin(1.92*i)*1.14,.067,Math.cos(i*3.5)*.58,
    .16+i%4*.09,.14,.24,i%3?0x707980:0xa88e5e,i*.22,.3,i*2);
  rubble.build(pieces);
  const area=ring(base,coverRadius,0x66ffe0);
  return (g:WestGate,i:number,reduced:boolean)=>{
    const wall=g.strategy.covers[i]!,age=g.time-wall.broken;
    base.position.set(wall.x,0,wall.z);
    area.visible=slabs.visible=wall.hp>0;pieces.visible=!wall.hp;
    const active=g.strategy.cover(g.player)===wall;
    area.material.opacity=active?1:.24;
    const color=wall.hp===1?0xff822b:0x64ffd7;
    area.material.color.setHex(color);stripe.material.color.setHex(color);
    slabs.scale.y=wall.hp===1?.65:1;
    slabs.rotation.z=reduced?0:Math.max(0,.15-g.time+wall.hit)*.36;
    pieces.position.y=reduced||age>.48?0:4.9*age*(.48-age);
    pieces.scale.setScalar(reduced?1:Math.min(1,.48+age*1.2));
  };
}
export function strategyView(parent:T.Group,reduced:boolean,finish:(root:T.Object3D)=>void){
  const root=new T.Group(),crew=new T.Group(),partner=new T.Group();
  parent.add(root);root.add(crew);crew.add(partner);
  const covers=walls.map(()=>barricade(root)),link=ring(crew,.87,0x62ff9c);
  const units=new Map<string,{body:T.Group;pose:ReturnType<typeof officer>}>();
  const crown=ring(root,1.82,0xff435b);
  const turrets=[-1,1].map(side=>{
    const stand=new T.Group(),parts=new Parts(),lamp=new Parts();
    root.add(stand);
    parts.plate(0,.24,0,1.16,.46,1.04,0x273749);
    parts.tube(0,.65,0,.34,.47,.58,0x9b353c);
    for(const x of [-.2,.2]){
      parts.tube(x,1,.22,.12,.158,.9,0x47596d,Math.PI/2);
      lamp.tube(x,1,.68,.087,.087,.04,0xff2858,Math.PI/2);
    }
    parts.build(stand);lamp.build(stand,true);ring(stand,1,0xff365e);
    const beam=new T.Mesh(new T.BoxGeometry(.048,.048,1),new T.MeshBasicMaterial({color:0xff315c,transparent:true,opacity:.7}));
    root.add(beam);
    return {stand,beam,side};
  });
  return (g:WestGate,t:number,dt:number,hidden:boolean)=>{
    root.visible=!hidden;if(hidden)return;
    const s=g.strategy,a=s.ally,b=g.boss;
    covers.forEach((fn,i)=>fn(g,i,reduced));
    crew.visible=g.time<s.until;
    if(crew.visible){
      let model=units.get(s.squadmate);
      if(!model){
        const body=new T.Group();partner.add(body);
        model={body,pose:officer(body,s.squadmate)};
        finish(body);units.set(s.squadmate,model);
      }
      for(const unit of units.values())unit.body.visible=unit===model;
      const joint=g.time-s.jointAt<1.5;
      link.position.set(a.x,.08,a.z);link.scale.setScalar(joint?1.58:1);
      link.material.color.setHex(joint?0xffd256:0x60ff9e);
      model.pose({player:a,showWorker:false,rescue:'safe',charge:0,skillTime:joint?1:0,dash:0,dodgePeriod:2.6,shift:undefined},
        t,dt,false,undefined,undefined,Infinity,reduced);
    }
    crown.visible=!!b&&s.rage;
    if(b&&s.rage){crown.position.set(b.x,.18,b.z);crown.scale.setScalar(reduced?1:1+.12*Math.cos(6*t))}
    turrets.forEach(({stand,beam,side},i)=>{
      const f=s.flanks[i];
      beam.visible=false;stand.visible=!!f?.live;
      if(!f?.live)return;
      stand.position.set(f.x,0,f.z);stand.rotation.y=Math.atan2(g.player.x-f.x,g.player.z-f.z);
      const lock=g.effects.find(e=>e.kind==='alarm'&&e.from?.x===f.x&&e.time===s.salvoAt);
      if(!lock||reduced)return;
      const dx=lock.x-f.x,dz=lock.z-f.z;
      beam.visible=true;beam.position.set(f.x+dx/2,.96,f.z+dz/2);
      beam.scale.z=Math.hypot(dx,dz);beam.rotation.y=Math.atan2(dx,dz);
      beam.material.opacity=.65+.2*Math.sin(9*t+side);
    });
  };
}

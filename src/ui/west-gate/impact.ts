import * as T from 'three';
import type {ProjectileFeedback} from '../../domain/survivors-projectile-feedback';
import {depth} from './projection';

export function impactType(e:ProjectileFeedback){
  if(e.phase!=='impact')return;
  if(e.worker||e.actorKind==='UNHELMETED')return e.finishing?'rescue':'guide';
  if(e.blocked)return 'blocked';
  if(e.actorKind==='GAS_LEAK')return 'gas';
  return e.critical||e.finishing?'heavy':'metal';
}

// All effects consume the existing contact stream. Positions are ground
// coordinates, never inferred from sprites or used to change hit detection.
export function impacts(scene:T.Scene){
  const capacity=240,positions=new Float32Array(capacity*6),colors=new Float32Array(capacity*6);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('color',new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage));
  const lines=new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
  lines.frustumCulled=false;scene.add(lines);
  const light=new T.PointLight(0xffbd74,0,190,1.7);scene.add(light);
  const chips=Array.from({length:capacity},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,ttl:0,life:0,color:new T.Color(),gravity:0}));
  let index=0;
  function update(events:readonly ProjectileFeedback[],dt:number,amount:number,flash:boolean){
    light.intensity=flash?light.intensity*Math.exp(-dt*28):0;
    for(const e of events){
      const type=impactType(e);if(!type)continue;
      const care=type==='guide'||type==='rescue',heavy=type==='heavy',gas=type==='gas';
      const color=care?0x44ffde:gas?0xa3ff85:type==='blocked'?0x82d8ff:heavy?0xff9e36:0xffc068;
      const count=Math.ceil((heavy?34:type==='rescue'?18:care?4:12)*amount);
      if(flash&&type!=='guide'){
        light.position.set(e.x,36,depth(e.y)+18);light.color.setHex(color);
        light.intensity=heavy?6200:1900;
      }
      for(let j=0;j<count;j++){
        const chip=chips[index++%capacity]!;
        const a=j*2.4+index*.57,speed=(care?32:heavy?164:95)*(.32+.68*(index*31%101)/100);
        const direction=care||gas?a:a*.32+e.angle+Math.PI;
        Object.assign(chip,{x:e.x,z:depth(e.y),y:care?23:15,
          vx:Math.cos(direction)*speed,vy:(care?65:118)+Math.sin(j*2.71)*46,vz:Math.sin(direction)*speed,
          gravity:care||gas?75:650,life:care?.48:.25+(index%9)*.02});
        chip.ttl=chip.life;chip.color.setHex(j%4===0?0xfff7e1:color);
      }
    }
    let n=0;
    for(const c of chips){
      if((c.ttl-=dt)<=0||amount===0)continue;
      c.vy-=c.gravity*dt;
      c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;
      if(c.y<1){c.y=1;c.vy*=-.36;c.vx*=.6;c.vz*=.6}
      const k=n*6,f=c.ttl/c.life;
      positions[k]=c.x;positions[k+1]=c.y;positions[k+2]=c.z;
      positions[k+3]=c.x-c.vx*.057;positions[k+4]=c.y-c.vy*.057;positions[k+5]=c.z-c.vz*.057;
      colors[k]=c.color.r*f*3;colors[k+1]=c.color.g*f*3;colors[k+2]=c.color.b*f*3;
      n++;
    }
    geo.setDrawRange(0,n*2);geo.attributes.position!.needsUpdate=geo.attributes.color!.needsUpdate=true;
  }
  return update;
}
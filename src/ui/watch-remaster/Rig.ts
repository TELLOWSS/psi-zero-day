import * as T from 'three';
import {Parts} from './parts';
import type {Pilot} from '../../engine/watch-career';
import type {Mission} from '../../engine/watch-route';

export const paint={
  harbor:0xff993a,tunnel:0xffdf82,tower:0xb694ff,plant:0x62f995,demolition:0xff6345,offshore:0x51aeff,
  rail:0xf3d4a5,solar:0xffb72b,wind:0x88ffff,cryo:0x75afff,forge:0xff5750,dam:0x68ffda
} satisfies Record<Mission,number>;
export function release(group:T.Object3D){
  const shapes=new Set<T.BufferGeometry>(),surfaces=new Set<T.Material>();
  const skins=new Set<T.Skeleton>();
  group.traverse(o=>{
    if(o instanceof T.SkinnedMesh)skins.add(o.skeleton);
    if(!(o instanceof T.Mesh))return;
    shapes.add(o.geometry);
    for(const m of Array.isArray(o.material)?o.material:[o.material])surfaces.add(m);
  });
  skins.forEach(s=>s.dispose());shapes.forEach(g=>g.dispose());surfaces.forEach(m=>m.dispose());group.clear();
}

// A pilot can change loadout without reloading the harbor. Build only the worn rig.
export function rig(parent:T.Object3D){
  const node=new T.Group();parent.add(node);
  let previous:Mission|undefined,grade=0;
  return (p?:Pilot)=>{
    const id=p?.relic,tier=p?.tier??0;
    if(previous===id&&grade===tier)return;
    release(node);previous=id;grade=tier;
    if(!id&&!tier)return;
    const shell=new Parts(),led=new Parts(),metal=0x455367,dark=0x111e2c;
    const color=id?paint[id]:0x5affed;
    for(const s of [-1,1]){
      const x=s*.315;
      shell.plate(x,.557,-.014,.237,.139,.362,dark,0,0,-s*.21);
      shell.plate(x,.611,-.01,.218,.092,.345,metal,0,0,-s*.21);
      led.box(x,.589,.167,.177,.036,.02,color,0,-s*.21);
      for(let i=0;i<tier;i++)led.box(x,.681,.096-i*.096,.162,.016,.048,[0,0x6bffff,0xcb93ff,0xffc04a][tier]!,0,-s*.21);
      if(!id)continue;
      shell.line([s*.1,.44,-.34],[s*.33,.63,-.5],.09,metal);
      const y=.69,z=-.51;
      switch(id){
        case 'harbor':case 'rail':{
          const reach=id==='rail'?.38:.26;
          for(let j=0;j<(id==='rail'?2:1);j++){
            const xx=x+s*j*.157;
            shell.plate(xx,y,z,.13,.69,.16,dark,0,0,-s*reach);
            led.box(xx,y,z-.088,.065,.58,.02,color,0,-s*reach);
            shell.plate(xx+s*reach*.31,1,z,.15,.096,.17,color);
          }
          break;
        }
        case 'tunnel':case 'forge':{
          for(let i=0;i<(id==='forge'?3:2);i++){
            const yy=.57+i*.197;
            shell.tube(x,yy,z,.115,.108,.29,metal,Math.PI/2);
            led.tube(x,yy,z-.15,.088,.088,.024,color,Math.PI/2);
            shell.tube(x,yy,z-.17,.058,.058,.023,dark,Math.PI/2);
          }
          break;
        }
        case 'tower':case 'wind':{
          for(let i=0;i<(id==='tower'?2:3);i++){
            const angle=.44+i*.39;
            const tip=[x+s*.53*Math.sin(angle),.57+.63*Math.cos(angle),z-.12];
            shell.line([x,.58,z],tip,.105,metal);
            led.line([x,.58,z-.06],[tip[0]!,tip[1]!,z-.19],.045,color);
          }
          break;
        }
        case 'plant':case 'cryo':{
          const h=id==='plant'?.44:.61;
          shell.tube(x,y,z,.113,.137,h,metal);
          for(const v of [-1,1])led.tube(x,y+v*h*.34,z,.14,.14,.056,color);
          shell.tube(x,y+h*.55,z,.067,.119,.13,dark);
          shell.hose([[x,y,z-.128],[s*.46,.55,z-.12],[s*.39,.23,z],[0,.22,z]],.027,color);
          break;
        }
        case 'demolition':case 'solar':{
          const tilt=id==='solar'?.54:.18;
          shell.plate(s*.415,y,z,.28,.49,.099,dark,0,0,-s*tilt);
          for(let i=-2;i<=2;i++)led.box(s*(.415+i*.07*Math.sin(tilt)),y+i*.07*Math.cos(tilt),z-.057,
            .23,.04,.018,color,0,-s*tilt);
          break;
        }
        case 'offshore':case 'dam':{
          for(let i=0;i<(id==='dam'?4:3);i++){
            shell.plate(x+s*i*.04,.56+i*.113,z,.25,.107,.22,metal,0,0,-s*.28);
            led.box(x+s*i*.04,.56+i*.113,z-.115,.21,.039,.022,color,0,-s*.28);
          }
        }
      }
    }
    shell.build(node);led.build(node,true);
  };
}

import * as T from 'three';
import {Parts} from '../watch-remaster/parts';
import type {Battery,Enemy} from '../../engine/guard-breakwater';
import {ink,white,steel,iron,gold,hot,aqua,paint} from './Harbor';

export function emplacement(type:Battery){
  const root=new T.Group(),head=new T.Group(),p=new Parts(),lit=new Parts(),c=paint[type];
  root.add(head);
  p.tube(0,.46,0,.71,.84,.27,iron);p.tube(0,.65,0,.58,.63,.21,c);
  p.tube(0,.84,0,.65,.54,.2,ink);p.build(root);
  for(const s of [-1,1]){
    p.box(s*.48,1.2,0,.26,.61,.89,c);
    p.box(s*.49,1.49,0,.21,.07,.5,white);
    p.box(s*.48,1.24,-.49,.24,.4,.08,ink);
    for(let i=0;i<3;i++)p.box(s*.624,1.29,-.13+i*.14,.035,.28,.06,ink);
    lit.box(s*.48,1.34,-.542,.13,.044,.028,c);
  }
  p.box(0,1.12,-.17,.96,.51,.86,iron);
  if(type==='rail'||type==='mortar'){
    const long=type==='rail',tilt=long?Math.PI/2:1.02;
    for(const s of [-1,1]){
      const x=s*(long?.19:.23);
      p.tube(x,long?1.29:1.61,.66,long?.115:.21,long?.14:.235,long?1.53:1.15,ink,tilt);
      p.tube(x,long?1.29:1.82,long?1.42:1.03,long?.15:.24,long?.15:.24,.27,steel,tilt);
      lit.tube(x,long?1.29:1.9,long?1.57:1.16,long?.088:.156,long?.088:.156,.035,c,tilt);
      p.box(x,1.41,.36,.25,.18,.82,c);
    }
    lit.box(0,1.418,-.19,.39,.045,.17,aqua);
  }else if(type==='arc'){
    p.tube(0,1.53,0,.14,.29,.87,ink);
    for(let i=0;i<4;i++){
      p.tube(0,1.34+i*.164,0,.29,.3,.076,steel);
      lit.tube(0,1.41+i*.164,0,.23,.23,.042,c);
    }
    lit.oval(0,2.05,0,.205,.21,.205,c);
  }else{
    p.oval(0,1.4,0,.48,.36,.48,iron);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      lit.box(Math.sin(a)*.32,1.65,Math.cos(a)*.32,.17,.68,.13,c,.46,0,a);
    }
    p.tube(0,1.83,0,.21,.245,.22,white);
  }
  p.build(head);lit.build(head,true);
  const bands=[0,1].map(i=>{
    const a=new Parts();
    for(let j=0;j<8;j++){
      const t=j*Math.PI/4;
      a.box(Math.sin(t)*.78,.52+i*.18,Math.cos(t)*.78,.45,.105,.14,i?gold:aqua,0,0,t);
    }
    return a.build(root,true);
  });
  return {root,head,bands};
}
export function unit(kind:Enemy){
  const root=new T.Group(),p=new Parts(),lit=new Parts(),boss=kind==='titan';
  const coat=boss?white:kind==='carrier'?0xf8cb4a:kind==='veil'?0x916fe0:kind==='armor'?0xcc4d35:0xed6233;
  const lens=kind==='veil'?0xef98ff:hot;
  p.box(0,0,0,.72,.51,1,ink);
  p.box(0,.23,0,.75,.23,.77,coat);
  p.box(0,.37,-.07,.41,.08,.48,iron);
  lit.box(0,.035,.518,.56,.107,.065,lens);
  for(const s of [-1,1]){
    if(kind==='armor'||boss){
      p.box(s*.43,0,0,.23,.39,1.03,iron);
      p.box(s*.41,.25,.02,.24,.2,.8,coat,0,-s*.23);
      for(let j=-2;j<=2;j++)p.box(s*.549,-.036,j*.19,.043,.23,.113,ink);
    }else{
      for(const dir of [-1,1]){
        p.line([0,0,0],[s*.68,0,dir*.36],.095,steel);
        p.tube(s*.62,.05,dir*.36,.258,.195,.142,ink);
        lit.tube(s*.62,.136,dir*.36,.193,.193,.026,lens);
        p.tube(s*.62,.155,dir*.36,.13,.13,.05,iron);
      }
    }
    for(let i=-1;i<=1;i++)p.box(s*.12,.39,i*.111,.08,.033,.06,steel);
    lit.box(s*.24,-.04,-.509,.13,.083,.03,hot);
  }
  if(kind==='carrier'){
    p.tube(0,.58,0,.055,.09,.46,steel);
    lit.tube(0,.8,0,.36,.22,.12,gold);
  }
  if(boss){
    for(const s of [-1,1]){
      p.box(s*.32,.48,-.1,.23,.25,.56,coat);
      p.tube(s*.33,.7,-.3,.067,.092,.38,ink);
      lit.oval(s*.33,.89,-.3,.06,.055,.06,hot);
      for(const j of [-1,0,1]){
        const leg=new T.Group(),q=new Parts();leg.name='leg';
        q.line([0,0,0],[s*.42,.29,j*.23],.17,ink);
        q.line([0,.03,0],[s*.42,.33,j*.23],.145,coat);
        q.line([s*.42,.29,j*.23],[s*.72,-.53,j*.43],.12,steel);
        q.line([s*.42,.29,j*.23],[s*.58,-.13,j*.34],.154,ink);
        q.oval(s*.42,.29,j*.23,.116,.116,.116,0xfc6216);
        q.build(leg);leg.position.set(s*.39,0,j*.37);root.add(leg);
      }
    }
  }
  p.build(root);lit.build(root,true);
  return root;
}
export function ferry(){
  const root=new T.Group(),p=new Parts(),lit=new Parts();
  p.oval(0,0,0,1.81,.38,.65,ink);
  p.oval(-.07,.17,0,1.84,.26,.61,0xf55412);
  p.box(0,.42,0,2.33,.17,.94,white);
  p.box(.26,.67,0,1.11,.51,.78,white);
  p.box(.26,.77,0,1.14,.26,.8,iron);
  p.box(.26,.94,0,1.22,.11,.88,gold);
  p.tube(.61,1.3,0,.043,.06,.77,ink);
  lit.box(.54,1.66,0,.44,.065,.12,aqua);
  lit.box(-.31,.77,0,.049,.22,.55,0xe2ffff);
  p.build(root);lit.build(root,true);return root;
}

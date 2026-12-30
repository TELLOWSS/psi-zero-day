import * as T from 'three';
import {Parts,amber,ice,red} from './parts';
import type {Special} from '../../engine/watch-arsenal';
import type {Operator} from '../../engine/watch-campaign';
import type {WestGate} from '../../engine/watch-remaster';

const steel=0x61778d,dark=0x101724,white=0xd7e7ef,brass=0xe59c35;
export const lights={jammer:0x91ff55,sniper:0xff2860,splitter:0xff6c11,shard:0xffae31,
  armor:0xffcf5c,lancer:0xff5928,mortar:0xd85fff,carrier:red};

// Same two batches (alloy / emissive) as the scout. No per-spawn geometry allocation.
export function chassis(type:Special|'armor'|'lancer'|'mortar'|'carrier'){
  const root=new T.Group(),b=new Parts(),l=new Parts(),c=lights[type];
  const heavy=type==='carrier'||type==='armor';
  if(heavy){
    const hull=type==='carrier'?0xcf3118:brass;
    b.plate(0,0,0,1.16,.48,1.5,dark);b.plate(0,.3,-.08,.87,.23,1.07,hull);
    b.box(0,.51,.08,.67,.23,.5,steel);l.box(0,.52,.34,.51,.07,.05,c);
    for(const s of [-1,1]){
      b.plate(s*.375,.41,-.141,.29,.18,.829,hull,.16,0,-s*.23);
      for(let j=-2;j<=2;j++){
        b.tube(s*.797,.016,j*.266,.122,.134,.075,steel,0,Math.PI/2);
        b.tube(s*.842,.016,j*.266,.062,.061,.031,dark,0,Math.PI/2);
      }
      b.box(s*.64,.02,0,.31,.61,1.46,dark);
      for(let i=0;i<9;i++)b.box(s*.64,.31,i*.16-.64,.34,.07,.09,steel);
      b.box(s*.42,.15,.79,.83,.86,.16,hull,-.23,0,-s*.3);
      for(let i=0;i<3;i++)b.box(s*(.24+i*.16),.19,.91,.092,.46,.05,dark,-.2,s*.32,-s*.3);
      l.box(s*.34,.42,.92,.64,.059,.04,c,0,0,-s*.3);
      if(type==='carrier'){
        b.tube(s*.38,.59,-.46,.17,.21,.67,white,-.5);
        l.tube(s*.38,.9,-.62,.155,.155,.1,red,-.5);
      }
    }
  }else if(type==='sniper'||type==='lancer'){
    const paint=type==='sniper'?0x972348:0xef400f;
    b.oval(0,0,0,.28,.22,.63,dark);b.box(0,.15,-.05,.21,.16,.64,paint);
    l.box(0,.245,.05,.07,.025,.5,c);
    for(const s of [-1,1]){
      b.plate(.54*s,0,-.18,.91,.13,.39,paint,0,.12*s,.56*s);
      l.box(.596*s,.101,-.28,.621,.036,.064,c,0,.12*s,.56*s);
      b.plate(s*.427,.08,-.39,.143,.298,.69,steel,.12,0,.12*s);
      b.box(s*.93,.09,-.48,.12,.46,.34,steel,-.44,0);
      b.tube(s*.29,0,-.28,.13,.19,.7,dark,Math.PI/2);
      l.tube(s*.29,0,-.65,.14,.14,.1,c,Math.PI/2);
      b.box(s*.18,.01,.64,.115,.17,type==='sniper'?1.53:.89,steel);
      l.box(s*.11,.09,.72,.034,.04,type==='sniper'?1.32:.79,c);
    }
    if(type==='sniper')l.oval(0,0,1.32,.09,.09,.14,0xfff6d5);
  }else if(type==='mortar'||type==='jammer'){
    b.tube(0,0,0,.57,.32,.48,dark);l.tube(0,.17,0,.58,.57,.07,c);
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3,x=.52*Math.cos(a),z=.52*Math.sin(a);
      b.tube(x,.078,z,.184,.199,.272,type==='jammer'?0x8daf35:0x8c54bd);
      b.tube(x,.2,z,.115,.17,.45,steel);l.tube(x,.44,z,.086,.09,.06,c);
    }
    if(type==='jammer'){
      b.tube(0,.59,0,.077,.14,.88,white);
      for(let i=0;i<3;i++)l.tube(0,.56+i*.21,0,.59-.13*i,.57-.13*i,.045,c);
      l.oval(0,1.16,0,.11,.11,.11,c);
    }else{
      b.tube(0,.46,0,.33,.4,.65,steel,.18);b.tube(0,.8,.06,.36,.36,.21,dark,.18);
      l.tube(0,.91,.08,.25,.25,.04,c,.18);
    }
  }else{
    b.oval(0,0,0,.49,.49,.49,dark);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      b.plate(Math.sin(a)*.5,.05,Math.cos(a)*.5,.31,.59,.24,brass,0,0,a);
      l.box(Math.sin(a)*.63,.08,Math.cos(a)*.63,.22,.09,.04,c,0,0,a);
    }
    l.oval(0,.42,0,.28,.19,.28,c);b.tube(0,.58,0,.1,.13,.08,dark);
  }
  b.build(root);l.build(root,true);return root;
}

export function harness(parent:T.Group,id:Operator){
  const b=new Parts(),l=new Parts();
  const paint={player:0x237ff9,yoon_sungho:0xfaab19,kang_taesik:0xff4712,lim_junho:0x4ee387,
    safety_monitor:0xdfff25,lee_jaehoon:0x60d8ff}[id];
  for(const s of [-1,1]){
    const wide=id==='kang_taesik'||id==='yoon_sungho';
    b.oval(s*.294,.562,0,wide?.19:.129,.119,.166,wide?paint:steel);
    b.plate(s*.32,.572,.005,.287,.181,.31,paint,.18,0,-s*.15);
    b.plate(s*.344,.547,-.132,.172,.138,.093,dark);
    l.box(s*.34,.559,-.183,.104,.023,.019,ice);
    b.box(s*.306,.58,.133,.155,.052,.077,white);
    b.box(s*.154,.355,.224,.092,.13,.054,dark);
    l.box(s*.154,.381,.254,.063,.021,.015,paint);
    for(let i=0;i<3;i++)b.box(s*.303,.62,-.065+i*.056,.219,.037,.026,dark);
    b.box(s*.281,.532,-.125,.101,.124,.075,paint);
    l.box(s*.282,.543,-.168,.072,.022,.018,ice);
    if(id==='kang_taesik'){
      b.tube(s*.26,.46,-.29,.094,.12,.51,white);
      b.tube(s*.26,.72,-.29,.061,.091,.1,brass);
      l.tube(s*.26,.55,-.29,.104,.105,.08,amber);
    }else if(id==='lim_junho'){
      b.line([s*.1,.25,-.3],[s*.51,.85,-.45],.07,dark);
      l.line([s*.26,.53,-.38],[s*.49,.82,-.44],.065,0x7dff85);
    }else if(id==='safety_monitor'){
      b.line([s*.18,.44,-.24],[s*.35,1.08,-.27],.027,steel);
      l.oval(s*.35,1.08,-.27,.045,.055,.045,0xeeff11);
    }else if(id==='lee_jaehoon'){
      b.box(s*.34,.7,-.23,.39,.078,.28,white,0,.31*s);
      l.box(s*.48,.77,-.23,.11,.033,.23,ice,0,.32*s);
    }else if(id==='yoon_sungho'){
      for(let j=0;j<3;j++)b.line([s*(.11+j*.05),.19,-.38],[s*(.25+j*.06),.91,-.41],.038,j===1?brass:steel);
    }else{
      b.plate(s*.218,.468,-.275,.141,.543,.199,paint,-.12,0,s*.12);
      b.tube(s*.201,.728,-.304,.078,.103,.116,dark);
      b.tube(s*.201,.782,-.304,.068,.078,.042,steel);
      b.hose([[s*.232,.693,-.298],[s*.317,.502,-.342],[s*.265,.265,-.395],[s*.106,.289,-.383]],.025,dark);
      for(let k=0;k<3;k++)b.box(s*.234,.33+.058*k,-.387,.095,.028,.053,dark,-.29);
      l.box(s*.21,.6,-.389,.072,.13,.023,ice);
    }
  }

  // Concentric cell with a live charge indicator visible over the shoulder.
  b.tube(0,.416,-.366,.185,.164,.111,dark,Math.PI/2);
  b.tube(0,.416,-.424,.149,.164,.039,steel,Math.PI/2);
  l.tube(0,.416,-.453,.126,.126,.022,ice,Math.PI/2);
  b.tube(0,.416,-.473,.097,.097,.028,dark,Math.PI/2);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    b.box(Math.sin(a)*.16,.416+Math.cos(a)*.16,-.453,.049,.056,.028,i%2?steel:brass,0,-a);
  }
  const charge=new T.Mesh(new T.CircleGeometry(.074,24),new T.MeshBasicMaterial({color:ice}));
  charge.rotation.y=Math.PI;charge.position.set(0,.416,-.491);parent.add(charge);
  b.build(parent);l.build(parent,true);
  const mounts=['boost','scanner','capacitor'].map(k=>{
    const node=new T.Group();parent.add(node);
    if(k==='boost'){
      b.box(0,0,0,.25,.31,.82,dark);b.box(0,.12,-.11,.28,.14,.4,red);
      for(const s of [-1,1]){
        b.box(s*.094,0,.45,.093,.134,.84,steel);
        l.box(s*.054,.061,.57,.025,.025,.61,red);
      }
    }else if(k==='scanner'){
      b.tube(0,.09,0,.28,.19,.14,dark);l.tube(0,.17,0,.21,.21,.044,0x4affa6);
      for(let i=0;i<3;i++)b.box(0,.18,.24*Math.cos(i*2.094),.11,.28,.12,white,.4,0,i*2.094);
    }else{
      b.box(0,0,0,.45,.37,.65,dark);
      for(const side of [-1,1]){
        b.box(.214*side,0,0,.048,.34,.64,brass);
        b.box(.116*side,.185,0,.078,.035,.51,steel);
        for(let j=0;j<3;j++)l.box(.11*side,.063*j-.028,-.334,.089,.021,.02,amber);
      }b.box(0,0,.33,.406,.33,.03,dark);
      for(const x of [-.13,0,.13])for(const y of [-.08,.08])l.tube(x,y,.38,.05,.054,.16,amber,Math.PI/2);
    }
    b.build(node);l.build(node,true);return {node,k};
  });
  return (g:Pick<WestGate,'charge'|'shift'>,t:number,yaw:number)=>{
    charge.material.color.setHex(g.charge>=100?ice:brass);charge.scale.setScalar(.28+g.charge*.0072);
    const kit=g.shift?.arsenal;
    for(const {node,k} of mounts){
      node.visible=kit?.module===k;
      if(!node.visible||!kit)continue;
      const aim=k==='boost'?kit.rails[0]:kit.rockets[0];
      node.position.set(.355,.81,-.18);
      node.rotation.y=k==='scanner'?t*2:aim?Math.atan2(aim.to.x-aim.from.x,aim.to.z-aim.from.z)-yaw:0;
      node.rotation.x=k==='capacitor'?-.38:aim?-.22:0;
    }
  };
}

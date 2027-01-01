import * as T from 'three';
import {Parts,ice,amber} from './parts';
import type {Operator,Site} from '../../engine/watch-campaign';
import type {WestGate} from '../../engine/watch-remaster';

const steel=0x738ca6,ink=0x132239,ceramic=0xd4dfec;

// Each deployed pack is two batches regardless of the number of cells.
export function signature(parent:T.Object3D,id:Operator,paint:number){
  const node=new T.Group(),b=new Parts(),l=new Parts();
  node.position.set(0,.46,-.37);parent.add(node);node.visible=false;
  for(const s of [-1,1]){
    const x=s*.48;
    b.line([s*.13,0,0],[x,.14,-.09],.065,steel);
    b.tube(x,.15,-.09,.083,.068,.15,ink);
    l.tube(x,.19,-.09,.086,.086,.044,paint);
    switch(id){
      case 'player':
        for(let j=0;j<4;j++){
          b.tube(x,.24+j*.065,-.09,.108,.09,.049,steel);
          l.tube(x,.27+j*.065,-.09,.084,.084,.022,ice);
        }
        break;
      case 'kang_taesik':
        b.plate(x,.32,-.09,.29,.37,.19,ceramic,0,0,-s*.16);
        l.box(x,.32,-.20,.198,.06,.02,0xff4018);
        l.box(x,.32,-.201,.06,.21,.02,0xff4018);
        break;
      case 'yoon_sungho':
        for(const k of [-1,1]){
          b.line([x,.2,-.09],[x+k*.14,.48,-.09],.088,paint);
          b.box(x+k*.13,.52,-.09,.12,.16,.16,ink);
          l.box(x+k*.13,.54,-.176,.092,.089,.013,amber);
        }
        break;
      case 'lee_jaehoon':
        b.tube(x,.3,.08,.097,.123,.69,steel,Math.PI/2);
        b.tube(x,.3,.44,.128,.12,.18,ink,Math.PI/2);
        for(const z of [-.19,.34,.54])l.tube(x,.3,z,.131,.131,.034,ice,Math.PI/2);
        break;
      case 'lim_junho':
        b.plate(x,.27,-.16,.173,.51,.215,paint,.54,0,-s*.47);
        b.tube(x-s*.09,.06,-.29,.085,.131,.19,ink,.54);
        l.tube(x-s*.09,-.037,-.35,.106,.052,.15,0xaaff77,.54);
        break;
      case 'safety_monitor':
        b.tube(x,.4,-.09,.024,.036,.5,ceramic);
        b.plate(x,.63,-.09,.36,.102,.104,ink,0,0,-s*.26);
        l.box(x,.63,-.15,.32,.048,.021,paint,0,-s*.26);
        l.oval(x,.73,-.09,.046,.046,.046,ice);
    }
  }
  b.build(node);const led=l.build(node,true);
  return (g:Partial<Pick<WestGate,'time'|'tactics'>>,reduced:boolean,displayKit=false)=>{
    const a=g.tactics;
    node.visible=displayKit||!!a?.completed;
    if(!node.visible||!a)return;
    const age=reduced?1:(g.time??0)-a.activated;
    node.scale.x=.69+.31*T.MathUtils.smoothstep(age,0,.38);
    led.material.color.setScalar(1+2*(1-T.MathUtils.smoothstep(age,0,.75)));
  };
}

export function armorWings(parent:T.Group,site:Site,paint:number){
  const count={harbor:3,tunnel:2,tower:4,plant:3,demolition:2,offshore:4}[site];
  const wings=[-1,1].map(s=>{
    const node=new T.Group(),b=new Parts(),l=new Parts();
    node.visible=false;parent.add(node);node.position.set(s*.32,.24,-.14);
    b.tube(0,0,0,.146,.146,.24,steel,Math.PI/2);
    b.plate(s*.32,.04,0,.77,.19,.21,ink);
    for(let i=0;i<count;i++){
      const x=s*(.16+i*.183),len=.24+(count-i)*.082;
      b.plate(x,len*.5,0,.165,len,.18,paint,0,0,-s*.17);
      b.plate(x,len*.57,.094,.12,len*.76,.043,ink);
      l.box(x,len*.57,.121,.046,len*.67,.014,i?0xff4714:0xffdf89);
      l.box(x,-.046,.123,.132,.03,.012,amber);
    }
    return {node,s,plate:b.build(node),light:l.build(node,true)};
  });
  return (g:WestGate,reduced:boolean,opacity:number,punch:number)=>{
    for(const {s,node,plate,light} of wings){
      node.visible=g.secondPhase;
      if(!node.visible)continue;
      const age=reduced?1:g.time-g.tactics.phaseAt;
      const open=T.MathUtils.smoothstep(age,0,.72);
      node.rotation.z=s*(1.42-1.27*open+(reduced?0:punch*.25));
      node.rotation.y=s*(.94-.66*open);
      node.scale.setScalar(.36+.64*open);
      plate.material.opacity=light.material.opacity=opacity;
      light.material.color.setScalar(1+(reduced?0:punch*1.4));
    }
  };
}

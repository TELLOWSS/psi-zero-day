import * as T from 'three';
import {Parts} from '../watch-remaster/parts';
import type {Battery,Enemy} from '../../engine/guard-breakwater';
import {ink,white,steel,iron,gold,hot,aqua,paint} from './Harbor';

export function emplacement(type:Battery){
  const root=new T.Group(),head=new T.Group(),p=new Parts(),lit=new Parts(),c=paint[type];
  root.add(head);
  p.tube(0,.46,0,.71,.84,.27,iron);p.tube(0,.65,0,.58,.63,.21,c);
  p.tube(0,.84,0,.65,.54,.2,ink);for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    p.box(Math.sin(a)*.69,.55,Math.cos(a)*.69,.17,.37,.115,j%3?steel:gold,0,0,a);
  }
  p.build(root);
  for(const s of [-1,1]){
    p.box(s*.42,1.09,-.16,.43,.59,1.01,iron);
    p.box(s*.48,1.2,0,.26,.61,.89,c);
    p.box(s*.49,1.51,-.13,.22,.085,.42,steel);
    p.box(s*.48,1.42,.48,.29,.13,.22,c,.86);
    p.tube(s*.68,1.15,.18,.205,.205,.13,ink,0,Math.PI/2);
    p.tube(s*.762,1.15,.18,.128,.128,.045,steel,0,Math.PI/2);
    lit.tube(s*.79,1.15,.18,.063,.063,.017,c,0,Math.PI/2);
    p.tube(s*.42,1.13,-.66,.14,.14,.51,ink);
    p.tube(s*.42,1.41,-.66,.093,.16,.09,steel);
    for(let i=0;i<3;i++){
      p.box(s*.49,1.565,-.256+i*.128,.18,.04,.064,ink);
      lit.box(s*.42,.97+i*.133,-.802,.125,.041,.023,c);
    }
    p.line([s*.36,1.54,-.38],[s*.26,1.42,-.7],.062,steel);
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
      if(long){
        for(let i=0;i<3;i++)p.tube(x,1.29,.77+i*.105,.16,.16,.053,steel,tilt);
        lit.box(x,1.417,1.12,.039,.026,.43,aqua);
        p.tube(x,1.29,1.349,.167,.167,.06,c,tilt);
      }else for(let i=0;i<3;i++)p.tube(x,1.57+i*.065,.6+i*.106,.248,.248,.051,c,tilt);
    }
    lit.box(0,1.418,-.19,.39,.045,.17,aqua);
  }else if(type==='arc'){
    p.tube(0,1.53,0,.14,.29,.87,ink);
    for(let i=0;i<4;i++){
      p.tube(0,1.34+i*.164,0,.29,.3,.076,steel);
      lit.tube(0,1.41+i*.164,0,.23,.23,.042,c);
    }
    for(const s of [-1,1]){
      p.line([s*.56,1.43,0],[s*.71,1.83,0],.117,steel);
      p.line([s*.71,1.83,0],[s*.43,2.24,0],.106,c);
      lit.oval(s*.43,2.23,0,.08,.12,.08,0xecffff);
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
    p.box(s*.305,.18,.424,.148,.215,.27,coat,.28,-s*.21);
    p.tube(s*.26,-.015,-.385,.104,.104,.383,steel,Math.PI/2);
    lit.tube(s*.26,-.015,-.59,.084,.084,.048,lens,Math.PI/2);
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
        p.tube(s*.62,.192,dir*.36,.059,.075,.068,steel);
        p.line([s*.19,.245,dir*.26],[s*.54,.074,dir*.36],.094,coat);
        p.box(s*.62,.193,dir*.36,.347,.022,.04,steel,0,0,dir*.78);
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
    p.box(0,.32,.365,.33,.17,.562,iron,.18);
    p.box(0,.394,.418,.281,.073,.445,steel,.18);
    for(let j=-2;j<=2;j++)p.box(j*.055,.441,.384,.029,.04,.226,ink,.18);
    p.tube(0,.452,-.31,.175,.205,.114,ink);
    p.tube(0,.537,-.31,.118,.172,.073,steel);
    p.tube(0,.704,-.31,.018,.042,.307,iron);
    lit.oval(0,.881,-.31,.026,.029,.026,hot);
    for(const s of [-1,1]){
      p.box(s*.312,.521,.189,.248,.123,.089,ink,.22);
      for(let j=-1;j<=1;j++)lit.box(s*.312+j*.069,.542,.235,.054,.044,.012,0xffac4f,.22);
      p.box(s*.279,.391,.014,.253,.061,.285,iron);
      p.box(s*.457,.044,.401,.127,.135,.285,ink);
      lit.oval(s*.458,.05,.55,.047,.04,.022,hot);
      p.line([s*.195,.588,.155],[s*.195,.745,-.112],.022,steel);
      p.line([s*.195,.743,-.11],[s*.435,.743,-.11],.022,steel);
      p.line([s*.435,.745,-.112],[s*.435,.588,.155],.022,steel);
      for(let i=0;i<3;i++){
        p.tube(s*.33,.68+i*.073,-.3,.081,.081,.026,steel);
        p.box(s*.446,.478,.062-i*.103,.03,.128,.056,iron);
      }
      p.box(s*.36,.09,.55,.25,.39,.33,steel,.29,-s*.31);
      p.box(s*.301,.245,.59,.291,.161,.42,white,.28,-s*.25);
      p.box(s*.21,-.185,.547,.41,.162,.263,iron,-.26);
      lit.box(s*.2,.036,.64,.392,.065,.063,0xff7319);
      lit.box(s*.117,.041,.675,.224,.031,.033,0xffefad);
      for(let j=0;j<4;j++){
        p.box(s*.536,.31,.26-j*.174,.26,.096,.148,white,.22,-s*.29);
        lit.box(s*.569,.36,.28-j*.174,.128,.033,.046,hot,.22,-s*.29);
      }
      p.line([s*.424,.5,-.29],[s*.424,.91,-.47],.066,steel);
      p.box(s*.32,.48,-.1,.23,.25,.56,coat);
      p.tube(s*.33,.7,-.3,.067,.092,.38,ink);
      lit.oval(s*.33,.89,-.3,.06,.055,.06,hot);
      for(const j of [-1,0,1]){
        const leg=new T.Group(),q=new Parts();leg.name='leg';
        q.line([0,0,0],[s*.42,.29,j*.23],.17,ink);
        q.line([0,.03,0],[s*.42,.33,j*.23],.145,coat);
        q.line([s*.42,.29,j*.23],[s*.72,-.53,j*.43],.12,steel);
        q.line([s*.42,.29,j*.23],[s*.58,-.13,j*.34],.154,ink);
        q.line([s*.416,.335,j*.23],[s*.601,-.051,j*.34],.124,white);
        q.line([s*.314,.27,j*.173],[s*.647,-.486,j*.434],.047,gold);
        q.line([s*.61,-.26,j*.36],[s*.763,-.548,j*.46],.104,ink);
        q.tube(s*.421,.29,j*.236,.081,.081,.295,steel,Math.PI/2);
        q.oval(s*.42,.29,j*.23,.116,.116,.116,0xfc6216);
        q.line([s*.427,.344,j*.223],[s*.262,.201,j*.14],.082,iron);
        q.line([s*.509,.237,j*.23+.059],[s*.667,-.184,j*.344+.059],.035,iron);
        q.line([s*.392,.24,j*.23-.061],[s*.576,-.204,j*.34-.061],.031,steel);
        q.tube(s*.41,.29,j*.23,.041,.041,.328,gold,Math.PI/2);
        q.line([s*.684,-.402,j*.413],[s*.813,-.573,j*.478],.076,steel);
        q.build(leg);leg.scale.x=.83;leg.position.set(s*.39,0,j*.37);root.add(leg);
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
  for(const s of [-1,1]){
    for(let j=-3;j<=3;j++){
      p.box(j*.328,.421,s*.48,.048,.288,.044,iron);
      if(j%2)p.tube(j*.328,.255,s*.545,.114,.114,.138,ink,Math.PI/2);
    }
    p.box(0,.576,s*.48,2.11,.037,.038,white);
    p.box(.28,.763,s*.406,.97,.128,.038,ink);
    for(let i=-1;i<=1;i++)lit.box(.28+i*.32,.763,s*.431,.242,.081,.02,aqua);
    p.tube(.85,.64,s*.286,.106,.142,.692,iron);
    p.tube(.85,.948,s*.286,.117,.117,.126,ink);
    lit.oval(-1.13,.55,s*.412,.076,.06,.06,s>0?hot:aqua);
  }
  p.tube(-.819,.598,0,.206,.26,.209,steel);
  p.box(-.168,1.04,0,.252,.153,.293,ink);
  p.line([.61,1.54,0],[.031,1,0],.027,white);
  p.build(root);lit.build(root,true);return root;
}

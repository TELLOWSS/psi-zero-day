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
    p.hose([[s*.624,1.27,-.34],[s*.747,1.084,-.445],[s*.676,.912,-.447],[s*.43,.762,-.247]],.056,ink);
    p.hose([[s*.582,1.13,.24],[s*.728,1.019,.272],[s*.57,.717,.287]],.031,c);
    p.box(s*.42,1.09,-.16,.43,.59,1.01,iron);
    p.plate(s*.48,1.2,0,.26,.61,.89,c);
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
      if(!long){
        p.tube(x,1.735,.9,.264,.266,.142,c,tilt);
        p.tube(x,1.929,1.196,.186,.202,.115,ink,tilt);
      }
      p.tube(x,long?1.29:1.61,.66,long?.115:.21,long?.14:.235,long?1.53:1.15,ink,tilt);
      p.tube(x,long?1.29:1.82,long?1.42:1.03,long?.15:.24,long?.15:.24,.27,steel,tilt);
      lit.tube(x,long?1.29:1.97,long?1.57:1.26,long?.088:.156,long?.088:.156,.035,c,tilt);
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
    lit.oval(0,2.05,0,.216,.223,.216,c);
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      p.box(Math.sin(a)*.203,2.051,Math.cos(a)*.203,.047,.237,.052,steel,0,0,a);
    }
    lit.oval(0,2.241,0,.112,.091,.112,white);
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
  if(kind==='swarm'||kind==='veil'){
    // Narrow, forward-pointing stingers versus a wide, swept stealth wing.
    const wing=kind==='veil',span=wing?1.17:.72;
    p.oval(0,0,0,.276,.201,.674,ink);
    p.plate(0,.124,.04,.354,.217,.892,coat,-.11);
    p.plate(0,.227,.141,.224,.126,.486,iron,.16);
    lit.box(0,.293,.151,.064,.027,.341,lens,.16);
    for(const s of [-1,1]){
      const angle=s*(wing?.55:-.69);
      p.plate(s*span*.547,0,wing?-.162:.052,span,.165,wing?.527:.23,coat,0,s*.19,angle);
      p.plate(s*span*.804,.102,wing?-.36:.244,.143,.197,.653,iron,-.18);
      lit.box(s*span*.801,.209,wing?-.35:.252,.066,.029,.496,lens,-.18);
      p.tube(s*.25,-.013,-.345,.128,.156,.526,steel,Math.PI/2);
      lit.tube(s*.25,-.013,-.625,.082,.103,.065,lens,Math.PI/2);
      if(wing){
        p.plate(s*.571,.121,-.437,.173,.392,.58,coat,-.39,-s*.33);
        lit.box(s*.571,.31,-.529,.12,.047,.325,lens,-.39,-s*.33);
      }else{
        p.tube(s*.195,.025,.561,.017,.075,.548,ink,Math.PI/2);
        lit.tube(s*.195,.025,.791,.027,.052,.176,gold,Math.PI/2);
      }
    }
    lit.oval(0,.021,.629,.125,.084,.073,lens);
    p.build(root);lit.build(root,true);
    return root;
  }
  p.plate(0,0,0,.72,.51,1,ink);
  p.plate(0,.23,0,.75,.23,.77,coat);
  p.plate(0,.37,-.07,.41,.08,.48,iron);
  if(!boss){
    p.tube(0,.053,.526,.159,.184,.139,steel,Math.PI/2);
    p.tube(0,.053,.618,.126,.136,.063,ink,Math.PI/2);
    lit.tube(0,.053,.664,.089,.11,.046,lens,Math.PI/2);
    lit.oval(0,.053,.694,.042,.043,.022,white);
  }
  lit.box(0,.035,.518,.56,.107,.065,lens);
  for(const s of [-1,1]){
    p.plate(s*.305,.18,.424,.148,.215,.27,coat,.28,-s*.21);
    p.tube(s*.26,-.015,-.385,.104,.104,.383,steel,Math.PI/2);
    lit.tube(s*.26,-.015,-.59,.084,.084,.048,lens,Math.PI/2);
    if(kind==='armor'||boss){
      p.box(s*.43,0,0,.23,.39,1.03,iron);
      p.box(s*.41,.25,.02,.24,.2,.8,coat,0,-s*.23);
      for(let j=-2;j<=2;j++)p.box(s*.549,-.036,j*.19,.043,.23,.113,ink);
    }else{
      p.hose([[s*.124,.292,.217],[s*.423,.261,.134],[s*.583,.079,.225]],.031,iron);
      for(const dir of [-1,1]){
        p.line([0,0,0],[s*.68,0,dir*.36],.095,steel);
        p.tube(s*.62,.05,dir*.36,.258,.195,.142,ink);
        lit.tube(s*.62,.136,dir*.36,.193,.193,.026,lens);
        p.tube(s*.62,.155,dir*.36,.13,.13,.05,iron);
        p.tube(s*.62,.192,dir*.36,.059,.075,.068,steel);
        p.line([s*.19,.245,dir*.26],[s*.54,.074,dir*.36],.094,coat);
        p.plate(s*.813,.083,dir*.36,.175,.151,.336,coat);
        p.tube(s*.62,.019,dir*.36,.263,.224,.096,iron);
        lit.tube(s*.62,-.052,dir*.36,.19,.156,.061,lens);
      }
    }
    for(let i=-1;i<=1;i++)p.box(s*.12,.39,i*.111,.08,.033,.06,steel);
    lit.box(s*.24,-.04,-.509,.13,.083,.03,hot);
  }
  if(kind==='carrier'){
    p.tube(0,.55,0,.108,.238,.44,steel);
    p.tube(0,.658,0,.252,.136,.165,ink);
    const panel=new Parts();
    panel.plate(0,.773,0,.921,.138,.27,gold);
    for(const s of [-1,1]){
      panel.plate(s*.431,.837,0,.156,.324,.38,white);
      p.plate(s*.43,.308,-.107,.289,.276,1.033,coat);
      for(let j=0;j<3;j++)lit.box(s*.431,.454,j*.21-.355,.221,.04,.113,gold);
    }
    panel.build(root).name='radar';
  }
  if(kind==='armor'){
    p.tube(0,.414,0,.445,.48,.174,ink);
    p.plate(0,.572,-.098,.713,.318,.659,coat);
    for(const s of [-1,1]){
      p.tube(s*.166,.574,.412,.084,.106,1.037,steel,Math.PI/2);
      p.tube(s*.166,.574,.866,.106,.111,.183,ink,Math.PI/2);
      lit.tube(s*.166,.574,.967,.072,.072,.062,hot,Math.PI/2);
      p.plate(s*.578,.14,0,.254,.346,1.292,iron);
      for(let j=-3;j<=3;j++){
        p.box(s*.579,.341,j*.184,.276,.083,.123,ink);
        p.tube(s*.701,.018,j*.176,.083,.087,.058,steel,0,Math.PI/2);
      }
    }
    lit.box(0,.738,-.112,.392,.027,.107,hot);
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
      p.plate(s*.36,.09,.55,.25,.39,.33,steel,.29,-s*.31);
      p.box(s*.301,.245,.59,.291,.161,.42,white,.28,-s*.25);
      p.box(s*.21,-.185,.547,.41,.162,.263,iron,-.26);
      lit.box(s*.2,.036,.64,.392,.065,.063,0xff7319);
      lit.box(s*.117,.041,.675,.224,.031,.033,0xffefad);
      for(let j=0;j<4;j++){
        p.box(s*.536,.31,.26-j*.174,.26,.096,.148,white,.22,-s*.29);
        lit.box(s*.569,.36,.28-j*.174,.128,.033,.046,hot,.22,-s*.29);
      }
      p.line([s*.424,.5,-.29],[s*.424,.91,-.47],.066,steel);
      p.hose([[s*.286,.36,.43],[s*.524,.533,.283],[s*.572,.581,-.126],[s*.44,.412,-.307]],.041,ink);
      p.hose([[s*.193,.461,-.223],[s*.198,.661,-.386],[s*.377,.492,-.512]],.024,gold);
      p.plate(s*.32,.48,-.1,.23,.25,.56,coat);
      p.tube(s*.33,.7,-.3,.067,.092,.38,ink);
      lit.oval(s*.33,.89,-.3,.06,.055,.06,hot);
      for(const j of [-1,0,1]){
        const leg=new T.Group(),q=new Parts();leg.name='leg';
        q.line([0,0,0],[s*.42,.29,j*.23],.17,ink);
        q.line([0,.03,0],[s*.42,.33,j*.23],.145,coat);
        q.line([s*.42,.29,j*.23],[s*.72,-.53,j*.43],.12,steel);
        q.line([s*.42,.29,j*.23],[s*.58,-.13,j*.34],.154,ink);
        q.plate(s*.526,.112,j*.27,.211,.414,.214,coat,-j*.21,s*.394);
        q.hose([[s*.071,.097,j*.08],[s*.245,.319,j*.21],[s*.434,.318,j*.29],[s*.603,-.122,j*.35]],.031,ink);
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
  // Pair of rescue officers bracing on the forward deck.
  for(const side of [-1,1]){
    const x=side>0?-.84:-.59,z=side*.235;
    p.plate(x,.864,z,.202,.298,.229,0xff6319,.08,side*.13);
    p.box(x,.859,z,.218,.047,.249,white);
    p.tube(x,1.078,z,.09,.101,.17,ink);
    p.oval(x,1.165,z,.132,.099,.129,side>0?gold:white);
    p.oval(x-.024,1.142,z,.161,.026,.141,side>0?gold:white);
    lit.box(x-.094,1.09,z,.024,.043,.142,aqua);
    for(const k of [-1,1]){
      p.line([x,.746,z+k*.061],[x+k*.065,.518,z+k*.069],.091,ink);
      p.line([x,.939,z+k*.117],[x-.131,.823,z+k*.142],.077,0xff7d1e);
      p.line([x-.131,.823,z+k*.142],[x-.212,.955,z+k*.087],.062,ink);
    }
  }
  p.box(-.168,1.04,0,.252,.153,.293,ink);
  p.line([.61,1.54,0],[.031,1,0],.027,white);
  p.build(root);lit.build(root,true);return root;
}

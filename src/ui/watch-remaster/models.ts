import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {maxEscorts,type Role} from '../../engine/watch-encounters';
import type {Operator} from '../../engine/watch-campaign';
import {type WestGate, type Point} from '../../engine/watch-remaster';

// Batch painted parts by articulation, not by paint colour.
export class Parts {
  private parts:T.BufferGeometry[]=[];
  private add(g:T.BufferGeometry,x:number,y:number,z:number,color:number,tilt=0,roll=0,turn=0){
    g.rotateX(tilt).rotateZ(roll).rotateY(turn).translate(x,y,z);
    const c=new T.Color(color),rgb=new Float32Array(g.getAttribute('position').count*3);
    for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i);
    g.setAttribute('color',new T.BufferAttribute(rgb,3));
    this.parts.push(g);
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,c:number,tilt=0,roll=0,turn=0){
    this.add(new T.BoxGeometry(w,h,d),x,y,z,c,tilt,roll,turn);
  }
  tube(x:number,y:number,z:number,top:number,bottom:number,h:number,c:number,tilt=0,roll=0){
    this.add(new T.CylinderGeometry(top,bottom,h,12),x,y,z,c,tilt,roll);
  }
  oval(x:number,y:number,z:number,w:number,h:number,d:number,c:number){
    this.add(new T.SphereGeometry(1,16,10).scale(w,h,d),x,y,z,c);
  }
  line(a:number[],b:number[],width:number,color:number){
    const start=new T.Vector3().fromArray(a), end=new T.Vector3().fromArray(b);
    const vec=end.clone().sub(start),p=end.lerp(start,.5);
    const shape=new T.BoxGeometry(width,width,vec.length());
    shape.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),vec.normalize()));
    this.add(shape,p.x,p.y,p.z,color);
  }
  build(parent:T.Object3D,unlit=false){
    const g=mergeGeometries(this.parts);
    this.parts.forEach(p=>p.dispose());this.parts=[];
    const mesh=new T.Mesh(g,unlit?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshPhongMaterial({vertexColors:true,shininess:26,specular:0x425361,flatShading:true}));
    parent.add(mesh);
    return mesh;
  }
}
export const ice=0x55ffff, amber=0xffae32,red=0xff3422;
const ink=0x101827,slate=0x354460,carbon=0x152333,ivory=0xfff7dd,orange=0xf95c0a,silver=0x92a9b6;
const vests:Record<Operator,number>={
  player:0x3265ee,kang_taesik:orange,yoon_sungho:0xd6a567,
  lee_jaehoon:0x2795ff,lim_junho:0x80c144,safety_monitor:0xc5eb25
};
export function officer(parent:T.Object3D,operator?:Operator){
  const vest=operator?vests[operator]:0xb0becd;
  const helmet=operator==='kang_taesik'?orange:
    operator==='lim_junho'||operator==='yoon_sungho'?0xffbc22:ivory;
  const root=new T.Group(),hips=new T.Group(),body=new T.Group();
  parent.add(root);root.add(hips);hips.add(body);
  const suit=new Parts(), led=new Parts();
  // Waterproof suit, segmented rescue vest, harness and portable radio.
  suit.oval(0,.07,0,.235,.173,.149,ink);
  suit.tube(0,.34,0,.235,.182,.43,slate);
  suit.box(0,.405,0,.473,.39,.315,vest);
  suit.box(0,.22,0,.45,.115,.335,ink);
  suit.box(0,.23,.175,.116,.078,.021,silver);
  suit.box(0,.39,.17,.025,.34,.025,carbon);
  suit.tube(0,.625,0,.164,.17,.13,carbon);
  suit.oval(0,.554,0,.32,.107,.154,vest);
  for(const s of [-1,1]){
    suit.box(s*.148,.439,0,.058,.39,.335,ivory,0,-s*.115);
    suit.box(s*.208,.189,-.041,.122,.15,.184,carbon);
    suit.box(s*.21,.214,.057,.121,.03,.019,silver);
    suit.box(s*.22,.415,-.151,.054,.335,.081,ink,0,s*.12);
    suit.box(s*.1,.36,.194,.113,.146,.05,carbon);
    suit.box(s*.1,.40,.222,.113,.034,.022,silver);
  }
  suit.box(0,.30,0,.482,.05,.33,ivory);
  suit.box(0,.425,-.218,.35,.466,.152,ink);
  suit.box(0,.428,-.299,.284,.373,.054,slate);
  suit.box(0,.532,-.328,.244,.107,.042,carbon);
  suit.box(.112,.73,-.22,.014,.265,.014,ink);
  suit.box(0,.293,-.332,.29,.064,.038,vest);
  led.box(0,.545,-.353,.179,.029,.014,ice);
  for(let i=0;i<3;i++)led.box(.08-.08*i,.406,-.334,.045,.017,.014,i===2?amber:ice);
  // Helmet rim, illuminated torch, protective visor, ear defenders and mask.
  suit.oval(0,.763,.013,.175,.203,.171,carbon);
  suit.oval(0,.78,.098,.172,.105,.129,0x0c3950);
  suit.oval(0,.695,.157,.11,.079,.063,ink);
  suit.oval(0,.885,0,.206,.166,.212,helmet);
  suit.oval(0,.857,.032,.23,.033,.263,helmet);
  suit.oval(0,.927,0,.055,.14,.186,helmet);
  suit.box(0,.916,.207,.153,.074,.04,ink);
  led.box(0,.916,.229,.115,.046,.01,0xf3ffff);
  led.box(0,.801,.223,.133,.012,.008,ice);
  for(const s of [-1,1]){
    suit.oval(.178*s,.759,0,.045,.093,.07,ink);
    suit.box(.215*s,.772,0,.023,.105,.078,vest);
    suit.box(s*.084,.688,.204,.042,.042,.015,silver);
    suit.box(s*.12,.94,-.144,.027,.035,.062,vest);
  }
  // The back of the rig is visible in the chase camera.
  if(operator==='kang_taesik'){
    for(const side of [-1,1])suit.tube(side*.195,.42,-.27,.073,.073,.41,vest);
  }else if(operator==='yoon_sungho'){
    for(let i=0;i<3;i++)suit.box(0,.34+i*.092,-.368,.37,.058,.055,vest);
  }else if(operator==='lee_jaehoon'){
    suit.box(0,.75,-.22,.44,.092,.11,ink);
    for(const side of [-1,1])led.box(side*.14,.75,-.28,.117,.06,.025,ice);
  }else if(operator==='lim_junho'){
    for(const side of [-1,1])led.box(side*.067,.418,-.37,.034,.178,.016,vest,0,side*.7);
  }else if(operator==='safety_monitor'){
    suit.tube(-.165,.72,-.22,.019,.019,.37,ink);
    led.oval(-.165,.93,-.22,.04,.052,.04,amber);
  }
  suit.build(body);led.build(body,true);
  const limbs=[-1,1].map(s=>{
    const thigh=new Parts(),shin=new Parts(),arm=new Parts(),hand=new Parts();
    thigh.tube(0,-.19,0,.116,.089,.38,slate);
    thigh.box(s*.074,-.198,-.015,.097,.177,.17,carbon);
    thigh.box(s*.074,-.135,-.01,.101,.035,.18,ink);
    thigh.oval(0,-.37,.038,.097,.113,.094,ink);
    shin.tube(0,-.162,0,.091,.076,.334,slate);
    shin.tube(0,-.196,0,.093,.091,.043,ivory);
    shin.tube(0,-.244,0,.092,.085,.046,vest);
    shin.tube(0,-.316,0,.094,.092,.126,carbon);
    shin.oval(0,-.382,.045,.104,.074,.16,ink);
    shin.box(0,-.42,.044,.195,.047,.29,0x070b15);
    arm.oval(0,-.024,0,.115,.115,.119,slate);
    arm.tube(0,-.145,0,.105,.079,.273,slate);
    arm.tube(0,-.11,0,.106,.103,.043,ivory);
    arm.tube(0,-.153,0,.103,.098,.043,vest);
    arm.oval(0,-.28,0,.089,.092,.093,ink);
    hand.tube(0,-.113,0,.092,.071,.237,slate);
    hand.tube(0,-.204,0,.083,.08,.075,carbon);
    hand.oval(0,-.28,.005,.077,.102,.079,ink);
    if(s===1){
      hand.box(0,-.34,.083,.11,.24,.083,vest);
      hand.box(0,-.34,.127,.083,.165,.015,ice);
    }
    const upper=thigh.build(hips),lower=shin.build(upper),shoulder=arm.build(body),elbow=hand.build(shoulder);
    upper.position.set(.125*s,.025,0); lower.position.y=-.38;
    shoulder.position.set(.296*s,.534,0);elbow.position.y=-.28;
    return {upper,lower,shoulder,elbow,s};
  });
  let phase=0,blend=0,yaw=Math.PI;
  return (g:WestGate,t:number,dt:number,brief:boolean,escort?:Point)=>{
    const p=escort?{...escort,yaw:Math.atan2(g.player.x-escort.x,g.player.z-escort.z),moving:g.rescue==='escort'&&g.player.moving}:g.player;
    const fast=!escort&&g.dash>g.dodgePeriod-.16;
    root.visible=!escort||g.showWorker||g.rescue==='escort';
    if(escort)root.scale.setScalar(.91);
    blend=T.MathUtils.damp(blend,p.moving||fast?1:0,18,dt);
    phase+=dt*blend*15.6;
    const aim=brief?Math.PI+.52:p.yaw;
    yaw+=Math.atan2(Math.sin(aim-yaw),Math.cos(aim-yaw))*(1-Math.exp(-dt*22));
    root.position.set(p.x,0,p.z);root.rotation.y=yaw;
    hips.position.y=.802+Math.sin(phase*2)*blend*.048-(fast?.11:0);
    body.rotation.set(.025+.22*blend+(fast?.48:0),Math.sin(phase)*.22*blend,Math.sin(t*1.8)*.022);
    for(const {s,upper,lower,shoulder,elbow} of limbs){
      const a=phase+(s>0?Math.PI:0), swing=Math.sin(a)*blend;
      upper.rotation.set(-.08-.74*swing,.05*s,.07*s);
      lower.rotation.x=.135+blend*(.23+.83*Math.max(0,-Math.cos(a)));
      shoulder.rotation.set(.06+.68*swing+Math.sin(t*2)*.038,0,s*.155);
      elbow.rotation.x=-.4-.61*blend-(s===1?.29:0);
    }
  };
}

export const beacons:Record<Role,number>={scout:red,lancer:0xff9927,mortar:0xe858ff,armor:0xffdd65};
export function drone(heavy=false,friendly=false,variant=0,role:Role='scout'){
  const frame=new T.Group(),b=new Parts(),light=new Parts();
  const color=friendly?ice:beacons[role];
  b.box(0,0,0,.66,.28,.59,ink);
  b.box(0,.135,0,.59,.142,.46,friendly?ivory:orange);
  b.box(0,-.116,.26,.42,.23,.15,carbon);
  light.box(0,0,.343,.42,.074,.026,color);
  light.box(0,.211,0,.18,.014,.3,color);
  for(const s of [-1,1]){
    b.box(s*.247,-.246,0,.04,.25,.038,silver,0,s*.28);
    b.box(s*.28,-.348,0,.063,.045,.43,ink);
    for (const k of [-1,1]){
      b.box(s*.38,.041,.236*k,.504,.074,.091,slate,0,0,-k*s*.51);
      b.tube(s*.554,.105,k*.345,.169,.127,.174,carbon);
      light.tube(s*.554,.045,k*.345,.151,.145,.04,color);
      const x=s*.554,z=k*.345;
      b.tube(x,.217,z,.263,.263,.046,carbon);
      b.tube(x,.243,z,.231,.231,.017,ink);
      b.tube(x,.266,z,.053,.066,.048,orange);
      b.tube(x,.296,z,.029,.029,.018,silver);
      light.box(x,.278,z+.244,.084,.012,.025,color);
    }
    if(heavy){
      b.box(s*.42,0,0,.23,.46,.46,orange);
      b.box(s*.42,.19,.032,.32,.101,.43,ink);
      light.box(s*.42,0,.24,.079,.24,.02,color);
      b.box(s*.303,.215,0,.047,.03,.428,ivory);
      for(let i=-2;i<=2;i++)b.box(s*.421,.249,i*.061,.143,.018,.022,slate,0,0,.22*s);
      b.box(s*.16,.218,-.116,.056,.029,.236,ink);
      light.box(s*.16,.234,-.097,.025,.014,.142,color);
      b.box(s*.19,.043,-.293,.15,.166,.077,slate);
      light.box(s*.19,.046,-.34,.092,.055,.031,color);
      b.tube(s*.266,-.23,-.15,.102,.125,.197,carbon);
      light.tube(s*.266,-.331,-.15,.117,.108,.05,color);
    }
  }
  if(heavy){
    const paint=[orange,0xffc747,0xb373ff,0x30dc9c,0xff4126,0x228dff][variant]!;
    for(const s of [-1,1]){
      b.box(s*.32,.27,0,.042,.11,.46,paint);
      if(variant===1||variant===5)b.tube(.27*s,.5,.16,.026,.045,.46,paint);
      if(variant===2||variant===5)b.box(.34*s,.35,0,.3,.04,.23,paint,0,.65*s);
      if(variant===3||variant===4)b.tube(s*.29,-.31,.17,.15,.146,.46,paint);
    }
    for(let k=0;k<=variant;k++)light.box(.05*k-.025*variant,.25,0,.023,.03,.108,paint);
  }
  if(role==='lancer'){
    for(const side of [-1,1]){
      b.box(.24*side,0,.41,.13,.18,.78,orange,0,0,-side*.28);
      light.box(.14*side,.095,.71,.07,.018,.24,color,0,0,-side*.28);
    }
  }else if(role==='armor'){
    for(const side of [-1,1]){
      b.box(side*.32,0,.35,.48,.57,.17,slate,0,0,side*.38);
      light.box(side*.32,.09,.45,.46,.083,.04,color,0,0,side*.38);
      b.box(side*.32,.02,-.14,.19,.48,.47,ink);
    }
  }else if(role==='mortar'){
    b.tube(0,.36,0,.27,.18,.33,slate);
    light.tube(0,.53,0,.26,.26,.06,color);
    b.tube(0,.57,0,.15,.15,.03,ink);
    for(const side of [-1,1])light.box(.22*side,.64,0,.04,.23,.04,color);
  }
  b.build(frame);light.build(frame,true);
  return frame;
}

// Spin all four blades per vehicle in one draw call.
export function rotors(scene:T.Scene){
  const blades=new T.InstancedMesh(new T.BoxGeometry(.439,.011,.047),new T.MeshPhongMaterial({color:silver}),(maxEscorts+2)*4);
  blades.frustumCulled=false;
  scene.add(blades);
  const hub=new T.Object3D();
  return (models:T.Group[],t:number)=>{
    let n=0;
    for(const frame of models){
      if(!frame.visible)continue;
      frame.updateMatrix();
      for(const s of [-1,1])for(const k of [-1,1]){
        hub.position.set(.554*s,.263,k*.345);
        hub.rotation.y=t*30*s*k+n;
        hub.updateMatrix();
        blades.setMatrixAt(n++,hub.matrix.premultiply(frame.matrix));
      }
    }
    blades.count=n;blades.instanceMatrix.needsUpdate=true;
  };
}

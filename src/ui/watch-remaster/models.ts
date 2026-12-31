import {harness} from './HarborMachines';
import * as T from 'three';
import {maxEscorts,type Role} from '../../engine/watch-encounters';
import type {Operator} from '../../engine/watch-campaign';
import {type WestGate, type Point} from '../../engine/watch-remaster';

import {Parts,amber,ice,red} from './parts';
export {Parts,amber,ice,red};
const ink=0x101827,slate=0x354460,carbon=0x152333,ivory=0xfff7dd,orange=0xf95c0a,silver=0x92a9b6;
const vests:Record<Operator,number>={
  player:0x3265ee,kang_taesik:orange,yoon_sungho:0xd6a567,
  lee_jaehoon:0x2795ff,lim_junho:0x80c144,safety_monitor:0xc5eb25
};
export function officer(parent:T.Object3D,operator?:Operator,harbor?:T.Texture){
  const vest=operator?vests[operator]:0xb0becd;
  const helmet=operator==='kang_taesik'?orange:
    operator==='lim_junho'||operator==='yoon_sungho'?0xffbc22:ivory;
  const root=new T.Group(),hips=new T.Group(),body=new T.Group();
  parent.add(root);root.add(hips);hips.add(body);
  const suit=new Parts(), led=new Parts();
  // Waterproof suit, segmented rescue vest, harness and portable radio.
  suit.oval(0,.07,0,.235,.173,.149,ink);
  suit.tube(0,.34,0,.235,.182,.43,slate);
  suit.plate(0,.405,0,.473,.39,.315,vest);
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
  // The helmet looks independently into turns. Its pivot sits above the collar.
  const neck=new T.Group(),head=new T.Group(),shell=new Parts(),lamp=new Parts();
  body.add(neck);neck.add(head);neck.position.y=.643;head.position.y=-.643;
  // Helmet rim, illuminated torch, protective visor, ear defenders and mask.
  shell.oval(0,.763,.013,.175,.203,.171,carbon);
  shell.oval(0,.78,.098,.172,.105,.129,0x0c3950);
  shell.oval(0,.695,.157,.11,.079,.063,ink);
  shell.oval(0,.885,0,.206,.166,.212,helmet);
  shell.oval(0,.857,.032,.23,.033,.263,helmet);
  shell.oval(0,.927,0,.055,.14,.186,helmet);
  shell.box(0,.916,.207,.153,.074,.04,ink);
  lamp.box(0,.916,.229,.115,.046,.01,0xf3ffff);
  lamp.box(0,.801,.223,.133,.012,.008,ice);
  for(const s of [-1,1]){
    shell.oval(.178*s,.759,0,.045,.093,.07,ink);
    shell.box(.215*s,.772,0,.023,.105,.078,vest);
    shell.box(s*.084,.688,.204,.042,.042,.015,silver);
    shell.box(s*.12,.94,-.144,.027,.035,.062,vest);
  }
  const accent=operator?vest:amber;
  shell.oval(0,.782,.168,.18,.094,.088,0x08334e);
  lamp.box(0,.798,.256,.246,.013,.009,ice);
  shell.box(0,.672,.218,.11,.079,.031,carbon);
  for(let j=0;j<3;j++)shell.box(0,.654+j*.019,.236,.084,.008,.013,silver);
  for(const side of [-1,1]){
    shell.tube(side*.118,.683,.19,.045,.046,.075,slate,Math.PI/2);
    lamp.tube(side*.118,.683,.231,.028,.028,.01,amber,Math.PI/2);
    shell.box(side*.217,.765,0,.034,.067,.099,accent);
    shell.box(side*.215,.847,0,.035,.074,.122,carbon);
    shell.box(side*.21,.87,.004,.042,.026,.15,accent);
    shell.line([side*.11,.965,-.124],[side*.11,1.037,.043],.031,accent);
    shell.box(side*.093,.931,-.181,.076,.045,.032,carbon);
    lamp.box(side*.093,.934,-.199,.058,.014,.01,amber);
    suit.line([side*.19,.545,.163],[side*.06,.305,.223],.042,ink);
    suit.box(side*.154,.446,.212,.077,.081,.047,silver);
    suit.box(side*.154,.446,.241,.048,.044,.015,ink);
    suit.box(side*.183,.511,-.25,.064,.128,.089,vest);
    suit.box(side*.189,.213,.131,.105,.109,.096,slate);
    suit.box(side*.189,.239,.182,.112,.024,.012,ivory);
  }
  shell.line([-.202,.741,.011],[-.199,.685,.219],.014,ink);
  shell.line([-.199,.685,.219],[-.069,.698,.255],.014,ink);
  shell.oval(-.073,.698,.255,.032,.02,.021,ink);
  for(const s of [-1,1]){
    shell.plate(s*.185,.844,-.083,.062,.106,.145,slate);
    shell.plate(s*.132,.945,.095,.067,.048,.168,accent,.43,0,-s*.52);
    shell.tube(s*.19,.776,-.021,.073,.074,.062,ink,0,Math.PI/2);
    shell.tube(s*.226,.776,-.021,.057,.059,.018,silver,0,Math.PI/2);
    lamp.tube(s*.239,.776,-.021,.032,.032,.01,accent,0,Math.PI/2);
    shell.hose([[s*.107,.675,.197],[s*.181,.63,.133],[s*.192,.661,-.037],[s*.17,.758,-.098]],.018,ink);
    shell.plate(s*.093,.878,-.192,.111,.054,.052,ink);
    lamp.box(s*.093,.88,-.221,.076,.014,.008,operator?ice:amber);
  }
  shell.plate(0,.946,-.187,.145,.095,.054,slate,.33);
  shell.box(0,.96,-.222,.104,.038,.014,ink,.33);
  lamp.box(0,.96,-.231,.068,.019,.01,operator?ice:amber,.33);
  if(harbor){
    // Assemble the lens guard, radio receiver and hard-hat fittings in the
    // existing articulating batches so they add no per-part draw calls.
    for(const side of [-1,1]){
      shell.plate(.186*side,.927,.019,.024,.056,.12,carbon);
      for(let j=0;j<4;j++)shell.box(.2*side,.927,.062-.029*j,.006,.032,.008,silver);
      shell.tube(.249*side,.776,-.021,.021,.021,.018,ink,0,Math.PI/2);
      shell.tube(.261*side,.776,-.021,.012,.012,.007,silver,0,Math.PI/2);
      suit.plate(side*.156,.43,.245,.091,.045,.038,ink);
      for(let j=0;j<3;j++)suit.box(side*.154,.412-.018*j,.266,.066,.006,.008,silver);
      suit.line([side*.188,.295,.167],[side*.225,.195,.147],.018,amber);
    }
    shell.plate(0,.922,.234,.136,.062,.01,slate);
    for(const side of [-1,0,1]){
      shell.tube(.04*side,.922,.243,.019,.019,.017,ink,Math.PI/2);
      lamp.tube(.04*side,.922,.254,.014,.014,.009,side?ice:ivory,Math.PI/2);
    }
    suit.hose([[-.169,.432,.262],[-.24,.395,.22],[-.269,.289,.16],[-.235,.227,.115]],.012,ink);
  }
  shell.build(head);lamp.build(head,true);
  // Articulated respirator visor catches the dock lights.
  const visor=new T.Mesh(new T.SphereGeometry(1,24,14),new T.MeshPhongMaterial({
    color:0x084a68,shininess:70,specular:0xc9faff,emissive:0x011c29
  }));
  visor.position.set(0,.785,.175);visor.scale.set(.179,.081,.082);head.add(visor);
  if(harbor){
    // Sample the existing harbor panorama in the curved glass. Rain beads
    // follow the head in local UV space, reflections track the camera.
    visor.material.onBeforeCompile=shader=>{
      shader.uniforms.port={value:harbor};
      shader.vertexShader='varying vec2 glassUv;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n glassUv=uv;');
      shader.fragmentShader='uniform sampler2D port; varying vec2 glassUv;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 eye=normalize(vViewPosition);
        vec3 ray=transformDirectionByInverseViewMatrix(reflect(-eye,normal),viewMatrix);
        vec2 sky=vec2(.5+.43*ray.x,.43+.26*ray.y);
        vec2 cell=glassUv*vec2(128.,62.);
        float seed=fract(sin(dot(floor(cell),vec2(39.77,7.35)))*1345.);
        vec2 delta=fract(cell)-.32-.35*seed;
        float bead=(1.-smoothstep(.08,.21,length(delta)))*step(.63,seed);
        vec3 dock=texture2D(port,sky+bead*delta).rgb;
        outgoingLight+=dock*vec3(.34,.58,.68)+vec3(.16,.4,.55)*bead;
        #include <opaque_fragment>`);
    };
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
  for(const s of [-1,1]){
    suit.plate(s*.251,.39,-.141,.105,.28,.152,vest,0,s*.09);
    suit.hose([[s*.13,.57,.17],[s*.19,.656,.024],[s*.19,.632,-.182],[s*.15,.523,-.306]],.021,carbon);
    suit.plate(s*.092,.496,.183,.113,.099,.068,vest);
    suit.plate(s*.198,.146,-.134,.133,.105,.129,slate);
  }
  if(!operator){
    suit.plate(0,.422,-.343,.23,.21,.056,orange);
    led.box(0,.422,-.378,.157,.043,.01,ivory);led.box(0,.422,-.379,.043,.156,.012,ivory);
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
    shin.box(0,-.067,.089,.152,.139,.065,carbon,.08);
    shin.box(0,-.067,.125,.119,.087,.026,vest,.08);
    shin.box(0,-.365,.163,.159,.075,.049,slate);
    arm.box(s*.088,-.071,.026,.069,.145,.182,vest,0,s*.16);
    hand.box(s*.069,-.118,.009,.058,.143,.116,ink);
    hand.box(s*.105,-.115,.007,.017,.084,.078,ice);
    for(let j=0;j<3;j++)hand.box(0,-.245-j*.033,.062,.121,.024,.046,slate);
    thigh.plate(s*.092,-.226,.039,.114,.188,.17,slate,0,s*.08);
    shin.plate(s*.074,-.121,-.009,.085,.211,.155,carbon,-.09);
    shin.line([s*.112,-.04,-.023],[s*.105,-.298,-.045],.035,silver);
    arm.plate(s*.098,-.035,-.017,.137,.166,.221,vest,.14,s*.19);
    arm.box(s*.117,-.038,-.13,.078,.047,.021,ivory);
    hand.plate(s*.026,-.106,-.062,.171,.203,.098,slate);
    hand.box(s*.037,-.12,-.116,.118,.043,.022,vest);
    const upper=thigh.build(hips),lower=shin.build(upper),shoulder=arm.build(body),elbow=hand.build(shoulder);
    upper.position.set(.125*s,.025,0); lower.position.y=-.38;
    shoulder.position.set(.296*s,.534,0);elbow.position.y=-.28;
    return {upper,lower,shoulder,elbow,s};
  });
  const mount=operator?harness(body,operator):undefined;
  let phase=0,blend=0,yaw=.45;
  return (g:Pick<WestGate,'player'|'rescue'|'dash'|'dodgePeriod'|'showWorker'|'shift'|'skillTime'|'charge'>,t:number,dt:number,brief:boolean,escort?:Point,inspect?:number)=>{
    const p=escort?{...escort,yaw:Math.atan2(g.player.x-escort.x,g.player.z-escort.z),moving:g.rescue==='escort'&&g.player.moving}:g.player;
    const fast=!escort&&g.dash>g.dodgePeriod-.16;
    root.visible=!escort||g.showWorker||g.rescue==='escort';
    root.scale.setScalar(escort?.91:brief?1.09:g.shift?1.24:1);
    blend=T.MathUtils.damp(blend,p.moving||fast?1:0,18,dt);
    phase+=dt*blend*15.6;
    const aim=inspect??(brief?.48+Math.sin(t*.43)*.16:p.yaw);
    const glance=Math.atan2(Math.sin(aim-yaw),Math.cos(aim-yaw));
    neck.rotation.y=T.MathUtils.damp(neck.rotation.y,brief?.2*Math.sin(t*.9):T.MathUtils.clamp(glance,-.47,.47),9,dt);
    neck.rotation.x=fast?-.54:brief?.055*Math.sin(t*1.7):-.13*blend;
    yaw+=Math.atan2(Math.sin(aim-yaw),Math.cos(aim-yaw))*(1-Math.exp(-dt*22));
    root.position.set(p.x,0,p.z);root.rotation.y=yaw;
    mount?.(g,t,yaw);
    hips.position.y=.802+Math.sin(phase*2)*blend*.048-(fast?.11:0);
    const recoil=!escort&&g.shift?.arsenal.rails[0];
    body.rotation.set(.025+.22*blend+(fast?.48:0)-(recoil?.14:0),Math.sin(phase)*.22*blend,fast?-.31:Math.sin(t*1.8)*.022);
    for(const {s,upper,lower,shoulder,elbow} of limbs){
      const a=phase+(s>0?Math.PI:0), swing=Math.sin(a)*blend;
      upper.rotation.set(-.08-.74*swing,.05*s,.07*s);
      lower.rotation.x=.135+blend*(.23+.83*Math.max(0,-Math.cos(a)));
      shoulder.rotation.set(.06+.68*swing+Math.sin(t*2)*.038,0,s*.155);
      elbow.rotation.x=-.4-.61*blend-(s===1?.29:0);
      if(brief&&inspect===undefined&&s===1){shoulder.rotation.x=-.48;elbow.rotation.x=-1.34}
      if(!escort&&g.skillTime>0)shoulder.rotation.z=s*.95;
    }
  };
}

export const beacons:Record<Role,number>={scout:red,lancer:0xff9927,mortar:0xe858ff,armor:0xffdd65};
export function drone(heavy=false,friendly=false,variant=0,role:Role='scout'){
  const frame=new T.Group(),b=new Parts(),light=new Parts();
  const color=friendly?ice:beacons[role];
  b.plate(0,0,0,.71,.305,.63,ink);
  const coat=friendly?ivory:orange;
  b.plate(0,.135,0,.59,.142,.46,coat);
  b.tube(0,.027,.333,.159,.128,.111,slate,Math.PI/2);
  b.tube(0,.027,.395,.109,.119,.041,ink,Math.PI/2);
  light.tube(0,.027,.421,.079,.079,.024,color,Math.PI/2);
  light.oval(0,.024,.442,.036,.041,.019,ivory);
  for(const s of [-1,1]){
    b.plate(s*.241,.078,.277,.154,.22,.226,coat,-.33,0,-s*.24);
    b.plate(s*.167,.164,-.126,.149,.144,.396,slate,.24);
    for(let i=0;i<3;i++)b.box(s*.168,.248-i*.023,-.224+i*.084,.112,.021,.045,ink,.24);
    b.tube(s*.131,-.044,-.295,.074,.097,.147,slate,Math.PI/2);
    light.tube(s*.131,-.044,-.382,.057,.057,.036,color,Math.PI/2);
  }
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
      b.tube(x,.163,z,.241,.171,.117,slate);
      light.tube(x,.193,z,.252,.245,.028,color);
      b.plate(x+s*.205,.215,z,.098,.088,.192,coat);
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
  if(friendly){
    // Stabilised inspection camera, radio mast and high-visibility rescue markings.
    b.plate(0,-.228,.117,.29,.21,.256,slate);
    b.tube(0,-.22,.262,.117,.105,.09,ink,Math.PI/2);
    light.tube(0,-.22,.317,.077,.077,.027,ice,Math.PI/2);
    b.tube(0,.32,-.196,.019,.036,.281,carbon);
    light.oval(0,.463,-.196,.033,.041,.033,ice);
    for(const side of [-1,1]){
      b.box(side*.278,.201,.022,.071,.042,.245,orange);
      b.box(side*.278,.226,.022,.075,.012,.055,ivory);
      b.box(side*.279,-.35,.172,.068,.046,.088,orange);
    }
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
      if(!frame.visible||frame.userData.fixed)continue;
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

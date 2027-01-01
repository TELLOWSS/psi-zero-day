import {bindUniform,joint} from './Uniform';
import type {BootContact} from './BootContact';
import {reaction,CrewMotion,legPose,pelvisHeight,thighLength,shinLength} from './CrewMotion';
import {harness} from './HarborMachines';
import * as T from 'three';
import {maxEscorts,type Role} from '../../engine/watch-encounters';
import type {Operator} from '../../engine/watch-campaign';
import {type WestGate, type Point} from '../../engine/watch-remaster';

import {Parts,amber,ice,red} from './parts';
export {Parts,amber,ice,red};
const ink=0x101827,slate=0x405164,carbon=0x152333,ivory=0xe8e4d3,orange=0xe97529,silver=0x92a9b6;
const vests:Record<Operator,number>={
  player:0x32668a,kang_taesik:orange,yoon_sungho:0xd6a567,
  lee_jaehoon:0x338ba4,lim_junho:0x80c144,safety_monitor:0xa7c64f
};
export function officer(parent:T.Object3D,operator?:Operator,harbor?:T.Texture,contacts?:readonly BootContact[],displayKit=false){
  const vest=operator?vests[operator]:0xb0becd;
  const helmet=operator==='kang_taesik'?orange:
    operator==='lim_junho'||operator==='yoon_sungho'?0xdca041:ivory;
  const root=new T.Group(),hips=joint(root,'pelvis',0,.93),body=joint(hips,'spine');
  parent.add(root);
  const panels:Parameters<typeof bindUniform>[1]=[];
  const suit=new Parts(), led=new Parts();
  body.scale.set(.758,.967,.788);
  // A fitted shell with a cinched waist, storm collar and reflective webbing.
  suit.oval(0,.063,0,.207,.135,.14,slate);
  // Overlap the hip pivot with a continuous utility belt.
  suit.tube(0,.121,0,.23,.222,.077,carbon);
  suit.tube(0,.093,0,.223,.221,.014,ink);
  panels.push({joint:body,parent:hips,dye:vest,rows:[[.04,.206,.135,0],[.13,.225,.156,0],[.19,.214,.144,0],
    [.24,.224,.153,0],[.29,.218,.154,0],[.39,.246,.175,.002],
    [.49,.272,.181,0],[.556,.298,.156,0],[.59,.265,.137,0],
    [.623,.166,.118,0],[.652,.134,.112,0]]});
  suit.tube(0,.631,0,.139,.169,.093,carbon);
  suit.tube(0,.648,0,.151,.148,.022,slate);
  suit.plate(0,.165,0,.46,.077,.437,ink);
  suit.plate(0,.154,.225,.116,.06,.03,silver);
  suit.box(0,.154,.245,.076,.035,.016,carbon);
  suit.plate(0,.42,.171,.026,.403,.029,carbon);
  suit.box(0,.466,.19,.009,.282,.008,silver);
  for(let j=0;j<6;j++)suit.box(0,.244+j*.023,.19,.066,.008,.011,ink);
  for(const side of [-1,1]){
    suit.plate(side*.121,.418,.157,.078,.383,.035,ink,0,-side*.164);
    suit.plate(side*.126,.42,.178,.049,.37,.013,0xd8ef64,0,-side*.164);
    suit.box(side*.129,.437,.186,.023,.323,.01,ivory,0,-side*.164);
    suit.plate(side*.164,.216,.158,.113,.149,.085,carbon);
    suit.plate(side*.16,.249,.205,.111,.064,.019,slate);
    suit.box(side*.16,.251,.219,.066,.012,.014,ivory);
    suit.hose([[side*.151,.573,.162],[side*.156,.604,.108],[side*.153,.612,-.056],[side*.134,.533,-.167]],.031,ink);
    suit.plate(side*.059,.39,.194,.076,.15,.048,slate);
    // Load-bearing webbing, retaining clips and reflective seam tape.
    suit.plate(side*.113,.559,.176,.089,.05,.028,carbon,0,-side*.15);
    for(let j=0;j<3;j++)suit.box(side*.113,.543+j*.014,.192,.062,.004,.009,silver);
    suit.box(side*.11,.59,.172,.056,.014,.011,ivory);
    suit.plate(side*.172,.144,.199,.077,.067,.038,carbon,0,0,side*.24);
    suit.box(side*.172,.148,.222,.054,.019,.016,slate,0,0,side*.24);
    for(let j=0;j<3;j++)suit.box(side*.088,.148+j*.012,.213,.046,.005,.012,slate);
    for(let j=0;j<4;j++)suit.box(side*.059,.351+j*.021,.221,.053,.009,.012,ink);
    suit.box(side*.059,.44,.222,.039,.014,.013,amber);
    suit.plate(side*.215,.163,-.044,.101,.135,.171,carbon);
  }
  suit.plate(0,.309,0,.45,.043,.338,ivory);
  suit.box(0,.425,-.218,.35,.466,.152,ink);
  suit.box(0,.428,-.299,.284,.373,.054,slate);
  suit.box(0,.532,-.328,.244,.107,.042,carbon);
  suit.box(.112,.73,-.22,.014,.265,.014,ink);
  suit.box(0,.293,-.332,.29,.064,.038,vest);
  led.box(0,.545,-.353,.179,.029,.014,ice);
  for(let i=0;i<3;i++)led.box(.08-.08*i,.406,-.334,.045,.017,.014,i===2?amber:ice);
  // The helmet looks independently into turns. Its pivot sits above the collar.
  const neck=joint(body,'cervical'),head=joint(neck,'head'),shell=new Parts(),lamp=new Parts();
  neck.position.y=.657;head.scale.set(.853,.747,.87);head.position.y=-.643*head.scale.y;
  // Helmet rim, illuminated torch, protective visor, ear defenders and mask.
  shell.oval(0,.763,.013,.175,.203,.171,carbon);

  shell.oval(0,.695,.157,.11,.079,.063,ink);
  shell.oval(0,.885,0,.206,.166,.212,helmet);
  for(const side of [-1,1]){
    shell.line([side*.143,.975,.12],[side*.142,1.006,-.087],.014,silver);
    shell.line([side*.163,.812,.079],[side*.098,.659,.164],.021,ink);
  }
  shell.oval(0,.857,.032,.23,.033,.263,helmet);
  shell.oval(0,.927,0,.055,.14,.186,helmet);
  shell.box(0,.916,.207,.153,.074,.04,ink);
  lamp.box(0,.916,.229,.115,.046,.01,0xf3ffff);

  for(const s of [-1,1]){
    shell.oval(.178*s,.759,0,.045,.093,.07,ink);
    shell.box(.215*s,.772,0,.023,.105,.078,vest);
    shell.box(s*.084,.688,.204,.042,.042,.015,silver);
    shell.box(s*.12,.94,-.144,.027,.035,.062,vest);
  }
  const accent=operator?vest:amber;
  shell.oval(0,.78,.144,.197,.104,.114,ink);
  // Recessed side status lamps leave the curved shield uninterrupted.
  for(const side of [-1,1]){
    shell.plate(side*.177,.78,.142,.034,.098,.094,carbon,0,-side*.09,side*.45);
    lamp.box(side*.173,.781,.195,.033,.009,.015,ice,0,0,side*.67);
    shell.tube(side*.193,.78,.153,.017,.017,.013,silver,0,Math.PI/2);
    shell.hose([[side*.203,.847,.08],[side*.174,.855,.166],[side*.105,.856,.247],[0,.858,.266]],.009,ink);
    shell.hose([[side*.19,.74,.126],[side*.151,.717,.202],[side*.091,.705,.24],[0,.702,.246]],.008,carbon);
    shell.plate(side*.104,.68,.212,.082,.072,.046,carbon,0,-side*.16,side*.27);
    for(let k=0;k<4;k++)shell.box(side*(.084+k*.013),.682,.24,.006,.041,.009,silver,0,-side*.16);
  }
  shell.box(0,.672,.218,.11,.079,.031,carbon);
  for(let j=0;j<3;j++)shell.box(0,.654+j*.019,.236,.084,.008,.013,silver);
  for(const side of [-1,1]){
    shell.tube(side*.118,.683,.19,.045,.046,.075,slate,Math.PI/2);
    shell.tube(side*.118,.683,.231,.032,.032,.01,ink,Math.PI/2);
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
  for(const side of [-1,1]){
    shell.hose([[side*.198,.877,.057],[side*.168,.942,.127],[side*.082,1.022,.094],[side*.064,1.031,-.068]],.009,slate);
    for(let j=0;j<4;j++)shell.plate(side*(.186-.007*j),.893+.017*j,-.069,.024,.009,.083,ink,.19,side*.28);
    for(let j=0;j<7;j++){
      const angle=j*.89;
      shell.tube(side*.236,.776+.046*Math.cos(angle),-.021+.046*Math.sin(angle),.005,.005,.014,carbon,0,Math.PI/2);
    }
    shell.hose([[side*.119,.655,.203],[side*.168,.608,.138],[side*.189,.604,.035],[side*.178,.735,-.064]],.013,slate);
  }
  shell.build(head);lamp.build(head,true);
  // Articulated respirator visor catches the dock lights.
  const visor=new T.Mesh(new T.SphereGeometry(1,48,28),new T.MeshPhongMaterial({
    color:0x071825,shininess:110,specular:0x889ea2,emissive:0x021016
  }));
  visor.position.set(0,.78,.156);visor.scale.set(.192,.092,.117);head.add(visor);
  if(harbor){
    // Sample the selected district panorama in the curved glass. Rain beads
    // follow the head in local UV space, reflections track the camera.
    visor.material.onBeforeCompile=shader=>{
      shader.uniforms.port={value:harbor};
      shader.uniforms.skyTile={value:new T.Vector4(harbor.offset.x,harbor.offset.y,harbor.repeat.x,harbor.repeat.y)};
      shader.vertexShader='varying vec2 glassUv;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n glassUv=uv;');
      shader.fragmentShader='uniform sampler2D port; uniform vec4 skyTile; varying vec2 glassUv;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 eye=normalize(vViewPosition);
        vec3 ray=transformDirectionByInverseViewMatrix(reflect(-eye,normal),viewMatrix);
        vec2 sky=vec2(.5+.36*ray.x,.43+.17*ray.y);
        vec2 cell=glassUv*vec2(128.,62.);
        float seed=fract(sin(dot(floor(cell),vec2(39.77,7.35)))*1345.);
        vec2 delta=fract(cell)-.32-.35*seed;
        float bead=(1.-smoothstep(.08,.21,length(delta)))*step(.63,seed);
        vec3 dock=texture2D(port,skyTile.xy+skyTile.zw*(sky+bead*delta*.21)).rgb;
        float edge=pow(1.-abs(dot(normal,eye)),2.);
        float horizon=exp(-abs(ray.y+.14+ray.x*.07)*32.);
        outgoingLight=outgoingLight*.65+dock*vec3(.21,.34,.39)+vec3(.07,.13,.14)*bead;
        outgoingLight+=vec3(.13,.54,.59)*(edge*.56+horizon*.76)+vec3(.074,.16,.185)*smoothstep(.0,.95,ray.y);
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
    suit.plate(s*.092,.506,.218,.094,.054,.012,carbon);
    suit.box(s*.092,.518,.226,.08,.007,.007,ivory);
    for(let i=0;i<4;i++)suit.box(s*(.059+i*.021),.497,.228,.011,.014,.006,i===2?amber:silver);
    suit.plate(s*.198,.146,-.134,.133,.105,.129,slate);
  }
  if(!operator){
    suit.plate(0,.422,-.343,.23,.21,.056,orange);
    led.box(0,.422,-.378,.157,.043,.01,ivory);led.box(0,.422,-.379,.043,.156,.012,ivory);
  }
  suit.build(body);led.build(body,true);
  const limbs=[-1,1].map(s=>{
    const thigh=new Parts(),shin=new Parts(),boot=new Parts(),arm=new Parts(),hand=new Parts();
    const side=s<0?'R':'L';
    const upper=joint(hips,'thigh.'+side,.102*s),lower=joint(upper,'shin.'+side,0,-thighLength);
    const foot=joint(lower,'ankle.'+side,0,-shinLength);
    const clavicle=joint(body,'clavicle.'+side,.146*s,.554);
    const shoulder=joint(clavicle,'shoulder.'+side,.142*s,-.036);
    const elbow=joint(shoulder,'elbow.'+side,0,-.312);
    const wrist=joint(elbow,'wrist.'+side,0,-.237);
    const palm=new Parts();
    panels.push({joint:upper,parent:hips,next:lower,dye:slate,rows:[[-.447,.073,.074,.003],[-.376,.075,.083,.012],[-.331,.08,.083,0],
      [-.308,.074,.08,0],[-.235,.09,.101,0],[-.12,.097,.106,.002],[-.031,.102,.101,0],[.045,.086,.073,0]]});
    thigh.plate(s*.074,-.195,.009,.061,.158,.142,carbon);
    thigh.plate(s*.084,-.16,.011,.063,.044,.146,ink);
    thigh.box(s*.117,-.167,.018,.009,.018,.062,silver);
    thigh.oval(0,-.424,.005,.074,.077,.073,ink);
    panels.push({joint:lower,parent:upper,next:foot,dye:slate,rows:[[-.433,.053,.065,0],[-.34,.06,.069,0],[-.295,.058,.066,0],
      [-.232,.069,.073,-.011],[-.148,.076,.084,-.017],[-.066,.068,.074,-.004],[.016,.074,.077,0]]});
    shin.plate(0,-.024,.068,.126,.14,.059,carbon,.12);
    shin.plate(0,-.027,.1,.096,.085,.018,vest,.12);
    for(const edge of [-1,1]){
      shin.tube(.068*edge,-.032,.029,.026,.024,.035,slate,0,Math.PI/2);
      shin.tube(.088*edge,-.032,.029,.013,.013,.007,silver,0,Math.PI/2);
      thigh.plate(edge*.066,-.248,.018,.028,.03,.141,ink);
    }
    shin.tube(0,-.271,0,.074,.073,.028,ivory);
    shin.tube(0,-.304,0,.072,.074,.026,vest);
    boot.plate(0,-.088,.056,.148,.029,.272,0x070b15);
    for(let j=0;j<6;j++)boot.plate(0,-.105,-.055+j*.044,.142,.02,.032,0x12181e);
    boot.plate(0,-.029,-.051,.127,.104,.072,slate,.09);
    for(const edge of [-1,1])boot.box(edge*.068,-.061,.055,.014,.018,.172,0x475059);
    boot.oval(0,-.053,.055,.076,.059,.134,ink);
    boot.plate(0,-.057,.141,.141,.058,.097,carbon);
    boot.tube(0,.001,0,.071,.073,.145,carbon);
    for(let j=0;j<3;j++)boot.box(0,.044-j*.026,.067,.088,.009,.016,slate);
    panels.push({joint:shoulder,parent:clavicle,next:elbow,dye:slate,rows:[[-.335,.058,.065,0],[-.257,.067,.07,0],[-.222,.064,.069,.005],
      [-.146,.078,.082,0],[-.058,.091,.104,0],[.026,.096,.104,0],[.086,.067,.074,0],[.096,.009,.01,0]]});
    arm.oval(0,.005,0,.111,.111,.118,vest);
    arm.plate(s*.059,.017,0,.13,.154,.225,carbon,0,s*.14);
    arm.plate(s*.073,.023,0,.132,.135,.223,vest,0,s*.14);
    arm.plate(s*.077,.077,0,.113,.047,.203,slate,0,s*.15);
    for(const sign of [-1,1]){
      arm.tube(s*.116,.044,sign*.074,.009,.009,.027,silver,0,Math.PI/2);
      arm.plate(s*.088,-.011,sign*.083,.038,.062,.028,ink,0,s*.24);
    }
    for(let i=0;i<3;i++)arm.plate(s*.07,-.175-i*.026,0,.034,.016,.105,carbon,0,-s*.14);
    arm.tube(0,-.293,0,.073,.07,.049,carbon);
    arm.tube(0,-.275,0,.078,.078,.012,slate);
    arm.tube(0,-.111,0,.117,.113,.044,vest);
    arm.tube(0,-.111,0,.118,.117,.021,ivory);
    arm.plate(s*.143,-.014,.001,.015,.079,.128,ink);
    arm.box(s*.155,-.014,.008,.008,.017,.075,ivory);
    arm.box(s*.155,-.014,.008,.009,.071,.017,ivory);
    arm.oval(0,-.312,0,.066,.066,.069,carbon);
    panels.push({joint:elbow,parent:shoulder,next:wrist,dye:slate,rows:[[-.267,.047,.048,0],[-.181,.051,.058,0],[-.113,.069,.072,0],
      [-.054,.074,.077,0],[.021,.069,.068,0]]});
    hand.plate(0,-.145,-.015,.128,.156,.115,carbon);
    hand.plate(s*.05,-.137,0,.054,.149,.127,ink,0,-s*.09);
    hand.plate(s*.062,-.129,0,.046,.117,.102,slate,0,-s*.09);
    hand.box(s*.084,-.117,0,.007,.012,.077,ivory);
    hand.box(s*.084,-.145,0,.007,.005,.077,orange);
    hand.tube(0,-.227,0,.062,.061,.052,ink);
    palm.oval(0,-.05,.005,.052,.069,.058,ink);
    // Four individually curled fingers, a reinforced knuckle and opposing thumb.
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.024,len=[.063,.078,.082,.073][j]!;
      palm.plate(x,-.073,.044,.024,len,.034,carbon,-.24);
      palm.oval(x,-.076-len*.44,.029,.012,.018,.027,ink);
      palm.plate(x,-.057,-.043,.021,.036,.012,slate,.17);
    }
    palm.oval(-s*.046,-.055,.048,.021,.044,.026,slate);
    palm.plate(0,-.031,-.049,.075,.03,.013,carbon);
    if(s===1){
      palm.plate(0,-.11,.073,.119,.209,.029,ink);
      palm.plate(0,-.11,.09,.104,.182,.012,0x125266);
      for(let j=0;j<4;j++)palm.box(0,-.123+j*.018,.099,.069-j*.009,.006,.006,j?ice:amber);
    }
    thigh.build(upper);shin.build(lower);boot.build(foot);
    arm.build(shoulder);hand.build(elbow);palm.build(wrist);
    return {upper,lower,foot,clavicle,shoulder,elbow,wrist,s,contact:contacts?.[s===1?1:0]};
  });
  const tailor=bindUniform(root,panels,!!operator);
  const mount=operator?harness(body,operator,displayKit):undefined;
  const motion=new CrewMotion();
  let yaw=.45;
  return (g:Pick<WestGate,'player'|'rescue'|'dash'|'dodgePeriod'|'showWorker'|'shift'|'skillTime'|'charge'>,t:number,dt:number,brief:boolean,escort?:Point,inspect?:number,hitAge=Infinity,reduced=false,
    portrait?:{clear:boolean;progress:number},close=false)=>{
    tailor(brief||close||!!portrait||inspect!==undefined);
    const p=escort?{...escort,yaw:Math.atan2(g.player.x-escort.x,g.player.z-escort.z),moving:g.rescue==='escort'&&g.player.moving}:g.player;
    const fast=!brief&&!escort&&g.dash>g.dodgePeriod-.16;
    root.visible=!escort||(!portrait&&(g.showWorker||g.rescue==='escort'));
    root.scale.setScalar(escort?.93:brief?1.09:g.shift?1.24:1.12);
    motion.advance(p.x,p.z,root.scale.x,dt,p.moving,fast,brief);
    const {phase,blend,dash}=motion;
    const consult=!portrait&&brief&&inspect===undefined&&!escort;
    const check=consult ? .5-.5*Math.cos(t*1.63) : 0;
    const aim=inspect??(brief?.48+Math.sin(t*.43)*.16:p.yaw);
    if(portrait)yaw=portrait.clear?-.39+.24*portrait.progress:-.57;
    const glance=Math.atan2(Math.sin(aim-yaw),Math.cos(aim-yaw));
    const {hit,brake,lean}=reaction(hitAge,g.dodgePeriod-g.dash,glance,brief||!!escort||reduced);
    neck.rotation.y=T.MathUtils.damp(neck.rotation.y,brief?.12*Math.sin(t*.9)+check*.31:T.MathUtils.clamp(glance,-.47,.47),9,dt);
    neck.rotation.x=-.39*dash+(brief?.04*Math.sin(t*1.7)+.31*check:-.13*blend);
    neck.rotation.x+=.26*hit-.1*brake;
    if(portrait){
      neck.rotation.set(portrait.clear?.17-.23*portrait.progress:.32+.08*portrait.progress,.18,0);
    }else yaw+=Math.atan2(Math.sin(aim-yaw),Math.cos(aim-yaw))*(1-Math.exp(-dt*22));
    if(portrait)root.position.set(0,0,5);
    else root.position.set(p.x,0,p.z);
    root.rotation.y=yaw;
    mount?.(g,t,yaw,reduced);
    hips.position.y=pelvisHeight(phase,blend,dash)-.073*hit-.045*brake;
    body.position.x=.035*lean*blend+.022*hit;
    const recoil=!brief&&!escort&&g.shift?.arsenal.rails[0];
    const breath=Math.sin(t*2.04)*(1-blend);
    body.position.y=.005*breath;
    body.rotation.set(.035+.19*blend+.37*dash-(recoil?.14:0),Math.sin(phase*2*Math.PI)*.147*blend,-.23*dash+.013*breath);
    body.rotation.x+=.13*brake-.39*hit;
    const gait=blend*Math.sin(phase*2*Math.PI);
    hips.rotation.y=-.097*gait;
    body.rotation.y+=.22*lean*blend+.21*hit+.103*gait;
    body.rotation.z+=.15*lean*blend+.13*hit+.09*brake;
    if(portrait)body.rotation.x=portrait.clear?.035:.21;
    if(contacts)hips.updateWorldMatrix(true,false);
    for(const {s,upper,lower,foot,clavicle,shoulder,elbow,wrist,contact} of limbs){
      const leg=legPose(phase,blend,hips.position.y,s);
      upper.rotation.x=leg.hip;
      lower.rotation.x=leg.knee;
      foot.rotation.x=leg.ankle;
      if(contact){
        upper.updateWorldMatrix(false,true);
        contact.ankle.setFromMatrixPosition(foot.matrixWorld);
        contact.update(root.scale.x,yaw,dt,!brief);
      }
      clavicle.rotation.y=-s*.08*leg.swing-.06*hit;
      clavicle.rotation.z=s*(.036*breath+.14*dash+.052*leg.swing);
      wrist.rotation.set(-.09+.13*leg.swing,consult&&s===1?-.21-.17*check:0,-s*.069);
      shoulder.rotation.set(.065+.72*leg.swing+breath*.034,0,s*.137);
      elbow.rotation.x=-.34-.87*blend-(s===1?.21:0);
      if(consult&&s===1){
        shoulder.rotation.set(-.38-check*.33,-.25,.14);
        elbow.rotation.x=-1.41-check*.27;
      }
      shoulder.rotation.x+=s*(.37*dash-.19*brake)-.53*hit;
      shoulder.rotation.z+=s*(.2*dash+.17*hit);
      elbow.rotation.x-=.27*dash+.45*hit;
      if(portrait&&portrait.clear&&s===1){
        shoulder.rotation.x=-.55*portrait.progress;
        elbow.rotation.x-=1.45*portrait.progress;
      }
      if(!brief&&!escort&&g.skillTime>0)shoulder.rotation.z=s*.95;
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

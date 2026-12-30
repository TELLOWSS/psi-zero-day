import * as T from 'three';
import {Parts,ice,amber} from '../watch-remaster/parts';
import type {CharacterId} from '../../domain/patrol-survivors';
import {legLength,stride,turnTo,WestMotion} from './motion';

const ink=0x101923,webbing=0x182738,jacket=0x243e54,white=0xece9d8,metal=0x9eb4bb,hiVis=0xdaee5c;
const colors:Record<CharacterId,number>={
  player:0x1279bf,kang_taesik:0xf98615,yoon_sungho:0xccaa69,lee_jaehoon:0x358edf,
  lim_junho:0x91bd28,safety_monitor:0xb2d735,yoon:0xccaa69,park:0xf98615,jung:0x1279bf
};
const sides=[-1,1];
function pivot(parent:T.Object3D,x=0,y=0,z=0){
  const node=new T.Group();node.position.set(x,y,z);parent.add(node);return node;
}

// Tailored cross sections. Each ring gives height, half-width, half-depth
// and fore/aft offset. Stitch normals across the longitudinal fabric seam.
function tailored(parent:T.Object3D,paint:number,profile:number[][],folds=.025){
  const pos:number[]=[],indices:number[]=[],colors:number[]=[],steps=24;
  const base=new T.Color(paint);
  for(let j=0;j<profile.length;j++){
    const [y=0,w=0,d=0,z=0]=profile[j]!;
    for(let i=0;i<steps;i++){
      const a=i*Math.PI*2/steps,b=1+folds*(Math.sin(5*a+j*.8)+.38*Math.sin(11*a-j*2));
      pos.push(w*Math.sin(a)*b,y,z+d*Math.cos(a)*b);
      const value=.89+.11*Math.cos(j*3+a*2);
      colors.push(base.r*value,base.g*value,base.b*value);
      if(j>0){
        const k=(j-1)*steps+i,n=(j-1)*steps+(i+1)%steps;
        indices.push(k,n,k+steps,k+steps,n,n+steps);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,shininess:13,specular:0x263340}));
  parent.add(mesh);
  return mesh;
}

function head(parent:T.Group,paint:number,helmet:number){
  const neck=pivot(parent,0,.634,0),shell=new Parts(),lamp=new Parts();
  shell.oval(0,.105,.016,.154,.192,.158,ink);
  // Rolled shell lip, raised impact ribs and a forward-mounted work light.
  const cap=tailored(neck,helmet,[[.18,.18,.19],[.213,.194,.2],[.265,.184,.189],
    [.31,.153,.159],[.343,.102,.108],[.359,.045,.052],[.36,0,0]],0);
  cap.material.shininess=65;cap.material.specular.setHex(0xc3d8e2);
  shell.oval(0,.184,.025,.212,.026,.241,helmet);
  shell.oval(0,.169,.04,.202,.011,.213,ink);
  for(const s of sides){
    shell.hose([[s*.065,.225,-.178],[s*.063,.323,-.122],[s*.06,.36,0],[s*.062,.32,.134],[s*.062,.227,.188]],.013,helmet);
    shell.plate(s*.18,.242,.006,.032,.048,.126,paint);
    shell.tube(s*.162,.111,0,.077,.076,.061,webbing,0,Math.PI/2);
    shell.tube(s*.195,.111,0,.054,.054,.012,metal,0,Math.PI/2);
    lamp.tube(s*.202,.111,0,.026,.026,.012,ice,0,Math.PI/2);
    shell.hose([[s*.157,.105,-.047],[s*.156,.01,.015],[s*.067,-.028,.137]],.014,ink);
    shell.tube(s*.087,.002,.18,.042,.044,.055,ink,Math.PI/2);
    shell.tube(s*.087,.002,.211,.031,.031,.012,metal,Math.PI/2);
    shell.tube(s*.087,.002,.219,.021,.021,.007,webbing,Math.PI/2);
    lamp.box(s*.091,.22,-.175,.064,.021,.015,amber,0,0,-s*.45);
  }
  const visor=new T.Mesh(new T.SphereGeometry(1,36,18),new T.MeshPhongMaterial({
    color:0x06405a,emissive:0x02171c,specular:0xc7faff,shininess:82
  }));
  visor.position.set(0,.105,.119);visor.scale.set(.16,.093,.103);neck.add(visor);
  shell.plate(0,.021,.171,.137,.101,.101,webbing,-.18);
  for(let i=0;i<4;i++)shell.box(0,-.004+i*.015,.223,.074,.006,.012,ink);
  shell.plate(0,.234,.205,.142,.071,.051,ink);
  lamp.box(0,.232,.234,.101,.034,.012,0xf1ffff);
  lamp.hose([[-.125,.124,.184],[0,.139,.22],[.125,.124,.184]],.0055,ice);
  shell.hose([[-.192,.1,0],[-.201,.038,.095],[-.139,.018,.218],[-.072,.037,.243]],.009,ink);
  shell.oval(-.064,.037,.242,.03,.016,.016,ink);
  shell.build(neck);lamp.build(neck,true);
  return neck;
}

function jacketRig(parent:T.Group,paint:number){
  const kit=new Parts(),led=new Parts();
  tailored(parent,jacket,[[-.07,.172,.13],[.02,.217,.144],[.075,.201,.14],[.14,.214,.145],[.22,.196,.14],
    [.31,.221,.153],[.42,.237,.172],[.515,.272,.148],[.569,.233,.145],[.602,.147,.115],[.66,.112,.096]],.053);
  tailored(parent,paint,[[.193,.199,.147],[.22,.22,.165],[.28,.212,.166],[.395,.251,.182],
    [.48,.263,.174],[.558,.225,.152],[.609,.147,.122]],.016);
  kit.tube(0,.604,0,.153,.164,.075,ink);
  kit.oval(0,.144,0,.228,.068,.163,ink);
  kit.plate(0,.142,.162,.125,.073,.04,metal);
  kit.box(0,.142,.184,.083,.041,.014,ink);
  kit.box(0,.421,.179,.024,.327,.022,ink);
  for(const s of sides){
    // Reflective strips, clipped chest harness, radio straps and utility pouches.
    kit.hose([[s*.174,.215,.087],[s*.161,.38,.149],[s*.142,.54,.138],[s*.135,.596,.018],[s*.169,.54,-.133],[s*.169,.265,-.129]],.032,hiVis);
    kit.hose([[s*.176,.21,.106],[s*.166,.38,.174],[s*.144,.54,.163]],.012,white);
    kit.line([s*.195,.521,.124],[s*.07,.251,.193],.039,ink);
    kit.plate(s*.147,.415,.168,.072,.074,.028,metal,0,s*-.34);
    kit.box(s*.147,.416,.184,.04,.037,.009,webbing);
    kit.plate(s*.115,.248,.169,.166,.104,.058,webbing);
    kit.box(s*.115,.27,.2,.145,.015,.009,metal);
    kit.plate(s*.218,.146,0,.1,.146,.166,ink);
    kit.plate(s*.243,.178,0,.075,.068,.158,jacket);
    kit.box(s*.282,.17,.015,.009,.027,.041,metal);
    kit.box(s*.183,.413,-.203,.048,.27,.095,ink);
    kit.plate(s*.157,.329,-.24,.063,.19,.082,paint);
  }
  kit.plate(0,.39,-.187,.313,.396,.146,ink);
  kit.plate(0,.381,-.274,.264,.317,.083,jacket);
  kit.box(0,.448,-.32,.22,.054,.02,ink);
  for(let i=0;i<4;i++)led.box((i-1.5)*.046,.448,-.332,.033,.022,.013,i===3?amber:ice);
  kit.box(0,.319,-.317,.243,.061,.022,hiVis);
  kit.box(0,.318,-.332,.228,.024,.012,white);
  kit.hose([[-.127,.228,-.22],[-.226,.295,-.22],[-.249,.535,-.113],[-.19,.55,.104]],.018,ink);
  kit.plate(-.186,.534,.136,.108,.132,.063,ink);
  for(let j=0;j<4;j++)kit.box(-.184,.51+j*.018,.173,.075,.005,.012,metal);
  kit.tube(.115,.643,-.221,.006,.011,.249,ink);
  kit.box(.115,.771,-.221,.014,.016,.014,amber);
  kit.build(parent);led.build(parent,true);
}

function limb(hips:T.Group,body:T.Group,s:number,paint:number){
  const hip=pivot(hips,.111*s),knee=pivot(hip,0,-legLength),ankle=pivot(knee,0,-legLength);
  const shoulder=pivot(body,.27*s,.511),elbow=pivot(shoulder,0,-.314);
  const thigh=new Parts(),calf=new Parts(),boot=new Parts(),arm=new Parts(),glove=new Parts();
  tailored(hip,webbing,[[-.421,.079,.086],[-.355,.093,.095],[-.318,.088,.09],[-.28,.103,.106],
    [-.218,.109,.113],[-.13,.119,.126],[0,.113,.115],[.06,.092,.087]],.048);
  thigh.plate(.103*s,-.206,.016,.078,.172,.162,jacket);
  thigh.box(.143*s,-.167,.016,.014,.038,.147,ink);
  thigh.box(.149*s,-.181,.026,.012,.043,.048,metal);
  thigh.tube(0,-.287,0,.109,.103,.038,ink);
  thigh.build(hip);
  tailored(knee,jacket,[[-.378,.082,.087],[-.289,.085,.085],[-.251,.09,.095],[-.21,.087,.082],
    [-.176,.092,.099],[-.092,.101,.106],[0,.091,.091],[.046,.081,.079]],.046);
  calf.plate(0,-.028,.092,.167,.18,.071,ink,.15);
  calf.plate(0,-.032,.125,.121,.125,.032,0x425266,.15);
  calf.tube(0,-.205,0,.096,.093,.031,white);
  calf.tube(0,-.239,0,.094,.094,.022,hiVis);
  calf.tube(0,-.338,0,.096,.09,.125,ink);
  calf.build(knee);
  boot.plate(0,-.021,.047,.187,.116,.304,ink);
  boot.plate(0,-.066,.041,.19,.045,.312,0x090f15);
  for(let j=0;j<5;j++)boot.box(0,.036,.015+j*.02,.103,.012,.009,metal,.21,0,.03);
  boot.box(0,-.021,-.108,.115,.026,.018,hiVis);
  boot.build(ankle);
  tailored(shoulder,jacket,[[-.344,.074,.072],[-.266,.08,.083],[-.207,.087,.09],[-.11,.105,.1],
    [-.038,.106,.11],[.034,.084,.095],[.072,.04,.049]],.04);
  arm.plate(.074*s,-.04,0,.093,.145,.186,paint,0,s*.14);
  arm.box(.121*s,-.046,.015,.012,.042,.098,white);
  arm.tube(0,-.147,0,.105,.097,.036,hiVis);
  arm.tube(0,-.147,0,.106,.1,.017,white);
  arm.build(shoulder);
  tailored(elbow,webbing,[[-.263,.069,.066],[-.214,.069,.073],[-.125,.088,.079],[-.073,.086,.095],[0,.076,.085]],.04);
  glove.plate(s*.061,-.127,-.003,.051,.141,.138,ink);
  glove.tube(0,-.239,0,.079,.078,.052,ink);
  glove.oval(0,-.309,.015,.07,.083,.075,ink);
  for(let i=0;i<4;i++)glove.oval(0,-.279-i*.023,.067,.052,.017,.024,jacket);
  glove.oval(-s*.052,-.287,.04,.024,.049,.035,ink);
  if(s===1){
    glove.plate(0,-.321,.098,.107,.193,.058,ink);
    glove.box(0,-.347,.132,.077,.084,.012,0x40d8f8);
    glove.tube(.032,-.444,.103,.009,.008,.096,ink);
  }else glove.box(-.091,-.123,.006,.014,.082,.074,0x2fccce);
  glove.build(elbow);
  return {s,hip,knee,ankle,shoulder,elbow};
}

export function operator(scene:T.Object3D,id:CharacterId){
  const paint=colors[id],root=pivot(scene),roll=pivot(root),hips=pivot(roll),body=pivot(hips);
  root.scale.setScalar(48);
  jacketRig(body,paint);
  const neck=head(body,paint,id==='kang_taesik'?0xff9014:id==='lim_junho'||id==='yoon_sungho'?0xffcd50:white);
  const limbs=sides.map(s=>limb(hips,body,s,paint)),motion=new WestMotion();
  let twist=0,pose=0;
  function update(x:number,z:number,t:number,dt:number,dash:number,shot:number|undefined,hit:boolean,reduced:boolean,shout:boolean){
    motion.advance(x,z,dt,dash>0,shot,hit);
    const {yaw,cycle,pace,aim}=motion;
    const progress=dash>0&&!reduced?T.MathUtils.clamp(1-dash/.22,0,1):0;
    const tuck=Math.sin(progress*Math.PI);
    const a=cycle*2*Math.PI;
    const recoil=reduced?0:motion.recoil,hurt=reduced?0:motion.hurt;
    const breath=reduced?0:Math.sin(t*2.5);
    twist=turnTo(twist,T.MathUtils.clamp(Math.atan2(Math.sin(aim-yaw),Math.cos(aim-yaw)),-1.1,1.1),17,dt);
    pose=T.MathUtils.damp(pose,motion.aimTime>0?1:0,18,dt);
    root.position.set(x,0,z);root.rotation.y=yaw;
    const height=.878-.055*pace-.038*Math.sin(2*a-.5)*pace-.077*hurt;
    roll.position.y=height+.21*tuck;roll.rotation.x=progress*2*Math.PI;
    hips.position.y=-.073*tuck;
    hips.rotation.y=-.105*Math.cos(a)*pace;
    body.rotation.set(.04+.21*pace+.68*tuck-.15*recoil-.2*hurt+.012*breath,
      twist+.21*Math.cos(a)*pace,reduced?0:-motion.bank-.027*pace*Math.cos(a)+hurt*.14,'YXZ');
    neck.rotation.set(-.15*pace-.36*tuck+.12*recoil+.018*breath,.32*twist-.12*Math.cos(a)*pace,-body.rotation.z*.65);
    for(const {s,hip,knee,ankle,shoulder,elbow} of limbs){
      const step=stride(cycle+(s>0?.5:0),pace,height,tuck);
      hip.rotation.set(step.hip,0,s*.055);knee.rotation.x=step.knee;ankle.rotation.x=step.ankle;
      const lift=s===1?pose:pose*.42;
      shoulder.rotation.set(.06+.62*s*pace*Math.cos(a-.92)*(1-lift)-.76*lift-.27*recoil-.98*tuck,
        s*.14,s*(shout?1.06:.15+.09*pace));
      elbow.rotation.x=-.31-.77*pace-.83*lift-.95*tuck;
    }
    return yaw+twist;
  }
  return {root,update};
}
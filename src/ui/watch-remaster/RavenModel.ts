import {swordRig,torsoSkin} from './RavenRig';
import {bladeEffects} from './RavenImpact';
import {sculpt} from './RavenFace';
import {eclipseRig} from './RavenEclipse';
import {stroke,expression,rehearsal,transformation,type RavenClip} from './RavenPerformance';
import {Drape,drapeMesh} from './RavenMotion';
import {nyx} from './Nyx';
import {finishSuit} from './RavenSuit';
import * as T from 'three';
import {silverHair} from './RavenHair';
import {Parts} from './parts';
import {bindUniform,joint} from './Uniform';
import {CrewMotion,legPose,pelvisHeight,thighLength,shinLength} from './CrewMotion';
import type {RavenAsset,Profile} from './RavenAccess';
import type {WestGate} from '../../engine/watch-remaster';

const dark=0x191827,ink=0x090d19,metal=0x737781,red=0xb30d32,trim=0xee2449;
const tau=2*Math.PI;
function surface(n:number,m:number,point:(u:number,v:number)=>number[]){
  const xyz:number[]=[],uv:number[]=[],indices:number[]=[];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const u=i/n,v=j/m,p=point(u,v),k=xyz.length/3;
    xyz.push(p[0]!,p[1]!,p[2]!);uv.push(p[3]??u,p[4]??v);
    if(i&&j)indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();return g;
}
function tailored(parent:T.Object3D,rows:Profile[],pigment:number,chest=false){
  if(chest)rows=[...rows.filter(([y])=>y<.57),
    [.56,.183,.099,.002],[.579,.147,.084,-.002],[.594,.095,.076,-.004],
    [.611,.071,.064,-.005],[.638,.055,.055,-.006],[.674,.052,.054,-.009],[.714,.059,.062,-.015]];
  const path=new T.CatmullRomCurve3(rows.map(([y,w,d])=>new T.Vector3(y,w,d)));
  const axis=new T.CatmullRomCurve3(rows.map(([y,,,z])=>new T.Vector3(y,0,z)));
  const geometry=surface(chest?100:64,rows.length*5,(u,v)=>{
    const t=tau*(u-.5),{x:y,y:w,z:d}=path.getPoint(v),x=w*Math.sin(t);
    const front=Math.max(0,Math.cos(t));
    const fit=chest?Math.exp(-(((y-.395)/.081)**2))*front**2:0;
    const panel=Math.abs(Math.abs(t)-(.48+.2*Math.cos(10*y)))<.045;
    const z=axis.getPoint(v).z+d*Math.cos(t)+fit*(.012-.037*Math.exp(-((x/.041)**2)));
    if(!chest)return [x,y,z+(panel?.001:0)];
    const collarbone=.006*Math.exp(-(((y-.56+.093*Math.abs(x))/.009)**2))*(1-Math.exp(-((x/.032)**2)));
    const hollow=.007*Math.exp(-((x/.027)**2)-(((y-.568)/.021)**2));
    const tendon=.0035*Math.exp(-(((Math.abs(x)-.033-.14*(y-.602))/.007)**2)-(((y-.628)/.049)**2));
    const scapula=.009*Math.exp(-(((Math.abs(x)-.084)/.052)**2)-(((y-.47)/.078)**2));
    return [x,y,z+front*(collarbone+tendon-hollow)-Math.max(0,-Math.cos(t))*scapula];
  });
  const mat=new T.MeshStandardMaterial({color:pigment,roughness:.52,metalness:.23});
  const shell=new T.Mesh(geometry,mat);shell.castShadow=true;parent.add(shell);
  return shell;
}

// Project the approved portrait onto a sculpted head, with recessed sockets,
// nose bridge, lips and a tapered jaw. Rear UVs sit underneath the hair cap.
function portrait(head:T.Object3D,texture:T.Texture){
  const animate=sculpt(head,texture);
  const cap=new T.Mesh(new T.SphereGeometry(.118,40,24),new T.MeshStandardMaterial({color:0x9c9aa9,roughness:.53}));
  cap.scale.set(.92,1.19,1.06);cap.position.set(0,.017,-.055);head.add(cap);
  const pin=new Parts();
  for(const s of [-1,1]){
    pin.oval(.09*s,-.018,.004,.014,.034,.017,0xc99087);
    pin.oval(.095*s,-.049,.019,.009,.009,.009,metal);
    pin.line([.095*s,-.05,.019],[.104*s,-.101,.02],.004,red);
  }
  const locks=silverHair(head,texture);
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2+.31;
    pin.line([-.114,.068,.075],[-.114+.034*Math.cos(a),.068+.028*Math.sin(a),.081],.004,red);
  }
  pin.plate(-.11,.046,.061,.009,.084,.013,red,0,.32);
  pin.oval(-.115,.064,.064,.009,.009,.011,trim);pin.build(head);
  return {animate,...locks};
}

export function ravenModel(root:T.Group,data:RavenAsset,texture:T.Texture,preview?:()=>number,duel=false){
  const opponent=new T.Group();root.add(opponent);
  const enemy=duel?nyx(opponent):undefined;
  const actor=new T.Group();root.add(actor);
  const fan=eclipseRig(actor),impact=bladeEffects(root);
  const hips=joint(actor,'pelvis',0,.93),lumbar=joint(hips,'lumbar',0,.161);
  const ribs=joint(lumbar,'ribs',0,.18),body=joint(ribs,'spine',0,-.341);
  const neck=joint(body,'neck',0,.59),head=joint(neck,'head',0,.187);
  const fit=torsoSkin(hips,lumbar,ribs,neck);
  head.scale.setScalar(.934);
  const hair=portrait(head,texture),coat=new T.Group();hips.add(coat);head.position.y=.194;
  const panels:Parameters<typeof bindUniform>[1]=[],armor=new Parts(),belt=new Parts();
  const bodice=finishSuit(fit(tailored(body,data.shape,0x20212d,true)),false,texture);
  tailored(hips,[[-.139,.089,.068,0],[-.11,.17,.11,-.009],[-.052,.192,.131,-.015],[0,.18,.129,0],[.063,.156,.113,0]],dark);
  armor.tube(0,.648,-.004,.057,.059,.021,ink);
  const collar=surface(54,12,(u,v)=>{
    const a=(.106+.773*u)*tau;
    return [(.104-.023*v)*Math.sin(a),.526+v*(.09-.052*Math.cos(a)),(.091-.006*v)*Math.cos(a)-.01];
  });
  const lapel=new T.Mesh(collar,new T.MeshStandardMaterial({color:ink,side:T.DoubleSide,roughness:.46}));
  body.add(lapel);
  const rim=collar.getAttribute('position');
  armor.hose(Array.from({length:28},(_,i)=>{
    const j=12*55+2*i;
    return [rim.getX(j),rim.getY(j),rim.getZ(j)];
  }),.004,red);
  armor.plate(0,.644,.066,.024,.024,.005,metal,0,.785);
  armor.plate(0,.644,.069,.019,.019,.004,ink,0,.785);
  armor.plate(0,.644,.072,.006,.006,.003,metal,0,.785);
  for(const s of [-1,1]){
    armor.hose([[s*.119,.048,.141],[s*.149,.068,.097],[s*.18,.071,.029],[s*.15,.064,-.089]],.005,red);
    for(const y of [.129,.203]){
      const x=y>.16?.119:.132;
      armor.plate(s*x,y,.064,.033,.031,.008,metal,0,0,s*.67);
      armor.plate(s*(x+.004),y,.068,.022,.019,.007,ink,0,0,s*.67);
    }
  }
  armor.hose([[0,.005,.12],[0,.209,.1],[0,.293,.12],[0,.337,.159]],.003,metal);
  for(const s of [-1,1]){
    armor.hose([[s*.014,.641,.064],[s*.039,.643,.048],[s*.062,.644,.006]],.002,metal);
    armor.hose([[s*.045,.199,.092],[s*.11,.208,.05],[s*.13,.214,-.018],[s*.088,.209,-.078]],.009,ink);
    armor.plate(s*.111,.208,.057,.025,.026,.012,metal,0,s*.19);
    armor.plate(s*.121,.149,.068,.038,.067,.035,metal,0,s*.45);
    armor.hose([[0,.156,.098],[s*.085,.158,.082],[s*.137,.152,.026],[s*.147,.144,-.046]],.009,ink);
  }
  armor.plate(0,.162,.11,.046,.039,.012,red);
  const cape=surface(40,26,(u,v)=>{
    const a=(.19+.62*u)*tau,flare=(1-v)**1.6;
    const ripple=.024*Math.sin(24*u+.8*v)*flare;
    return [( .18+.19*flare+ripple)*Math.sin(a),.072-(1-v)*(.46+.41*Math.sin(Math.PI*u)+.09*Math.sin(14*u)),
      (.14+.31*flare+ripple)*Math.cos(a)-.18*flare];
  });
  const cloth=new T.Mesh(cape,new T.MeshStandardMaterial({color:0x640b23,side:T.DoubleSide,roughness:.56}));
  coat.add(cloth);
  const jacket=new T.Mesh(cape,new T.MeshStandardMaterial({color:ink,side:T.FrontSide,roughness:.5}));
  jacket.material.userData.finished=true;
  jacket.material.onBeforeCompile=shader=>{
    shader.uniforms.cloak={value:texture};
    shader.vertexShader='varying vec2 hem;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhem=uv;');
    shader.fragmentShader='uniform sampler2D cloak;varying vec2 hem;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float wing=abs(hem.x-.5)*2.;
      float line=min(hem.y,min(wing,1.-wing));
      float braid=abs(wing-.58+.42*hem.y);
      vec2 leather=vec2(327.+144.*hem.y+wing*58.,1072.-155.*hem.y);
      vec3 grain=texture2D(cloak,vec2(leather.x/1024.,1.-leather.y/1536.)).rgb;
      diffuseColor.rgb+=grain*.62;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.005,.018),1.-smoothstep(.005,.014,min(line,braid)));
      diffuseColor.rgb+=vec3(.094,.086,.12)*(1.-smoothstep(.001,.006,abs(line-.026)));
    `);
  };
  jacket.scale.set(1.03,.943,1.035);coat.add(jacket);
  const outer=drapeMesh(jacket,.8);
  cloth.updateMorphTargets();const inner=cloth.morphTargetInfluences!;
  const silk=new Drape(49),locks=new Drape(79);
  belt.tube(0,.076,0,.161,.182,.059,ink);
  belt.plate(0,.076,.169,.079,.043,.019,metal);belt.plate(0,.076,.183,.05,.029,.012,ink);
  const limbs=[-1,1].map(s=>{
    const side=s<0?'R':'L',thigh=joint(hips,'thigh'+side,s*.094),shin=joint(thigh,'shin'+side,0,-thighLength);
    const ankle=joint(shin,'ankle'+side,0,-shinLength),clavicle=joint(body,'clavicle'+side,s*.142,.527);
    const arm=joint(clavicle,'arm'+side,.061*s),elbow=joint(arm,'elbow'+side,0,-.294),hand=joint(elbow,'wrist'+side,0,-.247);
    const boots=new Parts(),guard=new Parts(),glove=new Parts(),leg=new Parts(),pauldron=new Parts();
    panels.push(
      {joint:thigh,parent:hips,next:shin,smooth:true,dye:dark,rows:[[-.45,.054,.056,.005],[-.36,.063,.067,.008],[-.27,.076,.084,0],[-.16,.092,.105,-.003],[-.085,.096,.103,-.008],[.018,.081,.083,0]]},
      {joint:shin,parent:thigh,next:ankle,dye:ink,rows:[[-.44,.042,.043,0],[-.35,.045,.054,0],[-.17,.064,.074,-.012],[-.065,.058,.066,0],[.018,.053,.054,0]]},
      {joint:arm,parent:clavicle,next:elbow,smooth:s>0,dye:dark,rows:[[-.31,.041,.044,0],[-.235,.043,.045,.002],[-.177,.05,.054,.005],[-.118,.049,.053,.001],[-.079,.052,.059,-.003],[-.042,.061,.065,-.004],[-.011,.066,.069,-.003],[.013,.064,.068,0],[.034,.054,.057,0],[.05,.036,.038,0],[.059,.001,.001,0]]},
      {joint:elbow,parent:arm,next:hand,dye:ink,rows:[[-.264,.03,.034,0],[-.2,.034,.036,0],[-.061,.049,.048,0],[.014,.041,.046,0]]}
    );
    for(const y of [-.247,-.206]){
      leg.hose([[-.081,y,0],[-.058,y,.062],[0,y,.091],[.053,y,.074],[.084,y,.006]],.006,ink);
      leg.plate(s*.044,y,.08,.031,.022,.006,metal,0,0,s*.51);
      leg.plate(s*.044,y,.084,.02,.013,.005,ink,0,0,s*.51);
    }
    leg.tube(0,-.365,0,.068,.068,.024,ink,0,s*.13);
    leg.plate(s*.091,-.217,.017,.026,.092,.073,dark);
    for(const y of [-.211,-.248])leg.plate(.037*s,y,.089,.031,.02,.012,metal,0,s*.12);
    leg.tube(0,-.331,0,.077,.074,.029,dark);
    leg.hose([[s*.089,-.045,.037],[s*.089,-.135,.044]],.004,red);
    boots.oval(0,-.046,.033,.056,.066,.092,ink);
    boots.oval(0,-.091,.068,.057,.023,.109,dark);
    boots.plate(0,-.079,-.041,.085,.075,.067,ink);
    guard.oval(0,-.013,.048,.058,.066,.032,dark);
    guard.plate(0,-.01,.078,.048,.053,.009,metal,.09,.785);
    guard.plate(0,-.01,.084,.041,.046,.009,ink,.09,.785);
    guard.plate(0,-.01,.091,.013,.018,.004,red,.09,.785);
    for(const sign of [-1,1]){
      guard.hose([[sign*.06,-.028,.043],[sign*.041,-.089,.064],[sign*.036,-.166,.068],[sign*.023,-.323,.046]],.003,metal);
      guard.hose([[sign*.054,-.042,.044],[sign*.035,-.095,.064],[sign*.03,-.161,.068],[sign*.019,-.322,.046]],.002,red);
      leg.hose([[sign*.077,-.321,.011],[sign*.052,-.326,.057],[sign*.023,-.35,.074],[0,-.352,.076]],.003,metal);
    }
    const bracer=new Parts();
    bracer.tube(0,-.063,0,.052,.05,.021,ink);
    bracer.tube(0,-.048,0,.051,.052,.005,metal);
    bracer.hose([[s*.041,-.047,.027],[s*.036,-.124,.028],[s*.026,-.214,.024],[0,-.24,.034]],.003,red);
    bracer.hose([[s*.048,-.047,-.014],[s*.046,-.129,.002],[s*.034,-.192,.009]],.003,metal);
    bracer.build(elbow);
    guard.plate(0,-.136,.06,.043,.16,.022,dark,.12);guard.tube(0,-.356,0,.052,.051,.023,red);
    glove.oval(0,-.042,.001,.035,.055,.038,ink);
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.017,len=.129-.008*Math.abs(1-j);
      glove.hose([[x,-.051,.018],[x,-.083,.025],[x,-.104,s<0?.006:.02],[x,s<0?-.089:-len,s<0?-.012:.009]],.009,ink);
      glove.oval(x,-.078,.03,.007,.009,.005,metal);
    }
    glove.hose([[-s*.019,-.024,.017],[-s*.038,-.056,.026],[-s*.019,-.079,.038]],.012,dark);
    glove.tube(0,-.004,0,.037,.038,.018,metal);
    boots.oval(0,-.058,.096,.057,.045,.062,ink);
    for(let j=0;j<3;j++)boots.plate(0,-.012-j*.014,.063+j*.014,.081,.009,.016,metal,.48);
    if(s<0)pauldron.oval(0,.006,0,.066,.058,.075,ink);
    if(s<0)for(let j=0;j<3;j++){
      const R=.106-.007*j;
      const shell=surface(42,14,(u,v)=>{
        const a=tau*u,b=.002+(1-v)*(1.488+.21*Math.cos(3*a));
        return [s*(.018+j*.008)+R*Math.sin(a)*Math.sin(b),.002-.039*j+.077*Math.cos(b),R*Math.cos(a)*Math.sin(b)];
      });
      const uv=shell.getAttribute('uv');
      for(let i=0;i<uv.count;i++){
        const a=uv.getX(i)*tau,v=uv.getY(i);
        uv.setXY(i,(243+38*Math.sin(a)*(1-v*.77))/1024,1-(447-48*v+9*Math.cos(3*a))/1536);
      }
      const plate=new T.Mesh(shell,new T.MeshStandardMaterial({map:texture,color:j===1?0x9a929f:0xeeeefe,side:T.DoubleSide,metalness:.39,roughness:.45}));
      arm.add(plate);
      if(!j){
        for(const r of [.018,.013])pauldron.hose([[-.052-r,.034+r*.3,.099],[-.052,.034-r,.103],[-.052+r,.034+r*.3,.105],[-.052-r,.034+r*.3,.099]],.0027,r>.015?ink:red);
      }
      const edge=Array.from({length:11},(_,i)=>{
        const a=-i*.282,b=1.49+.21*Math.cos(3*a);
        return [s*(.018+j*.008)+R*Math.sin(a)*Math.sin(b),.002-.039*j+.077*Math.cos(b),R*Math.cos(a)*Math.sin(b)];
      });
      pauldron.hose(edge,.003,j===0?red:metal);
      for(const n of [1,4,8]){
        const pt=edge[n]!;
        pauldron.oval(pt[0]!-.002,pt[1]!+.008,pt[2]!, .005,.005,.005,metal);
      }
    }
    pauldron.tube(0,-.285,0,.049,.049,.023,red);
    armor.hose([[s*.135,s>0?.49:.534,.079],[s*.131,.467,.141],[s*.132,.386,.163],[s*.119,.313,.095],[s*.095,.221,.073],[s*.12,.117,.082]],.005,red);
    armor.hose([[s*.078,.409,.206],[s*.07,.333,.15],[s*.048,.233,.099],[s*.06,.097,.107]],.003,red);
    armor.hose([[s*.156,.502,-.055],[s*.063,.421,-.103],[0,.354,-.118],[s*.112,.157,-.061]],.005,red);
    leg.build(thigh);boots.build(ankle);guard.build(shin);glove.build(hand);pauldron.build(arm);
    return {s,thigh,shin,ankle,clavicle,arm,elbow,hand};
  });
  armor.hose([[-.176,.524,.041],[-.156,.512,.085],[-.129,.496,.114],[-.102,.474,.153]],.017,ink);
  for(let i=0;i<2;i++){
    const x=-.147+i*.029,y=.511-.022*i,z=.102+i*.034;
    armor.plate(x,y,z,.032,.029,.009,metal,.53,.51,-.51);
    armor.plate(x-.003,y+.002,z+.005,.021,.018,.009,ink,.53,.51,-.51);
  }
  fit(armor.build(body));belt.build(hips);
  const solve=swordRig(actor,limbs);
  const dress=bindUniform(actor,panels,true);
  const uniform=finishSuit(actor.getObjectByName('uniform') as T.SkinnedMesh<T.BufferGeometry,T.MeshStandardMaterial>,true,texture);
  const blade=new T.Group(),hilt=new Parts(),glow=new Parts();
  limbs[0]!.hand.add(blade);blade.position.set(0,-.052,.02);
  hilt.tube(0,0,0,.016,.017,.41,ink);
  for(let j=-5;j<=4;j++)for(const side of [-1,1])hilt.tube(0,.029*j,0,.017,.017,.005,side<0?red:metal,0,side*.48);
  hilt.tube(0,-.19,0,.023,.016,.044,metal);
  for(const side of [-1,1]){
    hilt.hose([[0,.157,0],[.062*side,.168,0],[.121*side,.201,0]],.014,metal);
    hilt.plate(.037*side,.186,.004,.024,.106,.043,dark,0,.43*side);
    glow.line([.01*side,.167,.026],[.061*side,.2,.022],.006,trim);
  }
  hilt.plate(0,.189,0,.07,.078,.042,dark);
  glow.plate(0,.19,.024,.026,.026,.007,trim,0,.785);
  // Diamond bevel, central ridge and a drawn point instead of a box end.
  const steel=surface(12,36,(u,v)=>{
    const width=(1-.29*v)*(1-T.MathUtils.smoothstep(v,.903,1));
    const a=tau*u;
    return [Math.sign(Math.sin(a))*.035*(1-Math.abs(Math.cos(a)))*width,.204+v*1.099,.015*Math.cos(a)*width];
  });
  const edge=new T.Mesh(steel,new T.MeshStandardMaterial({color:0xe4eaff,metalness:.41,roughness:.21,side:T.DoubleSide}));
  blade.add(edge);
  for(const side of [-1,1])glow.hose([[side*.03,.207,0],[side*.026,.73,0],[side*.022,1.2,0],[0,1.303,0]],.003,trim);
  hilt.build(blade);const hot=glow.build(blade,true);
  // Sample the same sweep for the steel and its afterimage, including slow frames.
  // All positions are local to the fighter so the effect also follows a lunge.
  const stages=Array.from({length:3},(_,i)=>{
    const mantle=new Parts(),guard=new Parts(),filament=new Parts();
    const tone=[0xbc153e,0xc0eafa,0xe8be70][i]!;
    for(const s of [-1,1]){
      mantle.hose([[s*.048,.564,-.086],[s*.14,.53,-.092],[s*(.21+.024*i),.555+.027*i,-.148],
        [s*(.24+.048*i),.611+.055*i,-.217]],.008,tone);
      mantle.line([s*.14,.5,-.116],[s*(.24+.048*i),.611+.055*i,-.217],.024,tone);
      mantle.plate(s*(.149+.044*i),.43+.032*i,-.163,.056,.28,.02,tone,.49,s*.31);
      guard.line([s*.02,.18,.019],[s*(.139+.033*i),.223+.04*i,0],.025,tone);
      guard.plate(s*.039,.31+i*.08,0,.019,.21,.028,tone,0,s*.12);
      filament.box(s*.014,.71,.016+i*.001,.005,.9,.006,tone);
      if(i===2)mantle.hose([[s*.12,.11,-.081],[s*.19,.016,-.107],[s*.235,-.098,-.13]],.016,tone);
    }
    return [mantle.build(body),guard.build(blade),filament.build(blade,true)];
  });
  const halo=new Parts();
  halo.rim(0,.42,-.29,.457,.007,0x98dfff);
  for(let j=0;j<8;j++){
    const a=j*tau/8;
    halo.plate(.46*Math.cos(a),.42+.46*Math.sin(a),-.29,.063,.018,.018,0xffd492,0,a);
  }
  const crown=halo.build(body,true);
  const steps=24,rails=[.59,1.16,1.265,1.303];
  const ribbon=new T.BufferGeometry(),indices:number[]=[],colors:number[]=[];
  const positions=new T.BufferAttribute(new Float32Array((steps+1)*rails.length*3),3).setUsage(T.DynamicDrawUsage);
  for(let i=0;i<=steps;i++){
    const f=(i/steps)**1.4;
    colors.push(1,0,.01,0, 1,.01,.039,.42*f, 1,.29,.38,f, 1,.84,.87,.98*f);
    for(let j=1;j<rails.length&&i>0;j++){
      const k=i*rails.length+j,n=k-rails.length;
      indices.push(n-1,n,k,n-1,k,k-1);
    }
  }
  ribbon.setIndex(indices);ribbon.setAttribute('position',positions);
  ribbon.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  const arc=new T.Mesh(ribbon,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  arc.frustumCulled=false;arc.material.forceSinglePass=true;actor.add(arc);
  const axis=new T.Vector3(0,1,0),dir=new T.Vector3(),grip=new T.Vector3();
  const rotation=new T.Quaternion(),orientation=new T.Quaternion(),local=new T.Matrix4();
  function sweep(u:number,combo:number,reduced:boolean){
    const hand=limbs[0]!.hand;
    hand.updateWorldMatrix(true,false);
    local.copy(actor.matrixWorld).invert().multiply(hand.matrixWorld);
    grip.copy(blade.position).applyMatrix4(local);
    orientation.setFromRotationMatrix(local).invert();
    const finish=combo===5||combo===9;
    for(let i=0;i<=steps;i++){
      const v=Math.max(0,u-(1-i/steps)*(combo===10?.19:.39)),path=stroke(combo,v);
      dir.set(path.x,path.y,path.z);
      for(let j=0;j<rails.length;j++){
        const r=rails[j]!*blade.scale.y;
        positions.setXYZ(i*rails.length+j,grip.x+dir.x*r,grip.y+dir.y*r,grip.z+dir.z*r);
      }
    }
    const {weight}=stroke(combo,u);
    blade.quaternion.slerp(orientation.multiply(rotation.setFromUnitVectors(axis,dir)),weight);
    arc.material.opacity=weight*(reduced?.26:finish?1:.83);
    positions.needsUpdate=true;
  }
  const petals=Array.from({length:7},(_,i)=>{
    const petal=new T.Mesh(new T.TorusGeometry(1,.012,5,72,4.9),
      new T.MeshBasicMaterial({color:i%2?0xff2546:0xffc4cd,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    actor.add(petal);return petal;
  });
  const motion=new CrewMotion();
  const facing=new T.Quaternion(),vertical=new T.Vector3(0,1,0);
  return (g:WestGate,t:number,dt:number,brief:boolean,inspect:number|undefined,reduced:boolean,clip?:RavenClip)=>{
    const p=g.player,b=g.blade!,age=g.time-b.cut,ult=g.time-b.storm;
    const movie=clip?.kind==='eclipse'?clip.age:undefined;
    const trans=movie===undefined?undefined:transformation(movie);
    const demo=clip?.kind==='sword'?rehearsal(clip.age):undefined;
    const charging=!brief&&b.winding&&g.time>=b.next;
    const move=charging?9:demo?.move??(brief||!Number.isFinite(age)?0:b.rushAt===b.cut?10:b.heavyAt===b.cut?9:b.storm===b.cut?8:b.crescent===b.cut?7:b.flash===b.cut?6:b.strokeIndex);
    // Instant skills register on the input frame. Start on the contact
    // pose, then play the follow-through without skipping the spin.
    const start=move===9?.145:move>=6&&move<=8?.36:0;
    const elapsed=move?Math.min(1,age/Math.max(.21,b.next-b.cut)):1;
    const u=charging?.145:demo?.u??(start+(1-start)*elapsed);
    const pose=stroke(move,u),slash=pose.weight;
    const fast=!brief&&(g.dash>g.dodgePeriod-.16||g.time-b.flash<.22||g.time-b.rushAt<.15);
    opponent.visible=!brief;if(!brief)enemy?.(g,reduced);
    const tier=brief&&preview?preview():b.form,awake=trans?.power??Number(!brief&&b.awake(g.time)>0);
    const hurt=brief?0:Math.max(0,1-(g.time-(g.effects.find(e=>e.kind==='hit')?.time??-Infinity))/.34);
    const reveal=trans?.release??0,guard=trans?.guard??0;
    const energy=trans?trans.open:awake;
    impact(g,brief,reduced);
    hair.animate(expression(t,pose.drive,hurt,energy,movie),brief);
    bodice(tier,awake);uniform(tier,awake);fan(movie,reduced);crown.visible=awake>.01;
    crown.scale.setScalar(awake);
    hot.material.color.setRGB(1,1+awake*38,1+awake*18);
    const power=b.power(g.time);
    edge.material.emissive.setRGB(.06*awake+power*2,.63*awake+power,.94*awake+.17*power);
    stages.forEach((stage,i)=>stage.forEach(mesh=>mesh.visible=tier>i));
    blade.scale.y=1+tier*.054+.12*awake;
    arc.material.color.setHex(move===10?0x93faff:move===9?0xffc045:awake||move===7?0x8cfffc:[0xffc0d1,0xff6998,0x9fdcff,0xffd986][tier]!);
    actor.scale.setScalar(brief?1.14:1.25);dress(brief);
    motion.advance(p.x,p.z,actor.scale.x,dt,p.moving,fast,brief);
    const {phase,blend,dash}=motion;
    const target=b.focus;
    const watch=target&&!p.moving?Math.atan2(target.x-p.x,target.z-p.z):p.yaw;
    const aim=brief?inspect??-.27:charging?b.intent:move&&u<1?b.facing:watch;
    actor.position.set(clip?0:p.x,0,clip?5:p.z);
    const spin=!reduced&&(move===7||move===8)&&u<1;
    facing.setFromAxisAngle(vertical,aim+(spin?tau*(demo?u:elapsed):0));
    if(brief||spin||slash||charging||reduced)actor.quaternion.copy(facing);
    else actor.quaternion.slerp(facing,1-Math.exp(-dt*18));
    const idle=(1-blend)*(1-slash)*(1-guard),stance=brief?0:idle;
    const rest=brief&&!clip?idle:0;
    const load=pose.drive*(move===3||move===5||move===9?1:.64);
    const coil=pose.twist*slash;
    hips.position.x=.024*rest-.033*stance+.042*coil;
    hips.position.z=.075*load-.019*stance;
    hips.position.y=pelvisHeight(phase,blend,dash)-pose.sink-.045*guard-.046*stance;
    hips.rotation.set(0,pose.twist*.29+.26*stance+.155*rest,.034*coil-.037*rest);
    const breath=reduced?0:Math.sin(t*1.96);
    const lean=.14*blend+.33*dash+.235*pose.drive-.16*hurt+.085*stance;
    const yaw=.13*blend*Math.sin(tau*phase)+pose.twist*.71+.32*stance-.31*rest;
    lumbar.rotation.set(.4*lean,.43*yaw,.035*rest-.029*coil);
    ribs.rotation.set(.6*lean+.012*breath,.57*yaw,-.023+.015*breath+.066*rest-.072*coil);
    const look=(brief?.13+.035*breath:0)-pose.twist*.68-.54*stance;
    neck.rotation.set(-.041*pose.drive,.27*look,.012*breath);
    head.rotation.set(.19*(1-(trans?.open??1))+.016*breath-.104*pose.drive-.17*hurt+.05*rest-.06*stance,
      .73*look,.017*breath-.067*rest+.13*hurt);
    const wind=.21*rest+.13*Math.sin(t*2.3)+.052*Math.sin(t*5.3)+.59*(trans?.flare??0);
    locks.step(p.x,p.z,actor.rotation.y,dt,wind,reduced);
    silk.step(p.x,p.z,actor.rotation.y,dt,wind*.6,reduced);
    hair.detail(brief||!!target&&Math.hypot(p.x-target.x,p.z-target.z)<4);hair.drape(locks);outer(silk);
    for(let i=0;i<4;i++)inner[i]=jacket.morphTargetInfluences![i]!;
    coat.rotation.set(.07*blend+.12*dash,.11*slash+.035*breath,0);
    for(const {s,thigh,shin,ankle,clavicle,arm,elbow,hand} of limbs){
      const leg=legPose(phase,blend,hips.position.y,s,.149*stance+.055*rest);
      thigh.rotation.set(leg.hip+s*.21*pose.drive,0,s*(.049+.116*stance+.21*pose.drive+.129*reveal));
      shin.rotation.x=leg.knee;ankle.rotation.x=leg.ankle-s*.21*pose.drive;
      const right=s<0;
      const raise=slash*Math.max(0,pose.y);
      clavicle.rotation.set(0,-s*(.19*load+.09*blend*leg.swing),s*(.24*raise+.018*breath));
      arm.rotation.set(.19+.55*leg.swing+(right?-.36:.03)*stance+(right?.045:-.23)*rest-(right?pose.reach+1.03*guard:-.46*slash+.93*guard),
        right?-.51*pose.twist-.37*stance:.31*slash+.28*stance,s*(.13+.33*dash+.25*stance+(right?pose.spread:.77*slash)+(right?.67:.35)*reveal));
      elbow.rotation.x=-.31-.6*blend-(right?.48:.83)*stance-(right?pose.bend:.55*slash)-1.02*guard;hand.rotation.x=-.1;
    }
    solve(move,u,pose,(1-blend)*(1-dash)*(brief&&!demo?0:1),brief?0:1);
    blade.rotation.set((brief?.61:.5)+.51*blend,brief?1.09:.46*stance,brief?2.39:2.16-.56*stance,'ZXY');
    arc.visible=slash>0&&!charging;
    if(stance>.001){
      const gripHand=limbs[0]!.hand;
      gripHand.updateWorldMatrix(true,false);
      local.copy(actor.matrixWorld).invert().multiply(gripHand.matrixWorld);
      orientation.setFromRotationMatrix(local).invert();
      dir.set(-.79,-.31+.059*breath,.54).normalize();
      blade.quaternion.slerp(orientation.multiply(rotation.setFromUnitVectors(axis,dir)),stance);
    }
    if(slash>0)sweep(u,move,reduced);
    if(trans){
      const hand=limbs[0]!.hand;
      hand.updateWorldMatrix(true,false);
      local.copy(actor.matrixWorld).invert().multiply(hand.matrixWorld);
      orientation.setFromRotationMatrix(local).invert();
      dir.set(-.82+.91*guard-.13*reveal,-.35+1.36*guard+.16*reveal,.29+.19*reveal).normalize();
      blade.quaternion.copy(orientation).multiply(rotation.setFromUnitVectors(axis,dir));
    }
    petals.forEach((o,i)=>{
      o.visible=!brief&&ult<1&&!reduced;
      if(!o.visible)return;
      o.position.y=1;o.scale.setScalar(1.1+ult*(i+2));
      o.rotation.set(1.15+.15*i,Math.sin(i+ult)*.62,i+ult*4);o.material.opacity=1-ult;
    });
  };
}

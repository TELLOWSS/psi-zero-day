import {finishSuit} from './RavenSuit';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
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
  const path=new T.CatmullRomCurve3(rows.map(([y,w,d])=>new T.Vector3(y,w,d)));
  const axis=new T.CatmullRomCurve3(rows.map(([y,,,z])=>new T.Vector3(y,0,z)));
  const geometry=surface(64,rows.length*4,(u,v)=>{
    const t=tau*(u-.5),{x:y,y:w,z:d}=path.getPoint(v),x=w*Math.sin(t);
    const front=Math.max(0,Math.cos(t));
    const fit=chest?Math.exp(-(((y-.395)/.081)**2))*front**2:0;
    const panel=Math.abs(Math.abs(t)-(.48+.2*Math.cos(10*y)))<.045;
    const z=axis.getPoint(v).z+d*Math.cos(t)+fit*(.012-.037*Math.exp(-((x/.041)**2)));
    return [x,y,z+(panel?.001:0)];
  });
  const mat=new T.MeshStandardMaterial({color:pigment,roughness:.52,metalness:.23});
  const shell=new T.Mesh(geometry,mat);shell.castShadow=true;parent.add(shell);
  return shell;
}

// Project the approved portrait onto a sculpted head, with recessed sockets,
// nose bridge, lips and a tapered jaw. Rear UVs sit underneath the hair cap.
function portrait(head:T.Object3D,texture:T.Texture){
  const geometry=surface(72,52,(u,v)=>{
    const t=(u-.5)*tau,h=v*2-1,f=Math.sqrt(Math.max(0,1-h*h)),c=Math.cos(t);
    const x=Math.sin(t)*.094*f*(.8+.2*T.MathUtils.smoothstep(h,-1,.06));
    const nose=.018*Math.exp(-((x/.015)**2)-(((h+.29)/.23)**2));
    const eyes=.006*Math.exp(-(((Math.abs(x)-.039)/.026)**2)-(((h-.03)/.12)**2));
    const z=.104*f*c+Math.max(c,0)**2*(nose-eyes+.007*Math.cos(h*4));
    return [x,.139*h,z,(470+x*1150+h*7)/1024,1-(208-137*h)/1536];
  });
  const face=new T.Mesh(geometry,new T.MeshStandardMaterial({map:texture,roughness:.69,emissive:0xffffff,emissiveMap:texture,emissiveIntensity:.31}));
  head.add(face);
  const cap=new T.Mesh(new T.SphereGeometry(.118,40,24),new T.MeshStandardMaterial({color:0x9c9aa9,roughness:.53}));
  cap.scale.set(1,1.27,1.13);cap.position.set(0,.022,-.044);head.add(cap);
  const pin=new Parts();
  const locks:T.BufferGeometry[]=[],fall=new T.Group();head.add(fall);
  const strand=(points:number[][],r:number,tone:number)=>{
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3().fromArray(p)));
    const tube=new T.TubeGeometry(path,20,r,7,false),pos=tube.attributes.position!;
    const colors:number[]=[];
    for(let i=0;i<pos.count;i++){
      const v=Math.floor(i/8)/20,core=path.getPointAt(v),a=new T.Vector3().fromBufferAttribute(pos,i);
      a.sub(core).multiplyScalar((.14+.86*(1-v**3))*(.38+.62*Math.min(1,v*8))).add(core);
      pos.setXYZ(i,a.x,a.y,a.z);
      const val=tone*(i%8===3?.62:1);
      colors.push(val*.88,val*.93,val);
    }
    tube.setAttribute('color',new T.Float32BufferAttribute(colors,3));locks.push(tube);
  };
  for(const s of [-1,1]){
    for(let i=0;i<18;i++){
      const a=i/17,k=Math.sin(i*31),x=s*(.113-.076*a),z=.045-.16*a;
      strand([[.008,.152,.049-a*.15],[x*.84,.125+.009*k,z+.034],[x,.017,z],
        [x+.021*s,-.13,z-.08],[x+.027*s,-.32,z-.154],[x+.06*s,-.54+.06*k,z-.193],
        [x+.1*s+.036*k,-.79+.18*k,z-.273]],.023+.006*k,.61+.24*Math.sin(i*7));
    }
    for(let i=0;i<7;i++){
      const k=i/6;
      strand([[.016,.156,.044],[s*(.029+k*.064),.122,.09-k*.044],
        [s*(.065+k*.055),.025,.087-.047*k],[s*.104,-.076,.055-.04*k],
        [s*(.075+k*.08),-.247,.11-k*.145]],.014,.72+.21*k);
    }
  }
  for(let i=0;i<16;i++){
    const s=i/15-.5,k=Math.sin(i*5);
    strand([[s*.08,.147,-.055],[s*.18,.063,-.115],[s*.226,-.18,-.18],
      [s*.247,-.3,-.207],[s*.29+.024*k,-.53,-.23],[s*.28+.026*k,-.71+.2*k,-.24]],.021,.63+.16*k);
  }
  // Fan the fringe around the part instead of stacking all strands at the crown.
  for(let i=0;i<14;i++){
    const k=i/13;
    strand([[.032-.019*k,.142,.064],[.022-.053*k,.128,.088],
      [-.019-.042*k,.108,.105],[-.067-.029*k,.072,.093-.027*k],
      [-.087-.018*k,.028-.059*k,.046]],.008,.47+.2*Math.cos(7*i));
  }
  const hair=new T.Mesh(mergeGeometries(locks),new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.43}));
  locks.forEach(g=>g.dispose());fall.add(hair);
  pin.plate(-.104,.046,.063,.017,.084,.022,red,0,.32);
  pin.oval(-.111,.064,.067,.015,.014,.017,trim);pin.build(head);
  return fall;
}

export function ravenModel(root:T.Group,data:RavenAsset,texture:T.Texture){
  const actor=new T.Group();root.add(actor);
  const hips=joint(actor,'pelvis',0,.93),body=joint(hips,'spine'),neck=joint(body,'neck',0,.59),head=joint(neck,'head',0,.187);
  const hair=portrait(head,texture),coat=new T.Group();hips.add(coat);
  const panels:Parameters<typeof bindUniform>[1]=[],armor=new Parts(),belt=new Parts();
  finishSuit(tailored(body,data.shape,0x20212d,true));
  tailored(hips,[[-.139,.089,.068,0],[-.11,.17,.11,-.009],[-.052,.192,.131,-.015],[0,.18,.129,0],[.063,.156,.113,0]],dark);
  const skin=new T.MeshStandardMaterial({color:0xd79f90,roughness:.79});
  const throat=new T.Mesh(new T.CylinderGeometry(.052,.072,.13,28),skin);
  throat.position.set(0,.631,0);body.add(throat);
  armor.tube(0,.648,0,.061,.064,.026,ink);
  armor.plate(0,.644,.064,.019,.019,.006,metal,0,.785);
  armor.hose([[0,.005,.12],[0,.209,.1],[0,.293,.12],[0,.337,.159]],.003,metal);
  for(const s of [-1,1]){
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
  jacket.scale.set(1.03,.943,1.035);coat.add(jacket);
  belt.tube(0,.076,0,.161,.182,.059,ink);
  belt.plate(0,.076,.169,.079,.043,.019,metal);belt.plate(0,.076,.183,.05,.029,.012,ink);
  const limbs=[-1,1].map(s=>{
    const side=s<0?'R':'L',thigh=joint(hips,'thigh'+side,s*.099),shin=joint(thigh,'shin'+side,0,-thighLength);
    const ankle=joint(shin,'ankle'+side,0,-shinLength),clavicle=joint(body,'clavicle'+side,s*.15,.524);
    const arm=joint(clavicle,'arm'+side,.061*s),elbow=joint(arm,'elbow'+side,0,-.294),hand=joint(elbow,'wrist'+side,0,-.247);
    const boots=new Parts(),guard=new Parts(),glove=new Parts(),leg=new Parts(),pauldron=new Parts();
    panels.push(
      {joint:thigh,parent:hips,next:shin,dye:dark,rows:[[-.45,.054,.056,.005],[-.36,.063,.067,.008],[-.27,.076,.084,0],[-.16,.092,.105,-.003],[-.085,.096,.103,-.008],[.018,.081,.083,0]]},
      {joint:shin,parent:thigh,next:ankle,dye:ink,rows:[[-.44,.042,.043,0],[-.35,.045,.054,0],[-.17,.064,.074,-.012],[-.065,.058,.066,0],[.018,.053,.054,0]]},
      {joint:arm,parent:clavicle,next:elbow,dye:dark,rows:[[-.31,.041,.044,0],[-.18,.049,.053,0],[-.076,.058,.062,0],[.02,.056,.058,0],[.053,.029,.03,0]]},
      {joint:elbow,parent:arm,next:hand,dye:ink,rows:[[-.264,.03,.034,0],[-.2,.034,.036,0],[-.061,.049,.048,0],[.014,.041,.046,0]]}
    );
    leg.tube(0,-.365,0,.068,.068,.024,ink,0,s*.13);
    leg.plate(s*.091,-.217,.017,.026,.092,.073,dark);
    for(const y of [-.211,-.248])leg.plate(.037*s,y,.089,.031,.02,.012,metal,0,s*.12);
    leg.tube(0,-.331,0,.077,.074,.029,dark);
    leg.hose([[s*.089,-.045,.037],[s*.089,-.135,.044]],.004,red);
    boots.plate(0,-.057,.043,.11,.104,.2,ink);boots.plate(0,-.096,.061,.115,.035,.179,dark);
    boots.plate(0,-.079,-.041,.085,.075,.067,ink);
    guard.plate(0,-.014,.044,.109,.122,.046,dark,.19);guard.plate(0,-.01,.066,.075,.067,.016,metal,.19);
    guard.plate(0,-.136,.06,.043,.16,.022,dark,.12);guard.tube(0,-.356,0,.052,.051,.023,red);
    glove.plate(0,-.047,0,.075,.1,.077,ink);
    for(let j=0;j<4;j++)glove.oval((j-1.5)*.017,-.081,.017,.012,.031,.025,ink);
    if(s<0)pauldron.oval(0,.006,0,.066,.058,.075,ink);
    else{
      const shoulder=new T.Mesh(new T.SphereGeometry(1,28,20),skin);
      shoulder.scale.set(.068,.057,.07);shoulder.position.set(-.012,.002,0);arm.add(shoulder);
    }
    if(s<0)for(let j=0;j<3;j++)pauldron.plate(s*(.017+.012*j),.027-j*.045,0,.142-.018*j,.047,.182-j*.015,j===1?dark:metal,0,.36);
    pauldron.tube(0,-.285,0,.049,.049,.023,red);
    armor.hose([[s*.135,s>0?.49:.534,.079],[s*.131,.467,.141],[s*.132,.386,.163],[s*.119,.313,.095],[s*.095,.221,.073],[s*.12,.117,.082]],.005,red);
    armor.hose([[s*.078,.409,.206],[s*.07,.333,.15],[s*.048,.233,.099],[s*.06,.097,.107]],.003,red);
    armor.hose([[s*.156,.502,-.055],[s*.063,.421,-.103],[0,.354,-.118],[s*.112,.157,-.061]],.005,red);
    leg.build(thigh);boots.build(ankle);guard.build(shin);glove.build(hand);pauldron.build(arm);
    return {s,thigh,shin,ankle,arm,elbow,hand};
  });
  armor.build(body);belt.build(hips);
  const dress=bindUniform(actor,panels,true);
  finishSuit(actor.getObjectByName('uniform') as T.SkinnedMesh<T.BufferGeometry,T.MeshStandardMaterial>,true);
  const blade=new T.Group(),hilt=new Parts(),glow=new Parts();
  limbs[0]!.hand.add(blade);blade.position.set(0,-.052,.02);
  hilt.tube(0,0,0,.016,.017,.41,ink);
  for(let j=-4;j<=4;j++)hilt.tube(0,.026*j,0,.018,.018,.008,j%2?red:metal);
  hilt.plate(0,.165,0,.203,.025,.065,metal,0,-.23);
  hilt.plate(0,.196,0,.081,.081,.039,dark);
  hilt.plate(0,.717,0,.054,1.02,.024,0xcdd4e5);hilt.plate(0,1.239,0,.037,.128,.02,metal,0,-.16);
  glow.box(.024,.747,.013,.011,1.083,.009,trim);
  glow.box(-.024,.747,-.013,.008,1.083,.009,trim);
  hilt.build(blade);glow.build(blade,true);
  // Sample the same sweep for the steel and its afterimage, including slow frames.
  // All positions are local to the fighter so the effect also follows a lunge.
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
    const sign=combo%2?1:-1,finish=combo===5;
    for(let i=0;i<=steps;i++){
      const v=Math.min(1,Math.max(0,(u-.07-(1-i/steps)*.46)/.66));
      const angle=(v-.5)*sign*(finish?3.95:2.86);
      dir.set(Math.sin(angle),finish?.08:(.5-v)*(combo<=2?.88:-.72),Math.cos(angle)).normalize();
      for(let j=0;j<rails.length;j++){
        const r=rails[j]!;
        positions.setXYZ(i*rails.length+j,grip.x+dir.x*r,grip.y+dir.y*r,grip.z+dir.z*r);
      }
    }
    const weight=Math.min(T.MathUtils.smoothstep(u,0,.1),1-T.MathUtils.smoothstep(u,.77,1));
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
  return (g:WestGate,t:number,dt:number,brief:boolean,inspect:number|undefined,reduced:boolean)=>{
    const p=g.player,b=g.blade!,age=g.time-b.cut,ult=g.time-b.storm,burst=g.time-b.flash;
    const slash=brief?0:Math.sin(Math.PI*Math.min(1,age/.31)),u=Math.min(1,age/.31);
    const spin=!brief&&ult<.8?Math.sin(Math.PI*ult/.8):0;
    const fast=g.dash>g.dodgePeriod-.16||burst<.22;
    actor.scale.setScalar(brief?1.14:1.25);dress(brief);
    motion.advance(p.x,p.z,actor.scale.x,dt,p.moving,fast,brief);
    const {phase,blend,dash}=motion;
    const aim=brief?inspect??-.27:age<.31?b.facing:p.yaw;
    actor.position.set(p.x,0,p.z);
    actor.rotation.y=aim+(!reduced&&spin?tau*ult/.8:0);
    hips.position.y=pelvisHeight(phase,blend,dash);
    const breath=reduced?0:Math.sin(t*1.96);
    body.rotation.set(.14*blend+.33*dash,.13*blend*Math.sin(tau*phase)+.62*slash*(b.combo%2?1:-1)-(brief?.11:0),-.03+.032*breath);
    head.rotation.y=brief?.17+.035*breath:0;
    hair.rotation.x=.034*breath+.36*blend+.33*dash;hair.rotation.z=.046*breath+.24*slash;
    coat.rotation.set(.34*blend+.19*dash,.21*slash+.1*breath,0);
    for(const {s,thigh,shin,ankle,arm,elbow,hand} of limbs){
      const leg=legPose(phase,blend,hips.position.y,s);
      thigh.rotation.set(leg.hip,0,s*.049);shin.rotation.x=leg.knee;ankle.rotation.x=leg.ankle;
      arm.rotation.set(.19+.55*leg.swing-(s<0?1.27*slash:.18*slash),0,s*(.16+.33*dash+.32*spin));
      elbow.rotation.x=-.31-.6*blend-.24*slash;hand.rotation.x=-.1;
    }
    blade.rotation.set((brief?.61:.5)+.51*blend,brief?1.09:0,brief?2.39:2.16,'ZXY');
    arc.visible=!brief&&age<.31;
    if(arc.visible)sweep(u,b.combo,reduced);
    petals.forEach((o,i)=>{
      o.visible=!brief&&ult<1&&!reduced;
      if(!o.visible)return;
      o.position.y=1;o.scale.setScalar(1.1+ult*(i+2));
      o.rotation.set(1.15+.15*i,Math.sin(i+ult)*.62,i+ult*4);o.material.opacity=1-ult;
    });
  };
}

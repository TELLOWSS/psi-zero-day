import {sculpt} from './RavenFace';
import {eclipseRig} from './RavenEclipse';
import {stroke,expression,rehearsal,transformation,type RavenClip} from './RavenPerformance';
import {Drape,drapeMesh} from './RavenMotion';
import {nyx} from './Nyx';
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
  const animate=sculpt(head,texture);
  const cap=new T.Mesh(new T.SphereGeometry(.118,40,24),new T.MeshStandardMaterial({color:0x9c9aa9,roughness:.53}));
  cap.scale.set(.92,1.19,1.06);cap.position.set(0,.017,-.055);head.add(cap);
  const pin=new Parts();
  for(const s of [-1,1]){
    pin.oval(.09*s,-.018,.004,.014,.034,.017,0xc99087);
    pin.oval(.095*s,-.049,.019,.009,.009,.009,metal);
    pin.line([.095*s,-.05,.019],[.104*s,-.101,.02],.004,red);
  }
  const locks:T.BufferGeometry[]=[],fall=new T.Group();head.add(fall);
  const field:number[]=[];
  let vertex=0;
  const strand=(points:number[][],r:number,tone:number)=>{
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3().fromArray(p)));
    const segments=r<.003?20:42,radial=r<.003?4:10;
    const tube=new T.TubeGeometry(path,segments,r,radial,false),pos=tube.attributes.position!;
    const colors:number[]=[];
    for(let i=0;i<pos.count;i++){
      const v=Math.floor(i/(radial+1))/segments,core=path.getPointAt(v),a=new T.Vector3().fromBufferAttribute(pos,i);
      a.sub(core).multiplyScalar((.025+.975*(1-v**2))*(.31+.69*Math.min(1,v*9))).add(core);
      // Flatten the locks into curved layers, leaving separate flyaway strands.
      if(r>.004){
        const normal=new T.Vector3(core.x,Math.max(0,core.y),core.z+.022).normalize();
        a.addScaledVector(normal,-.61*(a.dot(normal)-core.dot(normal)));
      }
      pos.setXYZ(i,a.x,a.y,a.z);
      const val=tone*(.78+.105*Math.cos((i%(radial+1))*tau/radial*3)+.084*Math.cos(13*v));
      colors.push(val*.88,val*.93,val);
    }
    if(r>=.004)for(let row=2;row<=segments;row+=2)for(let col=2;col<=radial;col+=2){
      const k=vertex+row*(radial+1)+col,prev=k-2*(radial+1);
      field.push(prev-2,k-2,prev,k-2,k,prev);
    }
    vertex+=pos.count;
    tube.setAttribute('color',new T.Float32BufferAttribute(colors,3));locks.push(tube);
  };
  for(const s of [-1,1]){
    for(let i=0;i<18;i++){
      const a=i/17,k=Math.sin(i*31),x=s*(.113-.076*a),z=.045-.16*a;
      strand([[.002,.15,.05-a*.15],[x*.43,.154+.005*k,z+.032],[x*.8,.122+.006*k,z+.024],
        [x*.98,.079,z+.013],[x,.017,z],
        [x+.021*s,-.13,z-.08],[x+.027*s,-.32,z-.154],[x+.06*s,-.54+.06*k,z-.193],
        [x+.1*s+.036*k,-.79+.18*k,z-.273]],.019+.006*k,.61+.24*Math.sin(i*7));
    }
    for(let i=0;i<13;i++){
      const k=i/12;
      strand([[.011,.146,.048],[s*(.022+k*.019),.133+.014*k,.08-k*.024],
        [s*(.049+k*.034),.097+.014*k,.097-k*.031],[s*(.079+k*.04),.041,.086-.053*k],
        [s*(.093+k*.039),-.053,.069-.072*k],[s*(.078+k*.085),-.18-.112*k,.112-k*.157]],
        .008+.003*Math.sin(6*i),.63+.23*Math.cos(i*3.1));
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
    strand([[.004-.012*k,.133,.063],[.002-.033*k,.128,.087],
      [-.019-.042*k,.108,.105],[-.067-.029*k,.072,.093-.027*k],
      [-.087-.018*k,.028-.059*k,.046]],.008,.47+.2*Math.cos(7*i));
  }
  for(let i=0;i<42;i++){
    const s=i%2?1:-1,f=i/42,k=Math.sin(i*17.19);
    strand([[.006,.15,.047-.096*f],[.049*s,.145+.005*k,.059-f*.105],[.086*s,.118+.006*k,.068-f*.108],
      [.113*s,.075,.064-f*.141],[.119*s,.027,.053-f*.156],
      [s*(.124+.013*k),-.14,.04-f*.176],[s*(.18+.015*k),-.33,-.107-f*.17],
      [s*(.226+.029*k),-.56,-.21-f*.14],[s*(.26+.062*k),-.76+.18*k,-.24-f*.18]],.005+.001*k,.65+.21*k);
  }
  // Finer temple locks follow separate paths and taper to nearly invisible ends.
  for(const s of [-1,1])for(let i=0;i<38;i++){
    const k=i/37,w=Math.sin(i*54.8),h=Math.sin(i*31.04),d=.005*h;
    strand([[.014,.148,.05],[s*(.034+.017*k),.122+.031*k,.099-.05*k],
      [s*(.059+.043*k),.078+.055*k,.107-.063*k+d],[s*(.076+.057*k+d),.022+.046*k,.09-.067*k],
      [s*(.085+.059*k+.016*w),-.043,.085-.06*k+d],[s*(.086+.072*k+.02*h),-.12-.041*k,.076-.097*k],
      [s*(.06+.109*k+.04*w),-.22-.118*k+.061*h,.149-.29*k]],.0008+.0009*k,.62+.27*w);
  }
  for(const side of [-1,1])for(let i=0;i<21;i++){
    const k=i/20,f=Math.cos(i*23.07);
    strand([[.003,.114,.081],[.007+side*(.015+.014*k),.142+.009*f,.083-.074*k],
      [side*(.068+.019*k),.138+.003*f,.083-.084*k],[side*(.104+.014*k),.072+.017*f,.072-.11*k],
      [side*(.114+.015*k),-.032,.031-.107*k],[side*(.14+.025*f),-.199,.015-.165*k],
      [side*(.19+.016*f),-.46+.09*f,-.19]],.006+.005*k,.64+.17*f);
  }
  // Overlapping roots and a side-swept forelock conceal the cap at glancing angles.
  for(let i=0;i<17;i++){
    const u=i/16;
    strand([[-.049,.138,.038-.056*u],[-.006,.155+.003*Math.sin(i),.059-.069*u],
      [.031,.14,.089-.093*u],[.057,.107,.106-.12*u],
      [.071+.041*u,.076,.09-.069*u],[.096+.032*u,-.029,.072-.087*u]],.008,.51+.17*Math.sin(i*13));
  }
  for(let i=0;i<16;i++){
    const k=i/15;
    strand([[.023,.115,.083],[-.016,.145+.009*k,.085-.027*k],[-.054,.136,.089-.012*k],
      [-.086,.102,.077-.019*k],[-.11,.049,.054-.039*k],[-.114,-.16,.036-.053*k]],.009,.57+.12*Math.sin(i*7));
  }
  const hair=new T.Mesh(mergeGeometries(locks),new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.43}));
  const fine=hair.geometry.index!;
  hair.geometry.setIndex(Array.from(fine.array).concat(field));
  const detail=(close:boolean)=>hair.geometry.setDrawRange(close?0:fine.count,close?fine.count:field.length);
  hair.material.userData.finished=true;
  hair.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 fiber;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfiber=uv;');
    shader.fragmentShader='varying vec2 fiber;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float line=fiber.y*118.+sin(fiber.x*14.)*.42;
      float thread=sin(line)*cos(line*2.1);
      float strength=1.-smoothstep(1.,5.,fwidth(line));
      diffuseColor.rgb*=.82+strength*.55*thread;
      totalEmissiveRadiance+=diffuseColor.rgb*(.27+.15*cos(fiber.x*21.));
    `);
  };
  locks.forEach(g=>g.dispose());fall.add(hair);
  pin.plate(-.11,.046,.061,.009,.084,.013,red,0,.32);
  pin.oval(-.115,.064,.064,.009,.009,.011,trim);pin.build(head);
  return {animate,detail,drape:drapeMesh(hair,.84)};
}

export function ravenModel(root:T.Group,data:RavenAsset,texture:T.Texture,preview?:()=>number,duel=false){
  const opponent=new T.Group();root.add(opponent);
  const enemy=duel?nyx(opponent):undefined;
  const actor=new T.Group();root.add(actor);
  const fan=eclipseRig(actor);
  const hips=joint(actor,'pelvis',0,.93),body=joint(hips,'spine'),neck=joint(body,'neck',0,.59),head=joint(neck,'head',0,.187);
  const hair=portrait(head,texture),coat=new T.Group();hips.add(coat);head.position.y=.2;
  const panels:Parameters<typeof bindUniform>[1]=[],armor=new Parts(),belt=new Parts();
  const bodice=finishSuit(tailored(body,data.shape,0x20212d,true));
  tailored(hips,[[-.139,.089,.068,0],[-.11,.17,.11,-.009],[-.052,.192,.131,-.015],[0,.18,.129,0],[.063,.156,.113,0]],dark);
  const skin=new T.MeshStandardMaterial({color:0xd79f90,roughness:.79});
  const throat=new T.Mesh(new T.CylinderGeometry(.049,.073,.151,36),skin);
  throat.position.set(0,.631,0);body.add(throat);
  armor.tube(0,.648,0,.061,.064,.026,ink);
  armor.tube(0,.591,-.009,.084,.103,.05,dark);
  armor.tube(0,.614,-.009,.086,.085,.005,red);
  armor.plate(0,.644,.064,.019,.019,.006,metal,0,.785);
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
  jacket.scale.set(1.03,.943,1.035);coat.add(jacket);
  const outer=drapeMesh(jacket,.8);
  cloth.updateMorphTargets();const inner=cloth.morphTargetInfluences!;
  const silk=new Drape(49),locks=new Drape(79);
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
      {joint:arm,parent:clavicle,next:elbow,dye:dark,rows:[[-.31,.041,.044,0],[-.18,.049,.053,0],[-.081,.057,.06,0],[-.025,.068,.072,0],[.009,.069,.075,0],[.039,.055,.059,0],[.057,.036,.036,0],[.066,.001,.001,0]]},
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
      const R=.104-.006*j;
      const shell=surface(42,14,(u,v)=>{
        const a=tau*u,b=.002+(1-v)*(1.488+.21*Math.cos(3*a));
        return [s*(.018+j*.008)+R*Math.sin(a)*Math.sin(b),.002-.039*j+.077*Math.cos(b),R*Math.cos(a)*Math.sin(b)];
      });
      const plate=new T.Mesh(shell,new T.MeshStandardMaterial({color:j===1?0x53516a:0x928d9d,side:T.DoubleSide,metalness:.46,roughness:.34}));
      arm.add(plate);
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
    return {s,thigh,shin,ankle,arm,elbow,hand};
  });
  armor.hose([[-.176,.524,.041],[-.156,.512,.085],[-.129,.496,.114],[-.102,.474,.153]],.017,ink);
  for(let i=0;i<2;i++){
    const x=-.147+i*.029,y=.511-.022*i,z=.102+i*.034;
    armor.plate(x,y,z,.032,.029,.009,metal,.53,.51,-.51);
    armor.plate(x-.003,y+.002,z+.005,.021,.018,.009,ink,.53,.51,-.51);
  }
  armor.build(body);belt.build(hips);
  const dress=bindUniform(actor,panels,true);
  const uniform=finishSuit(actor.getObjectByName('uniform') as T.SkinnedMesh<T.BufferGeometry,T.MeshStandardMaterial>,true);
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
    const finish=combo===5;
    for(let i=0;i<=steps;i++){
      const v=Math.max(0,u-(1-i/steps)*.39),path=stroke(combo,v);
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
  return (g:WestGate,t:number,dt:number,brief:boolean,inspect:number|undefined,reduced:boolean,clip?:RavenClip)=>{
    const p=g.player,b=g.blade!,age=g.time-b.cut,ult=g.time-b.storm;
    const movie=clip?.kind==='eclipse'?clip.age:undefined;
    const trans=movie===undefined?undefined:transformation(movie);
    const demo=clip?.kind==='sword'?rehearsal(clip.age):undefined;
    const move=demo?.move??(brief||!Number.isFinite(age)?0:b.storm===b.cut?8:b.crescent===b.cut?7:b.flash===b.cut?6:b.combo);
    const u=demo?.u??(move?Math.min(1,age/Math.max(.21,b.next-b.cut)):1);
    const pose=stroke(move,u),slash=pose.weight;
    const fast=!brief&&(g.dash>g.dodgePeriod-.16||g.time-b.flash<.22);
    opponent.visible=!brief;if(!brief)enemy?.(g,reduced);
    const tier=brief&&preview?preview():b.form,awake=trans?.power??Number(!brief&&b.awake(g.time)>0);
    const hurt=brief?0:Math.max(0,1-(g.time-(g.effects.find(e=>e.kind==='hit')?.time??-Infinity))/.34);
    const reveal=trans?.release??0,guard=trans?.guard??0;
    const energy=trans?trans.open:awake;
    hair.animate(expression(t,pose.drive,hurt,energy,movie),brief);
    bodice(tier,awake);uniform(tier,awake);fan(movie,reduced);crown.visible=awake>.01;
    crown.scale.setScalar(awake);
    hot.material.color.setRGB(1,1+awake*38,1+awake*18);
    edge.material.emissive.setRGB(.06*awake,.63*awake,.94*awake);
    stages.forEach((stage,i)=>stage.forEach(mesh=>mesh.visible=tier>i));
    blade.scale.y=1+tier*.054+.12*awake;
    arc.material.color.setHex(awake||move===7?0x8cfffc:[0xffc0d1,0xff6998,0x9fdcff,0xffd986][tier]!);
    actor.scale.setScalar(brief?1.14:1.25);dress(brief);
    motion.advance(p.x,p.z,actor.scale.x,dt,p.moving,fast,brief);
    const {phase,blend,dash}=motion;
    const aim=brief?inspect??-.27:move&&u<1?b.facing:p.yaw;
    actor.position.set(clip?0:p.x,0,clip?5:p.z);
    actor.rotation.y=aim+(!reduced&&move>=7?tau*u:0);
    hips.position.y=pelvisHeight(phase,blend,dash)-pose.sink-.045*guard;
    hips.rotation.y=pose.twist*.26;
    const breath=reduced?0:Math.sin(t*1.96);
    body.rotation.set(.14*blend+.33*dash+.21*pose.drive-.16*hurt,.13*blend*Math.sin(tau*phase)+pose.twist*.74-(brief?.11:0),-.023+.019*breath);
    head.rotation.set(.19*(1-(trans?.open??1))+.016*breath-.118*pose.drive-.17*hurt,
      (brief?.13+.035*breath:0)-pose.twist*.68,.024*breath+.13*hurt);
    const wind=.13*Math.sin(t*2.3)+.052*Math.sin(t*5.3)+.59*(trans?.flare??0);
    locks.step(p.x,p.z,actor.rotation.y,dt,wind,reduced);
    silk.step(p.x,p.z,actor.rotation.y,dt,wind*.6,reduced);
    hair.detail(brief);hair.drape(locks);outer(silk);
    for(let i=0;i<4;i++)inner[i]=jacket.morphTargetInfluences![i]!;
    coat.rotation.set(.07*blend+.12*dash,.11*slash+.035*breath,0);
    for(const {s,thigh,shin,ankle,arm,elbow,hand} of limbs){
      const leg=legPose(phase,blend,hips.position.y,s);
      thigh.rotation.set(leg.hip+s*.21*pose.drive,0,s*(.049+.21*pose.drive+.129*reveal));
      shin.rotation.x=leg.knee;ankle.rotation.x=leg.ankle-s*.21*pose.drive;
      const right=s<0;
      arm.rotation.set(.19+.55*leg.swing-(right?pose.reach+1.03*guard:-.46*slash+.93*guard),
        right?-.51*pose.twist:.31*slash,s*(.16+.33*dash+(right?pose.spread:.77*slash)+(right?.67:.35)*reveal));
      elbow.rotation.x=-.31-.6*blend-(right?pose.bend:.55*slash)-1.02*guard;hand.rotation.x=-.1;
    }
    blade.rotation.set((brief?.61:.5)+.51*blend,brief?1.09:0,brief?2.39:2.16,'ZXY');
    arc.visible=slash>0;
    if(arc.visible)sweep(u,move,reduced);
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

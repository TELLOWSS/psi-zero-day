import {seolRig} from './SeolRig';
import {mantle} from './RavenMantle';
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

// Keep authored UVs and bend axes intact. Only the rest lengths change,
// never the scale of a rotating limb (the analytic IK assumes rigid bones).
const femur=.478,tibia=.462;
const thighFit=femur/thighLength,shinFit=tibia/shinLength;
const upperArm=.314,forearm=.266;
const hipRise=femur+tibia-thighLength-shinLength;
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
// Fitting marks on the approved 640 x 960 pattern. Each station follows
// a ring from the side seam through the centre dart to the far silhouette.
// Fit before skinning so the garment never slides as the spine rotates.
const marks=[
  [0,615,225,371,440],[.055,581,248,375,433],[.094,556,248,371,429],
  [.15,520,256,365,411],[.207,486,261,361,401],[.255,456,247,362,403],
  [.30,431,224,371,409],[.34,407,213,375,416],[.394,373,205,373,434],
  [.435,348,203,365,431],[.478,322,207,353,409],[.51,303,208,332,384],
  [.54,282,209,314,359],[.568,266,217,306,345],[.596,250,233,300,321],
  [.622,234,247,294,309],[.66,211,251,290,303],[.73,171,244,287,301]
];
function darts(t:number,y:number){
  const k=Math.max(1,marks.findIndex(row=>row[0]!>=y));
  const a=marks[k-1]!,b=marks[k]!,q=T.MathUtils.clamp((y-a[0]!)/(b[0]!-a[0]!),0,1);
  const at=(j:number)=>T.MathUtils.lerp(a[j]!,b[j]!,q);
  const l=at(2),mid=at(3),r=at(4);
  const v=t<0?T.MathUtils.clamp(-t/2.06,0,1):T.MathUtils.clamp(t/1.09,0,1);
  const curve=t<0?v*(1.02+v*(.76-.78*v)):Math.sin(v*Math.PI/2);
  return [mid+((t<0?l:r)-mid)*curve,at(1)] as const;
}
function tailored(parent:T.Object3D,rows:Profile[],pigment:number,chest=false){
  if(chest){
    // Keep the unlocked costume's waist and ribs. Add fit stations for the
    // armholes, clavicles, throat and the curved centre seam.
    const fitRows:Profile[]=[
    [0,.181,.123,0],[.048,.174,.115,0],[.093,.155,.11,0],[.155,.132,.101,.001],
    [.203,.123,.096,.004],[.258,.13,.101,.005],[.3,.148,.116,.009],
    [.329,.158,.135,.026],[.36,.171,.153,.039],[.397,.18,.162,.044],
    [.435,.182,.149,.036],[.474,.181,.139,.026],[.502,.185,.121,.013],
    [.534,.196,.103,.004],[.554,.196,.095,0],[.572,.163,.081,-.003],
    [.582,.124,.074,-.007],[.60,.087,.065,-.008],[.626,.064,.056,-.01],
    [.655,.056,.054,-.011],[.69,.057,.06,-.014],[.724,.064,.064,-.015]];
    const profile=new T.CatmullRomCurve3(rows.map(([y,w,d])=>new T.Vector3(y,w,d)));
    rows=fitRows.map(([y,w,d,z])=>{
      if(y<.09||y>.32||rows.length<8)return [y,w,d,z];
      const range=rows.findIndex(a=>a[0]>=y);
      if(range<=0)return [y,w,d,z];
      const a=rows[range-1]!,b=rows[range]!;
      const src=profile.getPoint((range-1+(y-a[0])/(b[0]-a[0]))/(rows.length-1));
      return [y,.6*w+.4*src.y,.6*d+.4*src.z,z];
    });
  }
  const path=new T.CatmullRomCurve3(rows.map(([y,w,d])=>new T.Vector3(y,w,d)));
  const axis=new T.CatmullRomCurve3(rows.map(([y,,,z])=>new T.Vector3(y,0,z)));
  const geometry=surface(chest?100:64,rows.length*5,(u,v)=>{
    const t=tau*(u-.5),{x:y,y:w,z:d}=path.getPoint(v),x=w*Math.sin(t);
    const front=Math.max(0,Math.cos(t));
    const fit=chest?Math.exp(-(((y-.395)/.081)**2))*front**2:0;
    const panel=Math.abs(Math.abs(t)-(.48+.2*Math.cos(10*y)))<.045;
    const z=axis.getPoint(v).z+d*Math.cos(t)+fit*(.011-.023*Math.exp(-((x/.036)**2)));
    if(!chest)return [x,y,z+(panel?.001:0)];
    const collarbone=.003*Math.exp(-(((y-.56+.093*Math.abs(x))/.009)**2))*(1-Math.exp(-((x/.032)**2)));
    const hollow=.007*Math.exp(-((x/.027)**2)-(((y-.568)/.021)**2));
    const tendon=.0018*Math.exp(-(((Math.abs(x)-.033-.14*(y-.602))/.007)**2)-(((y-.628)/.049)**2));
    const scapula=.009*Math.exp(-(((Math.abs(x)-.084)/.052)**2)-(((y-.47)/.078)**2));
    const depth=z+front*(collarbone+tendon-hollow)-Math.max(0,-Math.cos(t))*scapula;
    const [px,py]=darts(t,y);
    return [x,y,depth,px/640,1-py/960];
  });
  const mat=new T.MeshStandardMaterial({color:pigment,roughness:.52,metalness:.23});
  const shell=new T.Mesh(geometry,mat);shell.castShadow=true;parent.add(shell);
  return shell;
}

// Project the approved portrait onto a sculpted head, with recessed sockets,
// nose bridge, lips and a tapered jaw. Rear UVs sit underneath the hair cap.
function portrait(head:T.Object3D,texture:T.Texture){
  const animate=sculpt(head,texture);
  const pin=new Parts();
  for(const s of [-1,1]){
    pin.oval(.091*s,-.008,-.005,.015,.032,.018,0xa66b5a);
    pin.oval(.098*s,-.006,.004,.009,.018,.009,0x71362e);
    pin.hose([[.101*s,-.022,.001],[.103*s,-.009,-.013],[.1*s,.013,-.01],
      [.098*s,.018,.002],[.1*s,.007,.009]],.003,0xc68471);
    pin.hose([[.098*s,-.036,.005],[.101*s,-.048,.007],[.098*s,-.073,.01]],.0018,metal);
    pin.plate(.098*s,-.074,.01,.008,.014,.008,red,0,.46);
    pin.oval(.095*s,-.036,.006,.004,.004,.004,metal);
  }
  const locks=silverHair(head,texture);
  // Silver pin, garnet setting and hanging chain above the exposed ear.
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2+.32;
    pin.line([-.115,.075,.057],[-.115+.009*Math.cos(a),.075+.027*Math.sin(a),.062+.029*Math.cos(a)],.003,0x6e0b1d);
  }
  pin.line([-.118,.078,.071],[-.115,-.06,.042],.0019,0x6c3540);
  for(let i=0;i<14;i++)pin.oval(-.118,.074-.01*i,.071-i*.0021,.002,.003,.002,i%2?red:metal);
  pin.oval(-.115,-.063,.042,.003,.01,.003,0x760519);
  pin.oval(-.115,.075,.057,.011,.012,.007,0x741023);
  pin.plate(-.115,.075,.065,.011,.012,.006,trim,0,.785);
  pin.oval(-.117,.079,.069,.002,.002,.002,0xffb9ab);pin.build(head);
  return {animate,...locks};
}

function legacyRig(actor:T.Group,data:RavenAsset,texture:T.Texture){
  const hips=joint(actor,'pelvis',0,.93+hipRise),lumbar=joint(hips,'lumbar',0,.161);
  const ribs=joint(lumbar,'ribs',0,.18),body=joint(ribs,'spine',0,-.341);
  const neck=joint(body,'neck',0,.59),head=joint(neck,'head',0,.176,.023);
  const fit=torsoSkin(hips,lumbar,ribs,neck);
  head.scale.set(.847,.818,.844);
  const hair=portrait(head,texture),coat=new T.Group();hips.add(coat);
  const panels:Parameters<typeof bindUniform>[1]=[],armor=new Parts(),belt=new Parts();
  const torso=fit(tailored(body,data.shape,0x20212d,true));
  torso.name='raven-bodice';
  const bodice=finishSuit(torso,false,texture);
  tailored(hips,[[-.078,.032,.032,0],[-.058,.105,.095,-.006],[-.027,.166,.112,-.011],[0,.177,.124,0],[.063,.155,.114,0]],0x221f29);
  // Close-fitting velvet choker with bevelled diamond fastener.
  const band=surface(64,6,(u,v)=>{
    const a=tau*(u-.5);
    return [(.066-.006*v)*Math.sin(a),.627+.026*v-.005*Math.cos(a),(.062-.004*v)*Math.cos(a)-.009];
  });
  const necklace=new T.Mesh(band,new T.MeshStandardMaterial({color:ink,roughness:.54}));
  body.add(necklace);fit(necklace);
  for(const edge of [0,1])armor.hose(Array.from({length:19},(_,i)=>{
    const a=tau*i/18;
    return [(.066-.006*edge)*Math.sin(a),.627+.026*edge-.005*Math.cos(a),(.062-.004*edge)*Math.cos(a)-.009];
  }),.0015,0x453944);
  for(const [w,z,col] of [[.023,.057,metal],[.019,.06,ink],[.006,.063,metal]] as const)
    armor.plate(0,.633,z,w,w,.004,col,0,.785);
  const collar=surface(72,14,(u,v)=>{
    const a=(.192+.72*u)*tau;
    const high=.101-.047*Math.cos(a)+.04*(.5-u);
    return [(.147-.038*v)*Math.sin(a),.519+v*high,(.132-.044*v)*Math.cos(a)-.011];
  });
  const lapel=new T.Mesh(collar,new T.MeshStandardMaterial({color:0x1a111c,side:T.DoubleSide,roughness:.54}));
  body.add(lapel);fit(lapel);
  const rim=collar.getAttribute('position');
  armor.hose(Array.from({length:37},(_,i)=>{
    const j=14*73+2*i;
    return [rim.getX(j),rim.getY(j),rim.getZ(j)];
  }),.004,0x8c1022);
  for(const s of [-1,1]){
    armor.hose([[s*.156,.502,-.059],[s*.073,.421,-.102],[s*.024,.354,-.113],[s*.107,.157,-.068]],.004,0x7d101c);
    armor.hose([[s*.164,.485,-.045],[s*.122,.376,-.081],[s*.084,.264,-.071],[s*.055,.104,-.096]],.003,0x312531);
  }
  const cape=surface(40,26,(u,v)=>{
    const a=(.165+.67*u)*tau,flare=(1-v)**1.6;
    const ripple=.024*Math.sin(24*u+.8*v)*flare;
    return [( .18+.19*flare+ripple)*Math.sin(a),.072-(1-v)*(.5+.441*Math.sin(Math.PI*u)+.09*Math.sin(14*u)),
      (.14+.31*flare+ripple)*Math.cos(a)-.18*flare];
  });
  const cloth=new T.Mesh(cape,new T.MeshStandardMaterial({color:0x59091c,side:T.DoubleSide,roughness:.56}));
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
  jacket.scale.set(1.018,.967,1.024);coat.add(jacket);
  const outer=drapeMesh(jacket,.8);
  cloth.updateMorphTargets();const inner=cloth.morphTargetInfluences!;
  const silk=new Drape(49),locks=new Drape(79);
  const leather=surface(84,10,(u,v)=>{
    const a=tau*(u-.5),s=Math.sin(a),c=Math.cos(a);
    return [(.181-.014*v)*s,.037+.048*v+.007*c-.017*s,(.126-.01*v)*c];
  });
  const beltMesh=new T.Mesh(leather,new T.MeshStandardMaterial({color:0x211a24,roughness:.54}));
  hips.add(beltMesh);
  for(const edge of [0,1])belt.hose(Array.from({length:33},(_,i)=>{
    const a=tau*i/32,s=Math.sin(a),c=Math.cos(a);
    return [(.182-.014*edge)*s,.037+.048*edge+.007*c-.017*s,(.127-.01*edge)*c];
  }),.0025,0x43343a);
  for(const s of [-1,1]){
    belt.plate(.029*s,.068,.129,.005,.054,.009,0xbbb2b3,0,-.08);
    belt.plate(0,.068+.024*s,.13,.062,.005,.009,0xbbb2b3,0,-.08);
    belt.plate(.076*s,.065-.009*s,.113,.016,.058,.009,ink,0,-.08,.36*s);
    belt.plate(.13*s,.061-.014*s,.087,.019,.059,.009,dark,0,-.08,.63*s);
  }
  belt.plate(-.023,.069,.136,.024,.004,.006,metal,0,-.08);
  const limbs=[-1,1].map(s=>{
    const side=s<0?'R':'L',thigh=joint(hips,'thigh'+side,s*.094),shin=joint(thigh,'shin'+side,0,-femur);
    const ankle=joint(shin,'ankle'+side,0,-tibia),clavicle=joint(body,'clavicle'+side,s*.138,.522);
    const arm=joint(clavicle,'arm'+side,.054*s),elbow=joint(arm,'elbow'+side,0,-upperArm),hand=joint(elbow,'wrist'+side,0,-forearm);
    const boots=new Parts(),guard=new Parts(),glove=new Parts(),leg=new Parts(),pauldron=new Parts();
    panels.push(
      {joint:thigh,parent:hips,next:shin,smooth:true,dye:dark,rows:[[-.45,.054,.056,.005],[-.36,.063,.067,.008],[-.296,.074,.082,.003],[-.266,.078,.084,0],[-.218,.084,.094,0],[-.157,.092,.101,-.001],[-.09,.098,.108,-.005],[-.042,.099,.117,-.006],[.032,.087,.104,0]]},
      {joint:shin,parent:thigh,next:ankle,smooth:true,dye:ink,rows:[[-.44,.04,.041,0],[-.371,.039,.046,-.004],[-.292,.044,.054,-.009],[-.201,.057,.063,-.014],[-.138,.062,.074,-.017],[-.069,.055,.06,-.005],[.018,.053,.055,0]]},
      {joint:arm,parent:clavicle,next:elbow,smooth:s>0,dye:dark,rows:[[-.31,.041,.044,0],[-.235,.043,.045,.002],[-.177,.05,.054,.005],[-.118,.049,.053,.001],[-.079,.05,.057,-.003],[-.042,.057,.063,-.004],[-.011,.062,.067,-.003],[.013,.06,.064,0],[.034,.05,.053,0],[.046,.036,.039,0],[.052,.017,.018,0],[.054,.001,.001,0]]},
      {joint:elbow,parent:arm,next:hand,dye:ink,rows:[[-.264,.03,.034,0],[-.2,.034,.036,0],[-.061,.049,.048,0],[.014,.041,.046,0]]}
    );
    // Tapered leg bands follow the thigh contour. The four sides of each
    // keeper stand proud of the strap and follow the same bone.
    for(const y of [-.16,-.214]){
      const r=y>-.2?.095:.087;
      for(const edge of [-1,1]){
        leg.hose(Array.from({length:21},(_,i)=>{
          const a=i*tau/20;
          return [r*Math.sin(a),y+.014*edge+.011*Math.sin(a)*s,(r+.008)*Math.cos(a)];
        }),.002,0x332a32);
        leg.plate(.018*edge,y,r+.009,.003,.036,.004,0xa09899);
        leg.plate(0,y+.016*edge,r+.009,.036,.003,.005,0xa09899);
      }
      leg.plate(-.012*s,y,r+.012,.014,.002,.004,metal);
    }
    leg.plate(s*.09,-.188,.017,.023,.104,.059,ink,0,-s*.13);
    leg.plate(s*.1,-.188,.017,.009,.09,.05,0x302837,0,-s*.13);
    leg.hose([[s*.042,.01,.101],[s*.051,-.041,.093],[s*.059,-.095,.086]],.003,0x761124);
    leg.hose([[s*.074,-.288,.011],[s*.053,-.294,.062],[s*.026,-.312,.081],[0,-.319,.085]],.003,metal);
    leg.hose([[s*.074,-.296,.011],[s*.053,-.302,.062],[s*.026,-.32,.081],[0,-.327,.085]],.002,red);
    // A single last forms the vamp, instep and pointed toe.
    const shoe=surface(40,26,(u,v)=>{
      const a=tau*u,z=-.062+.244*v;
      const w=(.044+.009*Math.sin(v*3.8))*(1-T.MathUtils.smoothstep(v,.75,1))**.45;
      const h=.065+.075*(1-T.MathUtils.smoothstep(v,.23,.62));
      const f=(1+Math.cos(a))*.5;
      return [w*Math.sin(a),-.099+h*f**.66*(1-.32*v),z];
    });
    shoe.computeVertexNormals();
    ankle.add(new T.Mesh(shoe,new T.MeshStandardMaterial({color:0x16131f,metalness:.21,roughness:.44,side:T.DoubleSide})));
    boots.oval(0,-.1,.072,.051,.015,.111,ink);
    boots.plate(0,-.083,-.04,.066,.062,.058,ink);
    boots.hose([[-.044,-.076,.081],[0,-.054,.122],[.044,-.076,.081]],.003,0x844355);
    boots.hose([[-.042,-.083,.124],[0,-.063,.157],[.042,-.083,.124]],.002,metal);
    // Articulated kneecap with a bevel and a recessed garnet.
    guard.oval(0,-.013,.044,.056,.059,.028,0x413a46);
    guard.oval(0,-.014,.051,.051,.053,.024,0x191722);
    guard.plate(0,-.013,.074,.029,.029,.004,metal,0,.785);
    guard.plate(0,-.013,.077,.024,.024,.004,ink,0,.785);
    guard.plate(0,-.013,.08,.011,.011,.003,red,0,.785);
    for(const side of [-1,1]){
      guard.oval(.044*side,-.016,.064,.004,.004,.004,metal);
      boots.hose([[.042*side,-.067,-.046],[.05*side,-.079,.047],
        [.045*side,-.08,.135],[.022*side,-.079,.168],[0,-.078,.18]],.002,0x7c5260);
      boots.hose([[.039*side,-.048,-.047],[.047*side,-.019,-.008],[.042*side,-.038,.068]],.003,metal);
      boots.oval(.048*side,-.021,-.006,.005,.012,.012,0x762039);
    }
    for(const sign of [-1,1]){
      guard.hose([[sign*.055,-.019,.049],[sign*.041,-.069,.052],[sign*.032,-.164,.055],[sign*.018,-.358,.041]],.0026,0x544853);
      guard.hose([[sign*.051,-.019,.053],[sign*.036,-.069,.055],[sign*.026,-.164,.057],[sign*.014,-.358,.043]],.0019,0x791129);
      guard.hose([[sign*.05,-.007,.053],[sign*.033,-.032,.069],[0,-.054,.065]],.003,metal);
      guard.hose([[sign*.048,-.017,.053],[sign*.031,-.042,.069],[0,-.064,.065]],.002,red);
    }
    const bracer=new Parts();
    bracer.tube(0,-.063,0,.052,.05,.021,ink);
    bracer.tube(0,-.048,0,.051,.052,.005,metal);
    bracer.hose([[s*.041,-.047,.027],[s*.036,-.124,.028],[s*.026,-.214,.024],[0,-.24,.034]],.003,red);
    bracer.hose([[s*.048,-.047,-.014],[s*.046,-.129,.002],[s*.034,-.192,.009]],.003,metal);
    bracer.build(elbow).geometry.scale(1,forearm/.247,1);
    guard.tube(0,-.356,0,.044,.044,.022,dark);
    glove.oval(0,-.042,.001,.035,.055,.038,ink);
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.017,len=.129-.008*Math.abs(1-j);
      glove.hose([[x,-.051,.018],[x,-.083,.025],[x,-.104,s<0?.006:.02],[x,s<0?-.089:-len,s<0?-.012:.009]],.009,ink);
      glove.oval(x,-.078,.03,.007,.009,.005,metal);
    }
    glove.hose([[-s*.019,-.024,.017],[-s*.038,-.056,.026],[-s*.019,-.079,.038]],.012,dark);
    glove.tube(0,-.004,0,.037,.038,.018,metal);

    for(let j=0;j<3;j++)boots.hose([[-.043,-.014-j*.012,.042+j*.018],[0,.006-j*.015,.055+j*.018],[.043,-.014-j*.012,.042+j*.018]],.004,0x392d33);
    if(s<0)mantle(arm,texture,pauldron);
    else pauldron.tube(0,-.301,0,.049,.046,.042,ink,.04,-.15);
    leg.build(thigh).geometry.scale(1,thighFit,1);boots.build(ankle);
    guard.build(shin).geometry.scale(1,shinFit,1);glove.build(hand);pauldron.build(arm);
    return {s,thigh,shin,ankle,clavicle,arm,elbow,hand};
  });
  fit(armor.build(body));belt.build(hips);
  for(const panel of panels){
    const ratio=panel.joint.name.startsWith('thigh')?thighFit:panel.joint.name.startsWith('shin')?shinFit:
      panel.joint.name.startsWith('arm')?upperArm/.294:forearm/.247;
    if(ratio!==1)for(const row of panel.rows)row[0]*=ratio;
  }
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
  return {hips,lumbar,ribs,body,neck,head,limbs,blade,dress,coat,
    expression:hair.animate,
    material(tier:number,awake:number,power:number){
      bodice(tier,awake);uniform(tier,awake);
      hot.material.color.setRGB(1,1+awake*38,1+awake*18);
      edge.material.emissive.setRGB(.06*awake+power*2,.63*awake+power,.94*awake+.17*power);
    },
    cloth(close:boolean){
      hair.detail(close);hair.drape(locks);outer(silk);
      for(let i=0;i<4;i++)inner[i]=jacket.morphTargetInfluences![i]!;
    },silk,locks};
}

export function ravenModel(root:T.Group,data:RavenAsset,texture:T.Texture,preview?:()=>number,duel=false,model?:T.Group){
  const opponent=new T.Group();root.add(opponent);
  const enemy=duel?nyx(opponent):undefined;
  const actor=model??new T.Group();root.add(actor);
  const fan=eclipseRig(actor),impact=bladeEffects(root);
  const rig=model?seolRig(model):legacyRig(actor,data,texture);
  const {hips,lumbar,ribs,body,neck,head,limbs,blade,dress,coat,silk,locks}=rig;
  const solve=swordRig(actor,hipRise,limbs);
  // Two close contact patches stay under the soles in the fitting room.
  const contactGeo=new T.PlaneGeometry(.251,.419);
  const contactMat=new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;void main(){float r=length(v-.5);gl_FragColor=vec4(.001,.003,.008,.86*(1.-smoothstep(.12,.5,r)));}'});
  const footmarks=limbs.map(()=>{
    const patch=new T.Mesh(contactGeo,contactMat);patch.rotation.x=-Math.PI/2;
    actor.add(patch);return patch;
  });
  const sole=new T.Vector3();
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
    rig.expression(expression(t,pose.drive,hurt,energy,movie),brief);
    fan(movie,reduced);crown.visible=awake>.01;
    crown.scale.setScalar(awake);
    rig.material(tier,awake,b.power(g.time));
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
    hips.position.y=pelvisHeight(phase,blend,dash)+hipRise+.023*rest-pose.sink-.045*guard-.046*stance;
    hips.rotation.set(0,pose.twist*.29+.26*stance-.058*rest,.034*coil-.037*rest);
    const breath=reduced?0:Math.sin(t*1.96);
    const lean=.14*blend+.33*dash+.235*pose.drive-.16*hurt+.085*stance;
    const yaw=.13*blend*Math.sin(tau*phase)+pose.twist*.71+.32*stance+.147*rest;
    lumbar.rotation.set(.4*lean,.43*yaw,.074*rest-.029*coil);
    ribs.rotation.set(.6*lean+.012*breath,.57*yaw,-.023+.015*breath+.085*rest-.072*coil);
    const look=(brief?-.28*rest+.014*breath:0)-pose.twist*.68-.54*stance;
    neck.rotation.set(-.041*pose.drive,.27*look,.012*breath);
    head.rotation.set(.19*(1-(trans?.open??1))+.016*breath-.104*pose.drive-.17*hurt+.011*rest-.06*stance,
      .73*look,.014*breath-.068*rest+.13*hurt);
    const wind=.49*rest+.13*Math.sin(t*2.3)+.052*Math.sin(t*5.3)+.59*(trans?.flare??0);
    locks.step(p.x,p.z,actor.rotation.y,dt,wind,reduced);
    silk.step(p.x,p.z,actor.rotation.y,dt,wind*.6,reduced);
    rig.cloth(brief||!!target&&Math.hypot(p.x-target.x,p.z-target.z)<4);
    coat.rotation.set(.07*blend+.12*dash,.11*slash+.035*breath,0);
    for(const {s,thigh,shin,ankle,clavicle,arm,elbow,hand} of limbs){
      const leg=legPose(phase,blend,hips.position.y,s,.149*stance+.041*rest,femur,tibia);
      thigh.rotation.set(leg.hip+s*.21*pose.drive,0,s*(.049-.016*rest+.116*stance+.21*pose.drive+.129*reveal));
      shin.rotation.x=leg.knee;ankle.rotation.x=leg.ankle-s*.21*pose.drive;
      const right=s<0;
      const raise=slash*Math.max(0,pose.y);
      clavicle.rotation.set(0,-s*(.19*load+.09*blend*leg.swing+.046*rest),
        s*(.24*raise+.018*breath-.074*rest)+.076*rest);
      arm.rotation.set(.19+.55*leg.swing+(right?-.36:.03)*stance+(right?-.33:.051)*rest-(right?pose.reach+1.03*guard:-.46*slash+.93*guard),
        right?-.51*pose.twist-.37*stance:.31*slash+.28*stance,s*(.13+rest*(right?.179:.102)+.33*dash+.25*stance+(right?pose.spread:.77*slash)+(right?.67:.35)*reveal));
      elbow.rotation.x=-.31-.6*blend-(right?.48:.83)*stance-(right?.056:-.122)*rest-(right?pose.bend:.55*slash)-1.02*guard;hand.rotation.x=-.1;
    }
    solve(move,u,pose,(1-blend)*(1-dash)*(brief&&!demo?0:1),brief?0:1);
    for(let i=0;i<2;i++){
      const patch=footmarks[i]!;
      patch.visible=rest>0;
      if(!patch.visible)continue;
      const ankle=limbs[i]!.ankle;
      ankle.localToWorld(sole.set(0,0,.058));actor.worldToLocal(sole);
      patch.position.set(sole.x,.016,sole.z);
      patch.rotation.z=hips.rotation.y;
    }
    blade.rotation.set((brief?.61:.5)+.51*blend,brief?1.09:.46*stance,brief?2.39:2.16-.56*stance,'ZXY');
    arc.visible=slash>0&&!charging;
    if(stance>.001||rest>.001){
      const gripHand=limbs[0]!.hand;
      gripHand.updateWorldMatrix(true,false);
      local.copy(actor.matrixWorld).invert().multiply(gripHand.matrixWorld);
      orientation.setFromRotationMatrix(local).invert();
      if(rest)dir.set(.602,-.47+.009*breath,.659).normalize();
      else dir.set(-.79,-.31+.059*breath,.54).normalize();
      blade.quaternion.slerp(orientation.multiply(rotation.setFromUnitVectors(axis,dir)),stance+rest);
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

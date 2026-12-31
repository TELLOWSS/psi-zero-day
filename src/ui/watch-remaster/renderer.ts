import {berthMist} from './HarborDepth';
import {createHarborLens,harborBudget,harborShot} from './HarborLens';
import {getGraphicsMode} from '../survivors-graphics-settings';
import {counterFx} from './CounterFx';
import {districtView} from './DistrictView';
import {outer,isOuter,type Mission} from '../../engine/watch-route';
import {fieldFx} from './FieldFx';
import {CameraRig,type CameraMode} from './camera';
import {chassis,lights} from './HarborMachines';
import {shiftEffects} from './shift-effects';
import {machine,equipment} from './Machinery';
import * as T from 'three';
import {brushedAlloy,finishModels} from './Alloy';
import {wayfinder} from './Wayfinder';
import {callRadius} from '../../engine/watch-shift';
import {radius,contactRadius,type Point,type WestGate} from '../../engine/watch-remaster';
import {sites,type Site,type Operator} from '../../engine/watch-campaign';
import {maxEscorts,maxWarnings} from '../../engine/watch-encounters';
import {beacons,drone,officer,ice,amber,red,Parts,rotors} from './models';
import {quay} from './quay';

export function loadPort(site:Mission){
  const loader=new T.TextureLoader();
  return Promise.all([isOuter(site)?'grid-two':site,'floor'].map(id=>loader.loadAsync('/watch-remaster/'+id+'.webp'))).then(textures=>{
    if(isOuter(site)){
      const i=outer.indexOf(site),map=textures[0]!;
      map.repeat.set(.495,.327);
      map.offset.set(i%2*.5+.0025,(2-Math.floor(i/2))/3+.003);
    }
    return textures;
  });
}

function radial(){
  const pixels=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const d=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32;
    pixels.set([255,255,255,255*Math.max(0,1-d)**2.3],i*4);
  }
  const tex=new T.DataTexture(pixels,64,64);tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
  return tex;
}

export function createView(canvas:HTMLCanvasElement,images:T.Texture[],reduced:boolean,site:Site,operator:Operator,mission:Mission=site){
  const district=isOuter(mission)?mission:undefined;
  const compact=canvas.clientWidth<860||matchMedia('(pointer: coarse)').matches;
  const harbor=mission==='harbor';
  const quality=getGraphicsMode();
  const gl=new T.WebGLRenderer({canvas,antialias:!compact||devicePixelRatio<1.4,powerPreference:'high-performance'});
  const lens=harbor&&quality!=='smooth'?createHarborLens(gl,compact):undefined;
  const budget=harbor?harborBudget(compact,quality):compact?1020000:2100000;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.09,125);
  scene.background=new T.Color(0x123254);
  scene.fog=new T.FogExp2(0x235273,.026);
  scene.add(new T.HemisphereLight(0xb4e5ff,0xffccac,1.31));
  const sun=new T.DirectionalLight(0xc8efff,2.22),fill=new T.DirectionalLight(0xffbe8d,1.05);
  sun.position.set(3,8,-5);fill.position.set(-9,3,6);
  const rim=new T.PointLight(ice,4.3,5);
  const keyLight=new T.DirectionalLight(0xe0edff,1.6);
  keyLight.position.set(4,4,7);
  scene.add(sun,fill,rim,keyLight);
  const idx=sites.indexOf(site);
  fill.color.setHex([0xffbe8d,0xea9053,0xff7fcd,0x6dfc90,0xff692f,0x61baff][idx]!);
  if(harbor){
    scene.fog.color.setHex(0x183d50);
    sun.color.setHex(0xffb468);
    sun.position.set(5,4,-6);
    sun.intensity=4.15;
    fill.color.setHex(0x77cbff);
    fill.position.set(-4,1,-2);
    fill.intensity=1.92;
  }
  const dock=quay(scene,images[0]!,images[1]!,compact,site,district);
  const shafts=harbor&&quality!=='smooth'?berthMist(scene):undefined;
  const crew=new T.Group();scene.add(crew);
  const suit=officer(crew,operator,harbor?images[0]:undefined,dock.contacts),worker=officer(crew),halo=radial();
  const consoleUnit=new T.Group(),cabinet=new Parts();
  cabinet.box(0,.56,0,.72,1.12,.64,0xe09112);
  cabinet.box(0,1.18,0,.79,.3,.67,0x223248);
  cabinet.build(consoleUnit);
  cabinet.box(0,1.19,.35,.57,.14,.04,0x9bff83);
  cabinet.box(0,1.341,0,.59,.033,.41,0x9bff83);
  cabinet.build(consoleUnit,true);scene.add(consoleUnit);
  function glow(c:number,size:number,x=0,y=0,z=0){
    const s=new T.Sprite(new T.SpriteMaterial({map:halo,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    s.scale.setScalar(size);s.position.set(x,y,z);scene.add(s);return s;
  }
  for(const l of dock.lamps)glow(l.color,2.85,l.x,l.y,l.z+.23);
  function flat(g:T.BufferGeometry,c:number,opacity:number,add=true){
    const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity,depthWrite:false,
      blending:add?T.AdditiveBlending:T.NormalBlending,side:T.DoubleSide}));
    mesh.rotation.x=-Math.PI/2;scene.add(mesh);return mesh;
  }
  function shadow(size:number){
    const s=flat(new T.PlaneGeometry(size,size),0x000410,.98,false);
    s.material.map=halo;return s;
  }
  const feet=shadow(2.38),cast=shadow(1.25);
  cast.scale.y=2.45;cast.rotation.z=-.35;cast.material.opacity=.72;
  const field=fieldFx(scene,site),guide=wayfinder(scene);
  const shiftView=shiftEffects(scene,reduced),counterView=counterFx(scene,reduced);
  const rig=machine(site),hardware=equipment(scene);
  const extra=district?districtView(scene,district,rig.arm):undefined;
  const buddy=drone(false,true);scene.add(buddy);buddy.scale.setScalar(.61);
  const friendGlow=glow(ice,1),small=drone();
  const shells={scout:small,lancer:drone(false,false,0,'lancer'),mortar:drone(false,false,0,'mortar'),armor:drone(false,false,0,'armor')};
  const fleet={jammer:chassis('jammer'),splitter:chassis('splitter'),sniper:chassis('sniper'),shard:chassis('shard'),
    lancer:chassis('lancer'),armor:chassis('armor'),mortar:chassis('mortar'),carrier:chassis('carrier')};
  for(const model of Object.values(fleet)){model.visible=false;scene.add(model)}
  // Keep shared geometry attached to the scene for disposal, never allocate it during a wave.
  for(const shell of Object.values(shells)){shell.visible=false;scene.add(shell)}
  const alloy=brushedAlloy();
  finishModels([crew,rig.group,buddy,...Object.values(shells),...Object.values(fleet)],alloy);
  crew.traverse(part=>{
    if(part instanceof T.Mesh&&part.userData.workwear&&part.material instanceof T.MeshPhongMaterial){
      part.material.specular.setHex(0x243340);
      part.material.shininess=16;
    }
  });
  const enemies=Array.from({length:maxEscorts+1},(_,i)=>{
    const heavy=i===maxEscorts,model=heavy?rig.group:small.clone();
    scene.add(model);
    const path=flat(new T.PlaneGeometry(1,1),amber,.57,false);
    const tether=new T.Mesh(new T.CylinderGeometry(.04,.04,1,5),new T.MeshBasicMaterial({color:0x82ebff,transparent:true,opacity:.86}));
    scene.add(tether);
    return {model,path,tether,disk:shadow(heavy?5:2.2),lamp:glow(red,heavy?4:1.6),mark:flat(new T.RingGeometry(.95,1,32),red,.64)};
  });
  const spin=rotors(scene),vehicles=[buddy,...enemies.slice(0,maxEscorts).map(o=>o.model)];
  const heavyParts=rig.group.children.filter((o):o is T.Mesh<T.BufferGeometry,T.Material>=>o instanceof T.Mesh);
  for(const part of heavyParts)part.material.transparent=true;
  function zone(color:number){
    const group=new T.Group(),beacon=new Parts();
    scene.add(group);
    const outer=flat(new T.RingGeometry(radius-.065,radius,64),color,1);
    const inner=flat(new T.RingGeometry(radius-.23,radius-.205,64),color,.78);
    const wash=flat(new T.CircleGeometry(radius,48),color,.13);
    const light=new T.PointLight(color,4.7,4);
    light.position.y=1.48;
    group.add(outer,inner,wash,glow(color,4,0,.25,0),light);
    group.position.y=.037;
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16;
      beacon.box(Math.sin(a)*1.79,.01,Math.cos(a)*1.79,.032,.034,i%4?.09:.25,color,0,0,a);
    }
    beacon.build(group,true);
    return {group,inner,wash};
  }
  const zones=[zone(ice),zone(amber)];
  const aidCircle=flat(new T.RingGeometry(contactRadius-.08,contactRadius,48),0x92ffa8,.92);
  const panelCircle=flat(new T.RingGeometry(contactRadius-.08,contactRadius,48),0x92ffa8,.92);
  const callCircle=flat(new T.RingGeometry(callRadius-.08,callRadius,48),0x81fbff,.9);
  const gas=flat(new T.CircleGeometry(3.25,48),0x74ff1f,.38,false);
  const warnings=Array.from({length:maxWarnings},()=>[
    flat(new T.CircleGeometry(1,48),0xff2011,.35,false),
    flat(new T.RingGeometry(.956,1,48),0xff2816,1),
    flat(new T.RingGeometry(.93,1,48),0xffb13c,1)
  ]);
  const effects=Array.from({length:16},()=>{
    const ring=flat(new T.RingGeometry(.957,1,64),ice,.84);
    const beam=new T.Mesh(new T.CylinderGeometry(.036,.026,1,6),new T.MeshBasicMaterial({color:0xcfffff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
    scene.add(beam);
    return {ring,beam,flare:glow(ice,2)};
  });
  const drops=new Float32Array((compact?400:940)*6),rainGeometry=new T.BufferGeometry();
  rainGeometry.setAttribute('position',new T.BufferAttribute(drops,3));
  const rain=new T.LineSegments(rainGeometry,new T.LineBasicMaterial({transparent:true,color:0xa9e6ff,opacity:.27,depthWrite:false}));
  rain.frustumCulled=false;scene.add(rain);
  const sparks=new Float32Array(3*650),sparkGeometry=new T.BufferGeometry();
  sparkGeometry.setAttribute('position',new T.BufferAttribute(sparks,3));
  const sparksMesh=new T.Points(sparkGeometry,new T.PointsMaterial({color:0xffb545,size:.085,blending:T.AdditiveBlending,depthWrite:false}));
  sparksMesh.frustumCulled=false;scene.add(sparksMesh);
  const steam=Array.from({length:compact?9:18},()=>glow(0x98dcf9,3));
  const v=new T.Vector3(),up=new T.Vector3(0,1,0);
  let aspect=1,lastW=0,lastH=0,slow=0,scale=1,crane=0;
  function project(target:Point){
    v.set(target.x,.75,target.z).project(camera);
    if(v.z>1){v.x*=-1;v.y=-5}
    const maxX=aspect<.8?.69:.84, maxY=aspect>1.8?.51:.62;
    const div=Math.max(1,Math.abs(v.x)/maxX,Math.abs(v.y)/maxY);
    return {x:50+50*v.x/div,y:50-50*v.y/div,off:div>1,angle:Math.atan2(-v.y,v.x*aspect)};
  }

  const rigView=new CameraRig();
  function render(g:WestGate,t:number,dt:number,brief:boolean,transition:number,mode:CameraMode='auto',inspect?:number){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    if((!brief||harbor)&&dt>.043&&dt<.3)slow++;else slow=Math.max(0,slow-.25);
    if((!brief||harbor)&&slow>26&&scale>.75){scale=Math.max(.75,scale*.85);slow=0;lastW=0}
    if(brief&&!harbor&&scale!==1){scale=1;lastW=0}
    if(w!==lastW||h!==lastH){
      lastW=w;lastH=h;aspect=w/h;
      gl.setPixelRatio(scale*Math.min(devicePixelRatio,1.65,Math.sqrt(budget/(w*h))));
      gl.setSize(w,h,false);camera.aspect=aspect;
    }
    const p=g.player;
    const pulse=g.effects.find(e=>e.kind==='pulse'||e.kind==='skill'||e.kind==='finish');
    const flash=pulse?Math.max(0,1-(g.time-pulse.time)*2):0;
    const hit=g.effects.find(e=>e.kind==='hit'||e.kind==='strike'||e.kind==='dash');
    const shake=hit&&!reduced?.128*Math.max(0,1-(g.time-hit.time)*4):0;
    const intro=brief?1:reduced?0:1-T.MathUtils.smoothstep(transition,0,harbor?(g.shift?1.05:.72):1.4);
    const portrait=aspect<.8;
    const boss=g.boss;
    crane=T.MathUtils.damp(crane,boss?1:0,3,dt);
    const examining=brief&&inspect!==undefined;
    rigView.update(g,mode,dt,portrait,reduced,brief);
    const sin=Math.sin(rigView.yaw),cos=Math.cos(rigView.yaw);
    const ahead=boss?T.MathUtils.clamp(((p.z-boss.z)*cos+(p.x-boss.x)*sin)*.38,-1.8,3.1):0;
    const lead=mode==='auto'&&!reduced?T.MathUtils.lerp(rigView.lead,ahead,crane):rigView.lead;
    const sway=reduced?0:Math.sin(t*.26);
    keyLight.intensity=brief?2.15:1.15;
    camera.fov=examining?(portrait?54:43):T.MathUtils.lerp(portrait?65:51,portrait?59:46,intro);
    const shot=harbor&&intro>0&&!examining?harborShot(t,aspect,reduced):undefined;
    if(shot)camera.fov=T.MathUtils.lerp(camera.fov,shot.fov,intro);
    camera.updateProjectionMatrix();
    if(shot){
      // Horizontal shift only. Keep picking and world-space labels on this frustum.
      camera.projectionMatrix.elements[8]=-2*shot.offset*intro;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    }
    if(examining){
      camera.position.set(p.x,1.35,p.z+(portrait?3.28:3.46));
      camera.lookAt(p.x,1.03,p.z);
    }else{
      camera.position.set(p.x+T.MathUtils.lerp(sin*rigView.distance,shot?.x??(portrait?1.35:1.75+sway*.46),intro)+shake*Math.sin(t*139),
        T.MathUtils.lerp(rigView.height,shot?.y??(portrait?1.6:1.52),intro)+shake*Math.cos(t*182),
        p.z+T.MathUtils.lerp(cos*rigView.distance,shot?.z??(portrait?4.3:3.55),intro));
      camera.lookAt(p.x-T.MathUtils.lerp(sin*lead,shot?0:portrait?Math.min(.97,aspect*1.93):2.2,intro),
        .28+intro*(shot?shot.aim-.28:portrait?.87:1.07),p.z-T.MathUtils.lerp(cos*lead,shot?0:portrait?.68:1.47,intro));
    }
    suit(g,harbor&&reduced&&brief?0:t,dt,brief,undefined,inspect);worker(g,t,dt,brief,g.worker);
    if(dock.contacts&&(reduced||quality==='smooth'||scale<=.8)){
      for(const contact of dock.contacts)contact.ripple.w=0;
    }
    aidCircle.visible=g.showWorker&&g.rescue==='waiting';
    aidCircle.position.set(g.worker.x,.044,g.worker.z);
    panelCircle.visible=consoleUnit.visible=g.showPanel;
    panelCircle.position.set(g.panel.x,.044,g.panel.z);
    consoleUnit.position.set(g.panel.x,0,g.panel.z);
    gas.visible=!g.zone&&g.hazardActive&&site==='plant';
    gas.position.set(g.leak.x,.05,g.leak.z);
    gas.material.opacity=g.hazard>3?.15:.49;
    rim.position.set(p.x-.89,1.83,p.z-.44);rim.intensity=5+flash*40;
    extra?.(g,reduced?0:t);
    guide(g,reduced?0:t);
    callCircle.visible=!!g.shift?.canCall(g);
    if(g.shift)callCircle.position.set(g.shift.callPoint.x,.075,g.shift.callPoint.z);
    field(g,reduced?0:t);
    shafts?.(reduced?0:t,scale>.8&&(brief||mode==='close'));
    dock.update(reduced?0:t,p.x,p.z,flash);
    feet.position.set(p.x,.016,p.z);cast.position.set(p.x-.19,.013,p.z+.45);
    // In the briefing the escort holds behind the shoulder. It takes its
    // original weapon position as the lens pulls back.
    if(shot){
      const drift=reduced?0:Math.sin(t*.74);
      buddy.position.set(
        p.x+T.MathUtils.lerp(-.86,-(portrait?.96:1.43)+.12*drift,intro),
        T.MathUtils.lerp(1.65+Math.sin(t*3.5)*.092,1.79+.12*drift,intro),
        p.z+T.MathUtils.lerp(.46,-1.61,intro)
      );
    }else buddy.position.set(p.x-.86,1.65+Math.sin(t*3.5)*.092,p.z+.46);
    buddy.rotation.set(.084,harbor&&reduced&&brief?0:t*.4,.09*Math.sin(t*3.7));
    friendGlow.position.copy(buddy.position);
    let index=0;
    for(const o of enemies)o.path.visible=o.tether.visible=o.model.visible=o.mark.visible=o.disk.visible=o.lamp.visible=false;
    for(const d of g.drones){
      const o=enemies[d.heavy?maxEscorts:index++]!;
      const role=d.role??'scout';
      const kind=g.shift?.raider===d?'carrier':d.special??role;
      const grounded=kind==='armor'||kind==='carrier';
      const paint=d.relayGuard||d.frozen?ice:kind==='scout'?beacons[role]:lights[kind];
      o.model.userData.fixed=kind!=='scout';
      if(!d.heavy){
        const shell=kind==='scout'?shells[role]:fleet[kind];
        for(let i=0;i<2;i++)(o.model.children[i] as T.Mesh).geometry=(shell.children[i] as T.Mesh).geometry;
      }
      o.model.visible=o.mark.visible=o.disk.visible=o.lamp.visible=true;
      const y=grounded?.44:kind==='shard'?.38:(d.heavy?2.14:1.16)+.135*Math.sin(t*4+d.id);
      o.model.position.set(d.x,y,d.z);o.model.scale.setScalar(d.heavy?(g.shift?(g.shift.final?2.42:1.45):2.05):kind==='shard'?.54:d.special?1.4:d===g.shift?.raider?1.36:d.relayGuard?1.24:role==='armor'?1.08:role==='lancer'?.95:1.06);
      if(d.aim){
        const dx=d.aim.x-d.x,dz=d.aim.z-d.z;
        o.path.visible=true;
        o.path.position.set(d.x+dx/2,.089,d.z+dz/2);
        o.path.material.color.setHex(d.special?0xff295a:amber);
        o.path.scale.set(d.special?1.7:.32+Math.max(0,d.windup??0),Math.hypot(dx,dz),1);
        o.path.rotation.z=Math.atan2(dx,dz);
        o.path.material.opacity=reduced?.68:.52+.22*Math.sin(t*21);
      }
      if(d.relayGuard&&boss){
        const end=v.set(boss.x,2.1,boss.z);
        o.tether.visible=true;
        o.tether.position.copy(o.model.position).lerp(end,.5);
        o.tether.scale.y=end.distanceTo(o.model.position);
        o.tether.quaternion.setFromUnitVectors(up,end.sub(o.model.position).normalize());
      }
      const look=kind==='carrier'?{x:0,z:-9}:d.aim??p;
      o.model.rotation.set(d.hit>0?-.24:grounded?0:.08,kind==='splitter'||kind==='shard'?t*3:
        Math.atan2(look.x-d.x,look.z-d.z),grounded?0:.11*Math.sin(t*4+d.id),'YXZ');
      o.disk.position.set(d.x,.019,d.z);o.mark.position.set(d.x,.042,d.z);
      o.mark.scale.setScalar(d.heavy?1.55:.62);
      o.lamp.position.set(d.x+Math.sin(o.model.rotation.y)*.41,y,d.z+Math.cos(o.model.rotation.y)*.41);o.lamp.material.color.setHex(d.hit>0?0xffffff:d.heavy&&g.weak>0?ice:paint);
      o.mark.material.color.setHex(d.heavy?(g.weak>0?ice:g.secondPhase?amber:red):paint);
      if(d.heavy){
        // Distance to the camera-to-officer ray at rotor height.
        const offset=(y-1)*(camera.position.z-p.z)/(camera.position.y-1);
        const gap=Math.hypot(d.x-p.x,d.z-p.z-offset);
        const opacity=.22+.78*T.MathUtils.smoothstep(gap,1.6,2.45);
        for(const part of heavyParts)part.material.opacity=opacity;
        o.lamp.material.opacity=opacity;
      }
    }
    hardware(g,reduced?0:t);
    if(boss){
      const turn=reduced?0:t*(g.secondPhase?7:4);
      if(site==='tunnel')rig.arm.rotation.z=turn;
      else if(site==='tower'||site==='offshore')rig.arm.rotation.y=turn;
      else rig.arm.position.y=.13*Math.sin(turn);
      rig.toolMesh.material.opacity=heavyParts[0]!.material.opacity;
    }
    spin(vehicles,reduced?0:t);
    zones.forEach((a,i)=>{
      const point=g.targets[i];
      a.group.visible=!!point&&!g.boss;
      if(!point)return;
      a.group.position.set(point.x,.03,point.z);
      a.inner.scale.setScalar(.91+.08*Math.cos(t*3));
      a.wash.material.opacity=.10+.035*Math.sin(t*4)+(g.channel===i?.2:0);
    });
    warnings.forEach((objects,i)=>objects.forEach((obj,j)=>{
      const s=g.strikes[i];obj.visible=!!s;
      if(!s)return;
      obj.position.set(s.x,.078,s.z);
      obj.scale.setScalar(s.radius*(j===2?s.delay/s.duration:1));
      obj.material.color.setHex(s.source==='mortar'?0xcb4bff:j===2?0xffb13c:0xff2816);
      if(!j)obj.material.opacity=.25+.14*Math.sin(t*23);
    }));
    let n=0;
    function spark(x:number,y:number,z:number,age:number,j:number){
      if(n>=sparks.length)return;
      const a=j*2.4;
      sparks[n++]=x+Math.sin(a)*age*4;sparks[n++]=y+age*(j%7)-10*age*age;sparks[n++]=z+Math.cos(a)*age*4;
    }
    for(let j=0;j<50;j++)spark(-12.45,2.4,-1.1,(t*.9+j*.031)%1,j);
    const cues=g.effects.slice(-16);
    effects.forEach(({ring,beam,flare},i)=>{
      ring.visible=beam.visible=flare.visible=false;
      const e=cues[i];if(!e||e.kind==='alarm'||e.kind==='wave')return;
      const age=g.time-e.time;
      const laser=e.kind==='beam'||e.kind==='return',strike=e.kind==='strike',shock=e.kind==='pulse'||e.kind==='skill'||e.kind==='finish'||e.kind==='research';
      const air=e.kind==='airstrike';
      const c=air||e.kind==='break'||e.kind==='finish'?amber:strike||e.kind==='hit'?red:e.kind==='burst'||e.kind==='power'?amber:ice;
      if(air||strike||laser||e.kind==='burst')for(let j=0;j<(laser?9:36);j++)spark(e.x,laser?1.2:.5,e.z,age,j);
      if(air&&age<.28){
        beam.visible=true;beam.position.set(e.x,5,e.z);beam.quaternion.identity();
        const width=(reduced?3:9)*(1-age/.28);
        beam.scale.set(width,10,width);beam.material.color.setHex(amber);beam.material.opacity=.92;
      }
      if(laser&&age<.137){
        const end=v.set(e.x,g.boss&&Math.hypot(e.x-g.boss.x,e.z-g.boss.z)<.55?2.1:1.17,e.z);
        beam.visible=true;
        beam.material.color.setHex(g.research===2?0xffec67:g.final==='salvo'?0xffba58:g.final==='repulse'?0x81ff96:g.final==='storm'?0xa994ff:0xcfffff);
        beam.position.copy(end).lerp(buddy.position,.5);
        const thickness=e.kind==='return'?4:1;
        beam.scale.set(thickness,end.distanceTo(buddy.position),thickness);
        beam.quaternion.setFromUnitVectors(up,end.sub(buddy.position).normalize());
        beam.material.opacity=1-age/.14;
      }
      if(!laser&&age<.61){
        ring.visible=true;ring.material.color.setHex(shock&&g.final==='stasis'?0x64baff:shock&&g.final==='nova'?0xff8fff:c);
        ring.position.set(e.x,.095,e.z);
        ring.scale.setScalar(shock?(g.combo==='nova'?24:8)*Math.min(1,age*2.7):.35+age*(strike?5:3));
        ring.material.opacity=1-age/.62;
      }
      flare.visible=age<.32;flare.material.color.setHex(c);
      flare.position.set(e.x,laser?1.16:.69,e.z);
      flare.scale.setScalar((shock?12:laser?2.7:5)*(1-age/.32));
    });
    sparkGeometry.setDrawRange(0,n/3);sparkGeometry.attributes.position!.needsUpdate=true;
    for(let k=0;k<drops.length;k+=6){
      const j=k/6;
      const near=harbor&&brief&&j%2===0;
      const y=near?4-(j*1.553+t*6.5)%4:12-(j*11.241+t*13)%12;
      const x=near?p.x+(j*2.743%8)-4+y*.23:(j*3.52%33)-16.5+y*.17;
      const z=near?p.z+(j*1.297%8)-6:(j*2.33341%32)-12;
      drops[k]=x;drops[k+1]=y;drops[k+2]=z;drops[k+3]=x+(near?.027:.046);drops[k+4]=y+(near?.12:.27);drops[k+5]=z;
    }
    rain.visible=!reduced&&(district?district==='dam':site==='harbor'||site==='offshore');
    rain.material.opacity=harbor&&brief?.38:g.hazardActive?.59:.22;rainGeometry.attributes.position!.needsUpdate=true;
    steam.forEach((sprite,i)=>{
      const a=(t*.24+i*.137)%1;
      sprite.position.set((i%2?1:-1)*11.76-a*1.1,.3+a*4,Math.sin(i*7)*8);
      sprite.scale.setScalar(1.7+a*4);sprite.material.opacity=.3*Math.sin(a*Math.PI);
      sprite.material.color.setHex(site==='plant'?0x72ff70:site==='demolition'?0xf89552:0x98dcf9);
    });
    shiftView(g);counterView(g);
    if(lens&&brief&&scale>.8)lens.draw(scene,camera,shot?.focus??3.4);
    else{
      lens?.release();
      gl.render(scene,camera);
    }
  }
  return {render,project,get yaw(){return rigView.yaw},dispose(){
    const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>();
    scene.traverse(o=>{
      if(o instanceof T.Mesh||o instanceof T.Sprite||o instanceof T.Line||o instanceof T.Points){
        if(!(o instanceof T.Sprite))geometries.add(o.geometry);
        materials.add(o.material);
      }
    });
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
    dock.deck.dispose();images.forEach(tex=>tex.dispose());halo.dispose();alloy.dispose();
    scene.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()});
    lens?.dispose();gl.dispose();
  }};
}

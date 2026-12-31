import * as T from 'three';
import type {SurvivorsGameState as State} from '../../domain/patrol-survivors';
import {droneEmissionOrigin} from '../../domain/survivors-drone-origin';
import {stageActorLight} from '../survivors-stage-light';
import {equipmentKind,machinery,plant} from './machinery';
import {operator} from './operator';
import {impacts} from './impact';
import {turnTo} from './motion';
import type {ProjectileFeedback} from '../../domain/survivors-projectile-feedback';
import {drone,rotors} from '../watch-remaster/models';
import {animateCrew,crew,vehicle} from './fleet';
import {depth,projection} from './projection';
import {equipment,perimeter,pool,radial,structure} from './yard';
import {weathering,makeBeam,gasSource} from './finish';
import {concrete,storm} from './weather';

type Frame={x:number;y:number;w:number;h:number;pixelsX:number;pixelsY:number;
  moving:boolean;intro:number;events:readonly ProjectileFeedback[];flash:boolean;dt:number;lighting:boolean;reduced:boolean;particles:number;low:boolean};
type Point={x:number;y:number};
function shade(root:T.Object3D){
  root.traverse(child=>{
    if(child instanceof T.Mesh&&!child.material.transparent){
      child.castShadow=true;child.receiveShadow=true;
    }
  });
}
function obscure(root:T.Object3D,fade:boolean){
  root.traverse(child=>{
    if(child instanceof T.Mesh||child instanceof T.Sprite){
      child.material.transparent=fade||child instanceof T.Sprite;
      child.material.opacity=fade?.23:child instanceof T.Sprite?.75:1;
      child.material.depthWrite=!child.material.transparent;
    }
  });
}

export function createGate(canvas:HTMLCanvasElement,state:State,image:HTMLImageElement){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
  if(!gl||gl.isContextLost())return;
  // Texture uploads in a previous run can leave pixel unpack flags enabled.
  // Three's initial 3D placeholder texture needs the WebGL2 defaults.
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:false,antialias:true});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(22,1,10,8500);
  const stage=state.stage;
  const lightProfile=stageActorLight(stage.id);
  const night=stage.stageNumber===1||stage.theme==='deep_excavation'||stage.theme==='datacenter'||stage.theme==='curing_chamber';
  const rain=stage.stageNumber===1||stage.theme==='deep_excavation';
  const map=concrete(scene,image,rain),lightMap=radial();
  const crane=perimeter(scene,lightMap),weather=storm(scene);
  const finish=weathering();
  const machines=machinery(scene,lightMap);
  const gas:ReturnType<typeof gasSource>[]=[];
  const visor=makeBeam(scene,0x9fefff);
  const down=new T.Vector3(0,-1,0),direction=new T.Vector3();
  visor.scale.set(58,206,58);
  const fog=new T.FogExp2(night?0x1d394d:0x7e90a0,.00025);
  scene.fog=fog;
  const key=new T.DirectionalLight(stage.stageNumber===1?0xffe1b7:lightProfile?.color??0xffe1b7,night?1.54:1.88);
  const center=new T.Object3D();center.position.set(700,0,depth(450));
  key.position.set(-240,1250,110);key.target=center;
  key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-1100,right:1100,top:1100,bottom:-1100,near:100,far:3400});
  key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(1536,1536);
  key.shadow.bias=-.00045;key.shadow.normalBias=1.6;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  const rim=new T.DirectionalLight(0x76ceff,2.45);rim.position.set(3,1,-5);
  const fill=new T.HemisphereLight(0xd0e6ff,0x847366,night?.98:1.08);
  const beam=new T.SpotLight(0xa6edff,0,470,.52,.9,1.8);
  const glint=new T.PointLight(0x64deff,0,165,1.8);
  scene.add(key,center,rim,fill,beam,beam.target,glint);
  const terrain=(state.terrain??[]).map(o=>{
    const model=structure(o);scene.add(model);shade(model);finish.apply(model);
    const shadow=pool(scene,lightMap,0,o.width*2.3,depth(o.height)*2.3,.86);
    shadow.position.set(model.position.x,1,model.position.z);
    return {model,shadow};
  });
  const fixtures=state.interactiveHazards.filter(o=>o.type==='floodlight_tower'||o.type==='explosive_barrel'||o.type==='electric_transformer').map(o=>{
    const lamp=o.type==='floodlight_tower';
    const model=o.type==='electric_transformer'?plant('transformer').root:equipment(lamp,lightMap);finish.apply(model);model.position.set(o.x,0,depth(o.y));scene.add(model);shade(model);
    const shadow=pool(scene,lightMap,0,82,80,.92);shadow.position.set(o.x,1,depth(o.y));
    const light=lamp?new T.PointLight(0xffc077,0,345,1.65):undefined;
    if(light){light.position.set(o.x,97,depth(o.y)+62);scene.add(light)}
    const shaft=lamp?makeBeam(scene,0xffb85d):undefined;
    if(shaft){
      shaft.position.set(o.x,61,depth(o.y)+6);
      shaft.scale.set(91,163,91);shaft.rotation.x=-1.18;
    }
    return {model,shadow,light,shaft,o};
  });
  const rotor=rotors(scene),drones=Array.from({length:3},(_,i)=>{
    const model=drone(false,true,i);
    model.scale.setScalar(23);scene.add(model);shade(model);return model;
  });
  const hero=operator(scene,state.characterId);
  shade(hero.root);
  const contact=impacts(scene);
  let previousHp=state.player.hp;
  const heroShadow=pool(scene,lightMap,0,90,86,.92);
  const halo=pool(scene,lightMap,0x1adfff,142,145,.42);
  const circle=new T.Mesh(new T.RingGeometry(23,24.5,56),new T.MeshBasicMaterial({color:0x60faff,transparent:true,opacity:.95}));
  circle.rotation.x=-Math.PI/2;scene.add(circle);
  const ripple= circle.clone();ripple.material=circle.material.clone();scene.add(ripple);
  const people:ReturnType<typeof newPerson>[]=[],fleet:ReturnType<typeof newVehicle>[]=[];
  function newPerson(){
    const rig=crew();shade(rig.root);scene.add(rig.root);
    return {rig,person:undefined as Point|undefined,shadow:pool(scene,lightMap,0,63,65,.94),step:0};
  }
  function newVehicle(boss:boolean){
    const rig=vehicle(boss);shade(rig.root);scene.add(rig.root);finish.apply(rig.root);
    const beams=[-1,1].map(s=>{
      const light=makeBeam(rig.root,0xffebb8);
      light.position.set(25*s,32,52);light.rotation.x=-1.3;
      light.scale.set(32,147,32);return light;
    });
    return {boss,rig,beams,shadow:pool(scene,lightMap,0,127,164,.95),
      flash:pool(scene,lightMap,0xff4818,190,260,.42),spin:0,used:false,id:'',kick:0};
  }
  const positions=new WeakMap<Point,Point>();
  function travel(o:Point){
    const prev=positions.get(o);
    positions.set(o,{x:o.x,y:o.y});
    const dx=prev?o.x-prev.x:0,dz=prev?depth(o.y-prev.y):0;
    return {distance:Math.hypot(dx,dz),angle:Math.atan2(dx,dz)};
  }
  let rendered=false,lastWalk=0,lastCamera='';
  const cameraKey=(f:Frame)=>[f.x,f.y,f.w,f.h,f.lighting,f.low].join(',');
  function draw(f:Frame){
    if(gl!.isContextLost())return false;
    const p=state.player,live=state.phase==='playing',dt=live?f.dt:0;
    const t=f.reduced?0:state.gameTime;
    const scale=Math.min(1,Math.sqrt((f.low?1050000:2150000)/(f.pixelsX*f.pixelsY)));
    const w=Math.round(f.pixelsX*scale),h=Math.round(f.pixelsY*scale);
    if(rendered&&!live&&canvas.width===w&&canvas.height===h&&lastCamera===cameraKey(f))return true;
    lastCamera=cameraKey(f);
    if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
    const optics=projection(f.pixelsX,f.pixelsY,f.intro),distance=optics.distance*f.h;
    const pitch=optics.pitch;
    const cx=f.x+f.w/2,cz=depth(f.y+f.h/2);
    camera.position.set(cx,distance*pitch,cz+distance*Math.sqrt(1-pitch*pitch));
    camera.lookAt(cx,0,cz);
    fog.density=.26/distance;
    camera.fov=optics.fov;camera.aspect=f.w/f.h;
    camera.updateProjectionMatrix();
    renderer.shadowMap.autoUpdate=!f.low&&f.lighting;
    key.castShadow=f.lighting&&!f.low;
    crane(t);weather(t,rain&&!f.reduced?f.particles:0);
    const hunter=state.activePerks.hunter_swarm>0;
    drones.forEach((model,i)=>{
      model.visible=state.droneAngle!==undefined&&i<(hunter?3:state.activePerks.safety_drone>0?1:0);
      if(!model.visible)return;
      const aim=droneEmissionOrigin(p,state.droneAngle!,hunter,i);
      // Lift along the camera ray so the visible emitter matches the simulation.
      model.position.set(aim.x,0,depth(aim.y)).lerp(camera.position,47/camera.position.y);
      model.rotation.set(.08,Math.atan2(aim.x-p.x,aim.y-p.y),Math.sin(t*4)*.06);
    });
    rotor(drones,t);
    const fast=!!p.isDashing;
    const launch=f.events.find(e=>e.phase==='launch'&&e.kind!=='drone_laser'&&e.kind!=='hunter_beam'&&Number.isFinite(e.angle));
    const shot=launch?Math.atan2(Math.cos(launch.angle),depth(Math.sin(launch.angle))):undefined;
    const bearing=hero.update(p.x,depth(p.y),t,dt,p.dashDuration??0,shot,p.hp<previousHp,f.reduced,state.directorShoutTimer>0);
    previousHp=p.hp;
    contact(f.events,dt,f.reduced?0:f.particles,!f.reduced&&f.flash&&f.lighting);
    heroShadow.position.set(p.x,1,depth(p.y));
    circle.position.set(p.x,2,depth(p.y));
    halo.position.copy(heroShadow.position);halo.material.opacity=fast?.92:.32;
    circle.material.color.setHex(p.invincibleTime>0&&!fast?0xff9160:0x65fff9);
    const stride=f.moving||fast;
    if(stride&&t-lastWalk>.24){
      lastWalk=t;ripple.position.copy(circle.position);
    }
    const age=(t-lastWalk)/.38;
    ripple.visible=lastWalk>0&&age<1&&f.particles>0&&!f.reduced;
    ripple.scale.setScalar(.64+age*1.04);ripple.material.opacity=(1-age)*.52;
    beam.position.set(p.x,69,depth(p.y));
    beam.target.position.set(p.x+Math.sin(bearing)*180,0,depth(p.y)+Math.cos(bearing)*180);
    beam.intensity=f.lighting?19500:0;
    visor.visible=f.lighting&&night&&!fast;
    visor.position.copy(beam.position);
    visor.quaternion.setFromUnitVectors(down,direction.subVectors(beam.target.position,beam.position).normalize());
    glint.position.set(p.x+30,78,depth(p.y)+42);glint.intensity=f.lighting?(fast?8000:2800):0;
    terrain.forEach(({model,shadow},i)=>{
      const o=state.terrain?.[i];
      if(!o){model.visible=shadow.visible=false;return}
      model.visible=shadow.visible=o.hp>0;
      obscure(model,p.x>o.x-20&&p.x<o.x+o.width+20&&p.y>o.y-92&&p.y<o.y+o.height);
    });
    fixtures.forEach(({model,shadow,light,shaft,o})=>{
      model.visible=shadow.visible=o.state!=='destroyed';
      if(light)light.intensity=f.lighting&&o.state==='active'?12500:0;
      if(shaft)shaft.visible=f.lighting&&o.state==='active';
      obscure(model,Math.abs(p.x-o.x)<40&&p.y>o.y-66&&p.y<o.y+20);
    });
    let count=0,leaks=0;
    function pedestrian(o:Point,safe:boolean){
      const a=people[count]??(people[count]=newPerson());count++;
      const {rig,shadow}=a,delta=travel(o);
      rig.root.visible=shadow.visible=true;
      rig.root.position.set(o.x,0,depth(o.y));shadow.position.set(o.x,1,depth(o.y));
      const angle=delta.distance>.01?delta.angle:Math.atan2(p.x-o.x,depth(p.y-o.y));
      if(a.person!==o){a.person=o;rig.root.rotation.y=angle;a.step=0}
      else if(delta.distance>.01)rig.root.rotation.y=turnTo(rig.root.rotation.y,angle,13,dt);
      a.step+=delta.distance*.093;
      animateCrew(rig,a.step,safe,delta.distance>.01);
    }
    for(const a of fleet)a.used=false;
    machines.reset();
    for(const o of state.hazards){
      const kind=equipmentKind(o);
      if(kind){
        const delta=travel(o);
        machines.draw(o,kind,delta.angle,delta.distance,dt,t,f.reduced,f.events);
      }
      if(o.type==='UNHELMETED')pedestrian(o,false);
      if(o.type==='GAS_LEAK'){
        const leak=gas[leaks]??(gas[leaks]=gasSource(scene,lightMap));leaks++;
        leak.bottle.visible=leak.head.visible=!kind;
        leak.root.visible=true;leak.root.position.set(o.x,0,depth(o.y));
        leak.vapor.forEach((cloud,i)=>{
          const age=(t*.54+i/9)%1,angle=i*2.4+age;
          cloud.position.set(Math.sin(angle)*age*o.radius,36+age*25,Math.cos(angle)*age*o.radius);
          cloud.scale.setScalar(24+age*o.radius*1.5);cloud.material.opacity=.61*(1-age);
          cloud.visible=f.particles>0;
        });
      }
      if(kind||o.type!=='RUNAWAY_CART')continue;
      const boss=!!o.isStageBoss;
      let a=fleet.find(v=>!v.used&&v.boss===boss);
      if(!a){a=newVehicle(boss);fleet.push(a)}
      a.used=true;
      const {rig,shadow,flash}=a,delta=travel(o),motion=o.motion;
      const active=motion?.phase==='warning'||motion?.phase==='charge';
      const size=boss?1.18:.59;
      for(const shaft of a.beams)shaft.visible=f.lighting;
      const obscuring=Math.abs(p.x-o.x)<60*size&&p.y<o.y+31*size&&p.y>o.y-120*size;
      obscure(rig.cab,obscuring);
      for(const wheel of rig.wheels)obscure(wheel,obscuring);
      rig.root.visible=shadow.visible=true;
      rig.root.scale.setScalar(size);
      rig.root.position.set(o.x,0,depth(o.y));
      const heading=active?Math.atan2(motion.directionX,depth(motion.directionY)):
        delta.distance>.01?delta.angle:Math.atan2(p.x-o.x,depth(p.y-o.y));
      if(a.id!==o.id){a.id=o.id;rig.root.rotation.y=heading;a.kick=0}
      else rig.root.rotation.y=turnTo(rig.root.rotation.y,heading,active?28:10,dt);
      const impact=f.events.find(e=>e.phase==='impact'&&e.targetId===o.id);
      a.kick=impact&&!f.reduced?(impact.critical?.085:.038):a.kick*Math.exp(-dt*16);
      rig.cab.position.y=-a.kick*19;rig.cab.rotation.z=a.kick;
      shadow.rotation.z=rig.root.rotation.y;shadow.scale.setScalar(size);
      shadow.position.set(o.x,1,depth(o.y));
      flash.position.copy(shadow.position);flash.visible=active&&f.lighting;
      flash.material.opacity=.41+.24*Math.sin(t*14);flash.scale.setScalar(size);
      a.spin+=delta.distance/(13*size);
      for(const wheel of rig.wheels)wheel.rotation.x=a.spin;
      rig.cab.rotation.x=f.reduced?0:motion?.phase==='charge'?-.06:motion?.phase==='warning'?.05*Math.sin(t*22):.01*Math.sin(t*8);
      rig.beacon.material.color.setScalar(active?1.6+.6*Math.sin(t*14):.65);
      if((o.hitFlashTimer??0)>0&&!f.reduced&&f.flash)flash.visible=f.lighting;
    }
    for(let i=leaks;i<gas.length;i++)gas[i]!.root.visible=false;
    for(const o of state.resolvedWorkers??[])pedestrian(o,true);
    for(let i=count;i<people.length;i++)people[i]!.rig.root.visible=people[i]!.shadow.visible=false;
    for(const a of fleet)if(!a.used)a.rig.root.visible=a.shadow.visible=a.flash.visible=false;
    map.film?.update(renderer,camera,f.lighting&&!f.low,t);
    renderer.render(scene,camera);
    rendered=true;
    return true;
  }
  return {draw,projection,dispose(){
    const resources=new Set<T.Material|T.BufferGeometry>();
    scene.traverse(o=>{
      if(o instanceof T.InstancedMesh)o.dispose();
      if(o instanceof T.Mesh||o instanceof T.Line||o instanceof T.Sprite){
        if(!(o instanceof T.Sprite))resources.add(o.geometry);
        resources.add(o.material);
      }
    });
    for(const r of resources)r.dispose();
    key.shadow.dispose();map.dispose();lightMap.dispose();finish.dispose();renderer.dispose();
  }};
}
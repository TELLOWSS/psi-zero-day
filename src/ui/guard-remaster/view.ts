import * as T from 'three';
import {batteries,type Breakwater,type Hostile,type Vec,type Enemy} from '../../engine/guard-breakwater';
import {aqua,hot,gold,harbor,paint} from './Harbor';
import type {Art} from './Surfaces';
export {loadArt} from './Surfaces';
import {emplacement,unit,ferry} from './Machines';

export function battlefield(canvas:HTMLCanvasElement,g:Breakwater,reduced:boolean,art:Art){
  const gl=new T.WebGLRenderer({canvas,antialias:canvas.clientWidth>900,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.5,140);
  const horizon=new T.Color(0x4c6077);
  const mist=new T.Fog(horizon,80,130);
  scene.fog=mist;
  const hemi=new T.HemisphereLight(0xb2d7ff,0x5e7288,1.19),sun=new T.DirectionalLight(0xffcb90,2.43);
  sun.position.set(-11,13,6);
  const rim=new T.DirectionalLight(0x6ecaff,2.41);rim.position.set(4,5,-8);
  const generator=new T.PointLight(aqua,18,7);generator.position.set(11,2,0);
  scene.add(hemi,sun,rim,generator);
  const chase=new T.PerspectiveCamera(46,1,.1,130),look=new T.Vector3(4,1,0);
  let close=false,lift=0,previous=0,scale=1,lag=0;
  const line=new T.BufferGeometry();
  const links=new T.BufferAttribute(new Float32Array(3*33),3);
  line.setAttribute('position',links);
  const grid=new T.Line(line,new T.LineDashedMaterial({color:aqua,transparent:true,opacity:.83,dashSize:.37,gapSize:.16}));
  grid.frustumCulled=false;scene.add(grid);
  const environment=harbor(scene,g,art),boat=ferry();scene.add(boat);
  const pixels=new Uint8Array(48*48*4);
  for(let i=0;i<48*48;i++){
    const d=Math.hypot(i%48-23.5,Math.floor(i/48)-23.5)/24;
    pixels.set([255,255,255,255*Math.max(0,1-d)**2],i*4);
  }
  const texture=new T.DataTexture(pixels,48,48);texture.magFilter=T.LinearFilter;texture.needsUpdate=true;
  function glow(c:number,size:number){
    const obj=new T.Sprite(new T.SpriteMaterial({map:texture,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    obj.scale.setScalar(size);scene.add(obj);return obj;
  }
  for(const p of [...g.map.paths.map(r=>r[0]!),{x:11,z:0}]){
    const o=glow(p.x>0?aqua:hot,p.x>0?3.4:3.9);o.position.set(p.x,1.71,p.z);
  }
  const energy=glow(aqua,1.34);
  const glints=g.pads.map(p=>{
    const sprite=glow(0x34c8ff,3.8);
    sprite.position.set(p.x,-.48,p.z+1.26);
    return sprite;
  });
  function circle(c:number,w=.06){
    const o=new T.Mesh(new T.RingGeometry(1-w,1,72),new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,side:T.DoubleSide}));
    o.rotation.x=-Math.PI/2;scene.add(o);return o;
  }
  function shadow(size:number){
    const o=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({map:texture,color:0x020715,transparent:true,depthWrite:false}));
    o.rotation.x=-Math.PI/2;scene.add(o);return o;
  }
  for(const p of [...g.pads,...g.map.paths.map(path=>path[0]!),{x:11,z:0}]){
    shadow(6.7).position.set(p.x+.18,-.698,p.z+.14);
  }
  const guns=batteries.map(k=>({key:k,...emplacement(k)}));
  const towers=g.pads.map(p=>{
    const models=guns.map(a=>{
      const model=a.root.clone();model.scale.set(1.19,1.08,1.19);model.position.set(p.x,0,p.z);scene.add(model);return model;
    });
    const c=circle(aqua,.074);c.position.set(p.x,.412,p.z);c.scale.setScalar(1.16);
    const bulb=glow(aqua,2.4);bulb.position.set(p.x,1.43,p.z);
    return {models,c,bulb};
  });
  const optics=glow(0xff5a1a,3.3);
  const reach=circle(aqua,.011),wash=circle(aqua,1);wash.material.opacity=.064;
  const kinds:Enemy[]=['titan','scout','swarm','veil','carrier','armor'];
  const models=kinds.map(unit);
  const pool=Array.from({length:30},()=>{
    const body=models.map(source=>{
      const copy=source.clone();scene.add(copy);return copy;
    });
    const marker=circle(hot,.095),health=new T.Group();scene.add(health);
    function bar(c:number,z:number){
      const m=new T.Mesh(new T.PlaneGeometry(1,.096),new T.MeshBasicMaterial({color:c,depthTest:false,transparent:true}));
      m.renderOrder=20+z;m.position.z=z*.005;health.add(m);return m;
    }
    bar(0x260d11,0);
    const fill=bar(hot,1);
    return {body,marker,health,fill,foot:shadow(1.94),lamp:glow(hot,1.52)};
  });
  const rotors=new T.InstancedMesh(new T.BoxGeometry(.377,.026,.049),
    new T.MeshPhongMaterial({color:0xafbcc9,shininess:48}),pool.length*8);
  rotors.frustumCulled=false;scene.add(rotors);
  const blade=new T.Object3D();
  // Fixed pools keep cadence stable even while lightning chains and a salvo overlap.
  const flash=new T.PointLight(0xff7032,0,5);
  scene.add(flash);
  const effects=Array.from({length:40},()=>{
    const path=new T.BufferGeometry(),v=new T.BufferAttribute(new Float32Array(27),3);
    path.setAttribute('position',v);
    const bolt=new T.Line(path,new T.LineBasicMaterial({transparent:true,depthWrite:false,color:aqua}));
    const beam=new T.Mesh(new T.CylinderGeometry(.043,.027,1,6),new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:gold}));
    bolt.frustumCulled=false;scene.add(bolt,beam);
    return {bolt,beam,v,ring:circle(aqua),flare:glow(aqua,3)};
  });
  const bits=new T.InstancedMesh(new T.BoxGeometry(.09,.12,.07),new T.MeshBasicMaterial({color:0xffcf76}),550);
  bits.frustumCulled=false;scene.add(bits);
  const rainfall=new T.BufferGeometry(),drops=new T.BufferAttribute(new Float32Array(6*580),3);
  rainfall.setAttribute('position',drops);
  const rain=new T.LineSegments(rainfall,new T.LineBasicMaterial({color:0xbeeaff,transparent:true,depthWrite:false,opacity:.24}));
  rain.frustumCulled=false;scene.add(rain);
  const wake=[glow(0xafffff,2),glow(0xafffff,2)];
  const a=new T.Vector3(),b=new T.Vector3(),axis=new T.Vector3(0,1,0),debris=new T.Object3D();
  scene.traverse(obj=>{
    if(obj instanceof T.Mesh && obj.material instanceof T.MeshPhongMaterial && !obj.material.map){
      const m=obj.material;
      m.flatShading=false;m.map=art.armor;m.color.setScalar(1.82);
      m.specular.setHex(0x73919e);m.shininess=46;
      if(!reduced){m.bumpMap=art.armor;m.bumpScale=.026}
    }
  });
  let width=0,height=0,vertical=false;
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h||w===width&&h===height)return;
    width=w;height=h;
    chase.aspect=w/h;chase.fov=w<h?62:51;chase.updateProjectionMatrix();
    const band=w<h?.434:.416;
    const crop=Math.min(1,band*w/(h*2.4));
    art.sky.repeat.set(crop,band);
    art.sky.offset.set((1-crop)*.69,.005);
    gl.setPixelRatio(scale*Math.min(window.devicePixelRatio,1.8,Math.sqrt(2050000/(w*h))));
    gl.setSize(w,h,false);vertical=w/h<.97;
    const half=Math.max(vertical?14.65:7.6,(vertical?8.25:14.6)*h/w);
    camera.top=half;camera.bottom=-half;camera.left=-half*w/h;camera.right=half*w/h;
    camera.position.set(vertical?20:0,vertical?40:29,vertical?0:22);
    camera.lookAt(0,.55,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function project(p:Vec,y=.48){
    a.set(p.x,y,p.z).project(camera);
    return {left:(50+50*a.x)+'%',top:(50-50*a.y)+'%'};
  }
  function draw(time:number,selected:number,track=false){
    const dt=time-previous;previous=time;
    if(dt>.061)lag++;else lag=Math.max(0,lag-.3);
    if(lag>32&&scale>.8){scale=.8;lag=0;width=0}
    resize();
    const t=reduced?0:time;
    mist.near=track?8:80;mist.far=track?28:130;
    scene.background=track?art.sky:horizon;
    environment(t,track,camera,vertical);
    const active=g.pads[g.focus],focus=active&&g.powered(g.focus);
    grid.visible=energy.visible=!!focus;
    if(focus){
      for(let j=0;j<=32;j++){
        const u=j/32;
        links.setXYZ(j,11+(active.x-11)*u,.82+.35*Math.sin(u*Math.PI),active.z*u);
      }
      links.needsUpdate=true;
      if(!line.attributes.lineDistance)grid.computeLineDistances();
      const arclength=line.attributes.lineDistance!;
      for(let i=0;i<33;i++)arclength.setX(i,i*Math.hypot(active.x-11,active.z)/32-t*1.62);
      arclength.needsUpdate=true;
      const u=t*1.23%1;
      energy.position.set(11+(active.x-11)*u,.82+.35*Math.sin(u*Math.PI),active.z*u);
    }
    glints.forEach((s,i)=>s.material.opacity=.36+Math.cos(t*3+i)*.1);
    if(track){
      const lead=g.boss??g.enemies.reduce<Hostile|undefined>((best,d)=>!best||d.d>best.d?d:best,undefined);
      const point=lead??active??{x:9,z:0};
      const k=!close||reduced?1:1-Math.exp(-dt*3.9);
      look.lerp(a.set(point.x,lead?.kind==='titan'?1.53:1.23,point.z),k);
      // Lift the camera when a battery would hide the target along the sight line.
      let obstruction=0;
      for(const pad of g.pads){
        if(!pad.gun)continue;
        const dx=pad.x-look.x,dz=pad.z-look.z;
        const ahead=dx*.643+dz*.766,across=Math.abs(dx*.766-dz*.643);
        if(ahead>0&&ahead<6)obstruction=Math.max(obstruction,
          T.MathUtils.smoothstep(1.97-across,0,1.3)*(1-ahead/8));
      }
      lift+=(obstruction*3.8-lift)*k;
      const distance=vertical&&g.boss?1.46:lead&&!g.boss&&!vertical?.84:1;
      chase.position.set(look.x+4.62*distance,3.04+(vertical?.71:0)+lift,look.z+5.51*distance);
      chase.lookAt(look);
      chase.updateMatrixWorld();
    }
    close=track;
    boat.visible=g.phase!=='win';
    boat.position.set(8.55-g.boat*23,-.285+Math.sin(t*2.85)*.046,0);
    boat.rotation.x=Math.sin(t*2.1)*.065;
    wake.forEach((m,i)=>{
      m.visible=g.sailing;
      m.position.set(boat.position.x+1.63,-.43,i?.52:-.52);m.material.opacity=.61+.22*Math.sin(t*14);
    });
    towers.forEach(({models,c,bulb},i)=>{
      const p=g.pads[i]!,gun=p.gun;
      const focus=g.powered(i),warn=g.warning?.pad===i;
      const color=warn?hot:gun?.jam?0xff5a26:i===selected?0xffffff:focus?aqua:gold;
      c.visible=warn||focus||i===selected||!!gun?.jam;c.material.color.setHex(color);
      c.scale.setScalar(warn?1.34+.13*Math.sin(t*14):1.12);
      const coil=gun?.type==='arc';
      bulb.visible=warn||focus||!!gun?.jam||coil;bulb.material.color.setHex(coil&&!warn&&!gun.jam?aqua:color);
      bulb.position.y=coil?2.42:1.43;
      bulb.material.opacity=warn?.87:.44+.1*Math.sin(t*5);
      models.forEach((model,j)=>{
        model.visible=!!gun&&gun.type===batteries[j];if(!model.visible||!gun)return;
        const head=model.children[0]!;head.rotation.y=gun.yaw;
        const kick=Math.max(0,1-(g.time-gun.fire)*7);
        head.position.set(-Math.sin(gun.yaw)*kick*.21,0,-Math.cos(gun.yaw)*kick*.21);
        model.children[2]!.visible=gun.rank>1;model.children[3]!.visible=gun.rank>2;
      });
    });
    const p=g.pads[selected];
    for(const zone of [reach,wash]){
      zone.visible=!!p?.gun;
      if(p?.gun){zone.position.set(p.x,.23,p.z);zone.scale.setScalar(g.radius(p.gun));zone.material.color.setHex(paint[p.gun.type])}
    }
    optics.visible=false;rotors.count=0;
    pool.forEach(({body,marker,health,fill,foot,lamp},i)=>{
      const d=g.enemies[i];
      for(const model of body)model.visible=false;
      marker.visible=health.visible=foot.visible=lamp.visible=!!d&&d.hp>0;
      if(!d||d.hp<=0)return;
      const boss=d.kind==='titan',armor=d.kind==='armor',cloak=d.kind==='veil'&&!d.exposed;
      const size=boss?(track?2.08:1.8):d.kind==='swarm'?.58:armor?1.22:.87;
      const y=boss?(track?1.29:1.16):armor?.49:1.03+.13*Math.sin(t*4+d.id);
      const model=body[kinds.indexOf(d.kind)]!;
      model.visible=true;model.scale.setScalar(size*1.17);
      model.position.set(d.x,y,d.z);model.rotation.set(0,d.yaw,d.flash*.73);
      if(boss){
        optics.visible=true;
        optics.position.set(d.x+Math.sin(d.yaw)*size*.83,y+.1,d.z+Math.cos(d.yaw)*size*.83);
        optics.material.opacity=.8+.19*Math.cos(t*4);
      }
      if(boss)model.children.forEach((leg,j)=>{
        if(leg.name!=='leg')return;
        const stride=reduced||d.stun?0:g.time*5+j*Math.PI;
        leg.rotation.x=Math.sin(stride)*.31;
        leg.rotation.z=Math.sign(leg.position.x)*Math.max(0,Math.cos(stride)-.3)*(reduced||d.stun?0:.26);
      });
      if(d.kind==='carrier')model.getObjectByName('radar')!.rotation.y=d.stun?0:t*3;
      if(d.kind==='scout'||d.kind==='carrier'){
        model.updateMatrix();
        for(const s of [-1,1])for(const k of [-1,1])for(let j=0;j<2;j++){
          blade.position.set(s*.62,.19,k*.36);
          blade.rotation.y=(d.stun?0:s*k*t*24)+j*Math.PI/2;
          blade.updateMatrix();blade.matrix.premultiply(model.matrix);
          rotors.setMatrixAt(rotors.count++,blade.matrix);
        }
      }
      const c=d.stun?0xffffff:d.slow?0x7affbf:d.guarded?gold:cloak?0xed86ff:hot;
      marker.position.set(d.x,.213,d.z);marker.material.color.setHex(c);
      marker.scale.setScalar(size*.68);marker.material.opacity=.9;
      lamp.position.set(d.x,y+.22,d.z);lamp.material.color.setHex(d.flash?0xffffff:c);
      lamp.scale.setScalar((d.flash?2.8:1.35)*size);
      foot.position.set(d.x,.194,d.z);foot.scale.setScalar(size*1.53);
      health.position.set(d.x,y+size*(d.kind==='carrier'?1.48:armor?1.26:1),d.z);health.quaternion.copy(track?chase.quaternion:camera.quaternion);
      health.scale.setScalar(boss?2.6:1);health.visible=!boss;
      fill.scale.x=Math.max(0,d.hp/d.max);fill.position.x=(fill.scale.x-1)*.5;fill.material.color.setHex(c);
    });
    rotors.instanceMatrix.needsUpdate=true;
    let n=0;
    const cues=g.events.filter(e=>g.time-e.t<.72).slice(-effects.length);
    flash.intensity=0;
    effects.forEach(({bolt,beam,v,ring,flare},i)=>{
      bolt.visible=beam.visible=ring.visible=flare.visible=false;
      const e=cues[i];if(!e)return;
      const age=g.time-e.t,k=e.kind,boom=k==='blast'||k==='break'||k==='lost',ice=k==='frost';
      const color=boom||k==='jam'?0xff6122:k==='rail'||k==='mortar'?gold:ice?0x72ff94:aqua;
      if(!reduced&&age<.29&&(boom||e.from)){
        const intensity=(boom?22:7)*(1-age/.29);
        if(intensity>flash.intensity){
          flash.color.setHex(color);flash.position.set(e.x,1.67,e.z);
          flash.intensity=intensity;
        }
      }
      if(e.from&&age<.21){
        a.set(e.from.x,1.38,e.from.z);b.set(e.x,.93,e.z);
        if(k==='arc'||k==='mortar'){
          bolt.visible=true;bolt.material.opacity=1-age/.21;bolt.material.color.setHex(color);
          for(let j=0;j<=8;j++){
            const u=j/8,h=Math.sin(u*Math.PI);
            v.setXYZ(j,a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u+h*(k==='arc'?.42*Math.sin(7*j+i):2.3),a.z+(b.z-a.z)*u+(k==='arc'?h*.26*Math.cos(j*4+i):0));
          }
          v.needsUpdate=true;
        }else{
          beam.visible=true;beam.material.color.setHex(color);beam.material.opacity=1-age/.21;
          beam.position.copy(a).lerp(b,.5);beam.scale.y=a.distanceTo(b);
          beam.quaternion.setFromUnitVectors(axis,b.sub(a).normalize());
        }
      }
      if(k!=='rail'&&k!=='arc'){
        ring.visible=true;ring.position.set(e.x,.27,e.z);ring.material.color.setHex(color);
        ring.scale.setScalar(.15+Math.min(1,age*2.6)*(k==='stop'?15:k==='break'?5:ice?2.35:k==='mortar'?2:1.3));ring.material.opacity=1-age/.72;
      }
      flare.visible=age<.32;flare.position.set(e.x,1,e.z);flare.material.color.setHex(color);
      flare.scale.setScalar((k==='break'?10:boom?4.4:2.7)*(1-age/.32));
      if((boom||k==='mortar')&&!reduced)for(let j=0;j<(k==='break'?130:18)&&n<550;j++){
        const radius=age*(2+j%6),y=.55+age*(j%9)-age*age*13;
        if(y<0)continue;
        debris.position.set(e.x+Math.sin(j*2.4)*radius,y,e.z+Math.cos(j*2.4)*radius);
        debris.rotation.set(j,age*9,j*age);debris.updateMatrix();bits.setMatrixAt(n++,debris.matrix);
      }
    });
    bits.count=n;bits.instanceMatrix.needsUpdate=true;
    rain.visible=!reduced;
    for(let j=0;j<580;j++){
      const y=10-(j*3.246+t*(g.stage===2?2:13))%10,x=(j*13.377%36)-18+y*.26,z=(j*7.871%23)-12;
      drops.setXYZ(j*2,x,y,z);drops.setXYZ(j*2+1,x+.069,y+(g.stage===2?.07:.3),z);
    }
    drops.needsUpdate=true;
    gl.render(scene,track?chase:camera);
  }
  return {draw,project,dispose(){
    const geo=new Set<T.BufferGeometry>(),materials=new Set<T.Material>();
    scene.traverse(o=>{
      if(o instanceof T.Mesh||o instanceof T.Line||o instanceof T.Sprite){
        if(!(o instanceof T.Sprite))geo.add(o.geometry);
        materials.add(o.material);
      }
    });
    rotors.dispose();art.dispose();bits.dispose();texture.dispose();geo.forEach(m=>m.dispose());materials.forEach(m=>m.dispose());gl.dispose();
  }};
}

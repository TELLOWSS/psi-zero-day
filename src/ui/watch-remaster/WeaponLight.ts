import * as T from 'three';
import type {WestGate} from '../../engine/watch-remaster';
import {EvolutionCue} from './BattleDirection';

const tau=2*Math.PI;
const crewColor={player:0x30f0ff,kang_taesik:0xffbe39,yoon_sungho:0xff7340,
  lim_junho:0x37ffc7,lee_jaehoon:0xb294ff,safety_monitor:0x80efff};
const spectrum={split:0x20efff,shield:0xffa11e,boots:0xc062ff,storm:0x8864ff,
  nova:0xff47b0,aegis:0xffb627,salvo:0xff6526,stasis:0x41baff,repulse:0x30ffa0};
export const lightLimit=640;

// A single indexed batch. Expand each strip in view space, preserving world
// width and depth testing for both the player camera and deck reflections.
function strips(parent:T.Object3D){
  const geometry=new T.BufferGeometry(),tint=new T.Color();
  const n=lightLimit*4;
  const xyz=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
  const dir=new T.BufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);
  const rgba=new T.BufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);
  const index=new Uint16Array(lightLimit*6);
  for(let i=0;i<lightLimit;i++){
    const j=4*i;index.set([j,j+1,j+2,j+2,j+1,j+3],6*i);
  }
  geometry.setIndex(new T.BufferAttribute(index,1));
  geometry.setAttribute('position',xyz);geometry.setAttribute('axis',dir);geometry.setAttribute('tint',rgba);
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec4 axis;
      attribute vec4 tint;
      varying vec4 lightColor;
      varying float edge;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        vec3 d=mat3(modelViewMatrix)*axis.xyz;
        vec2 projected=d.xy*(-p.z)+d.z*p.xy;
        vec2 normal=vec2(-projected.y,projected.x)/max(length(projected),.0001);
        p.xy+=normal*axis.w;
        edge=sign(axis.w);
        lightColor=tint;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec4 lightColor;
      varying float edge;
      void main(){
        float falloff=max(0.,1.-abs(edge));
        float energy=falloff*falloff;
        float hot=energy*energy*energy;
        vec3 c=mix(lightColor.rgb,vec3(1.,.965,.85),hot*.72);
        gl_FragColor=vec4(c,energy*lightColor.a);
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  const mesh=new T.Mesh(geometry,material);
  mesh.name='SignalWatchFire';mesh.frustumCulled=false;mesh.visible=false;parent.add(mesh);
  let count=0,limit=lightLimit;
  function line(x:number,y:number,z:number,X:number,Y:number,Z:number,w:number,color:number,a:number,b=a,end=w){
    if(count>=limit||Math.max(a,b)<=.002)return;
    const dx=X-x,dy=Y-y,dz=Z-z;
    if(dx*dx+dy*dy+dz*dz<1e-8)return;
    tint.setHex(color);
    const j=count++*4;
    for(let i=0;i<4;i++){
      const tail=i>=2;
      xyz.setXYZ(j+i,tail?X:x,tail?Y:y,tail?Z:z);
      dir.setXYZW(j+i,dx,dy,dz,(i%2?1:-1)*(tail?end:w));
      rgba.setXYZW(j+i,tint.r,tint.g,tint.b,tail?b:a);
    }
  }
  return {line,begin(low:boolean){count=0;limit=low?180:lightLimit;mesh.visible=false},
    finish(){
      mesh.visible=count>0;geometry.setDrawRange(0,count*6);
      if(!count)return;
      for(const attr of [xyz,dir,rgba]){
        attr.clearUpdateRanges();attr.addUpdateRange(0,count*4*attr.itemSize);attr.needsUpdate=true;
      }
    }};
}

export function weaponLight(parent:T.Object3D,reduced:boolean){
  const batch=strips(parent),line=batch.line,evolution=new EvolutionCue();
  function sparks(x:number,y:number,z:number,u:number,color:number,count:number,size:number){
    if(u<0||u>=1)return;
    for(let i=0;i<count;i++){
      const a=i*2.4+x,d=size*(.45+.26*(i%4)),r=d*(1-(1-u)**2);
      const tail=r*(.5+.5*u),sx=Math.sin(a),sz=Math.cos(a),h=d*u*(1.15+.23*(i%3)-1.55*u);
      line(x+sx*tail,y+h*.72,z+sz*tail,x+sx*r,y+h,z+sz*r,.023,color,.08,(1-u)*.95,.059);
    }
  }
  function sweep(x:number,y:number,z:number,angle:number,length:number,r:number,width:number,color:number,power:number,steps:number,lift=0){
    let X=x+Math.cos(angle)*r,Z=z+Math.sin(angle)*r;
    for(let i=1;i<=steps;i++){
      const f=i/steps,b=angle-length*f,nx=x+r*Math.cos(b),nz=z+r*Math.sin(b);
      line(X,y+lift*(i-1)/steps,Z,nx,y+lift*f,nz,width,color,power*(1-f+1/steps),power*(1-f));
      X=nx;Z=nz;
    }
  }
  // Distinct forms use the already confirmed beam's actual endpoints. The
  // extra strips are presentation only; no additional strike targets are made.
  function evolvedBeam(form:keyof typeof spectrum,x:number,y:number,z:number,X:number,Y:number,Z:number,age:number,fade:number,low:boolean){
    const color=spectrum[form],dx=X-x,dz=Z-z,len=Math.max(.01,Math.hypot(dx,dz));
    const nx=-dz/len,nz=dx/len;
    if(form==='split'||form==='salvo'){
      const n=low?4:9;
      for(const side of [-1,1]){
        let px=x,py=y,pz=z;
        for(let i=1;i<=n;i++){
          const f=i/n,w=Math.sin(f*Math.PI)*(form==='split'?.55:.28)*side;
          const qx=x+dx*f+nx*w,qy=y+(Y-y)*f+(form==='salvo'?.27:.04)*Math.sin(f*Math.PI),qz=z+dz*f+nz*w;
          line(px,py,pz,qx,qy,qz,form==='salvo'?.16:.095,color,fade*.8,fade*.9);
          px=qx;py=qy;pz=qz;
        }
      }
    }else if(form==='storm'){
      let px=x,py=y,pz=z;const n=low?5:12;
      for(let i=1;i<=n;i++){
        const f=i/n,j=Math.sin(f*Math.PI)*Math.sin(i*19.19+age*36)*.48;
        const qx=x+dx*f+nx*j,qy=y+(Y-y)*f+j*.65,qz=z+dz*f+nz*j;
        line(px,py,pz,qx,qy,qz,.10,color,fade*.86);
        if(!low&&i%4===0)line(qx,qy,qz,qx+nx*j*1.8,qy+.18,qz+nz*j*1.8,.048,color,fade*.66,0);
        px=qx;py=qy;pz=qz;
      }
    }else if(form==='shield'||form==='aegis'){
      // Angular overlapping shield facets, rather than the usual spiral.
      const q=form==='aegis'?.63:.45;
      for(const side of [-1,1]){
        line(X-nx*q,Y-.2,Z-nz*q,X,Y+.42,Z,.095,color,fade*.88);
        line(X,Y+.42,Z,X+nx*q,Y-.2,Z+nz*q,.095,color,fade*.88);
        line(x+dx*.6+nx*side*q,y+(Y-y)*.6,z+dz*.6+nz*side*q,X,Y,Z,.078,color,fade*.42,fade);
      }
    }else if(form==='stasis'){
      const a=.12+age*1.5;
      for(const side of [-1,1]){
        line(X+nx*side*a,Y-.29,Z+nz*side*a,X,Y+.56,Z,.12,color,fade*.65);
        line(X,Y+.56,Z,X-nx*side*a,Y-.29,Z-nz*side*a,.12,color,fade*.78);
      }
      if(!low)sweep(X,Y-.25,Z,age*3,Math.PI*1.6,.45+age*1.6,.09,color,fade,12,.14);
    }else if(form==='repulse'||form==='nova'){
      const rr=(form==='nova'?.39:.26)+age*(form==='nova'?5.8:4.2);
      for(let i=0;i<(low?2:3);i++)sweep(X,Y-.22+i*.12,Z,i*tau/3+age*4,1.85,rr*(1-i*.14),.085,color,fade*.86,low?5:9,.06);
    }else{
      for(const side of [-1,1])line(x+nx*side*.22,y,z+nz*side*.22,X,Y,Z,.12,color,fade*.40,fade*.88,.075);
    }
  }
  // Expanding deck-level pressure front: hot crest, broad semi-transparent wake
  // and a broken trailing arc. Limit to a single major pulse per frame.
  function pressureWave(x:number,z:number,r:number,u:number,color:number,low:boolean){
    const n=low?12:28,fade=Math.max(0,1-u);
    for(let i=0;i<n;i++){
      const a=i*tau/n,b=(i+1)*tau/n;
      const sx=Math.cos(a),sz=Math.sin(a),ex=Math.cos(b),ez=Math.sin(b);
      line(x+r*sx,.18,z+r*sz,x+r*ex,.18,z+r*ez,low?.13:.23,color,fade*.85);
      if(!low){
        const inner=Math.max(.12,r-.34);
        line(x+inner*sx,.12,z+inner*sz,x+inner*ex,.12,z+inner*ez,.34,color,fade*.29);
        if(i%3===0)line(x+inner*sx,.25,z+inner*sz,x+r*sx,.40+fade*.35,z+r*sz,.072,color,fade*.22,fade*.68);
      }
    }
  }
  return (g:WestGate,origin:T.Vector3,low:boolean,hidden=false)=>{
    batch.begin(low);
    if(hidden||reduced||g.blade){batch.finish();return}
    const t=g.time,s=g.shift,p=g.player,form=s?.legend??g.final??g.combo;
    const base=form?spectrum[form]:g.research===2?0xffcc41:0x30eaff;
    const upgrade=evolution.sample(g);
    if(upgrade){
      const f=upgrade.progress,energy=Math.sin(Math.PI*f),r=.88+2.65*Math.abs(f-.44);
      const n=low?3:6;
      for(let i=0;i<n;i++){
        const a=i*tau/n+f*3.4;
        sweep(p.x,.17,p.z,a,tau/n*.92,r,.14,base,energy,low?5:10);
        if(!low)sweep(p.x,.22+f*.75,p.z,-a,-.94,r*.82,.087,base,energy,9,1.32);
        const x=p.x+r*Math.cos(a),z=p.z+r*Math.sin(a);
        line(x,.09,z,x,.47+energy*2.37,z,.18,base,energy,0,.02);
      }
      if(!low)sparks(p.x,1.15,p.z,(f-.38)*1.75,base,22,1.9);
    }
    let shots=0,pulses=0;
    for(let i=g.effects.length-1;i>=0&&shots<(low?3:8);i--){
      const e=g.effects[i]!,age=t-e.time;
      if(age<0||age>.32)continue;
      if((e.kind==='pulse'||e.kind==='research'||e.kind==='skill'||e.kind==='finish')&&pulses===0){
        const u=Math.max(0,Math.min(1,age/.32)),radius=.42+age*(form==='nova'?37:18);
        pressureWave(e.x,e.z,radius,u,base,low);pulses++;
      }
      if(e.kind!=='beam'&&e.kind!=='return')continue;
      shots++;
      const x=origin.x,y=origin.y,z=origin.z,X=e.x,Z=e.z;
      const Y=g.boss&&Math.hypot(X-g.boss.x,Z-g.boss.z)<.55?2.1:1.17;
      const color=e.kind==='return'?0xffa43b:base;
      if(!low)sparks(X,Y,Z,age/.29,color,form?9:5,form?1.08:.73);
      const fade=1-age/.18;
      if(fade<=0)continue;
      const width=e.kind==='return'?.32:form?.19:.13;
      line(x,y,z,X,Y,Z,width,color,.58*fade,.9*fade);
      const u=Math.min(1,age/.085),v=Math.max(0,u-.49);
      line(x+(X-x)*v,y+(Y-y)*v,z+(Z-z)*v,x+(X-x)*u,y+(Y-y)*u,z+(Z-z)*u,
        width*.36,color,.12,fade,width*1.42);
      if(shots===1){
        line(x-.56,y,z,x,y,z,.012,color,0,fade,.15);
        line(x+.56,y,z,x,y,z,.012,color,0,fade,.15);
        line(x,y+.4,z,x,y,z,.01,color,0,fade,.12);
      }
      if(form&&shots<=(low?1:2))evolvedBeam(form,x,y,z,X,Y,Z,age,fade,low);
    }
    if(s){
      const h=s.arsenal,rail=h.rails[0];
      if(rail){
        const u=(t-rail.time)/.32,dx=rail.to.x-rail.from.x,dz=rail.to.z-rail.from.z;
        const dist=Math.max(.01,Math.hypot(dx,dz)),color=rail.charged?0x58efff:0xff6520;
        for(const sign of [-1,1]){
          let x=rail.from.x,y=1.63,z=rail.from.z;
          const n=low?12:32;
          for(let j=1;j<=n;j++){
            const f=j/n,angle=tau*(f*2.5-u),r=Math.sin(f*Math.PI)*sign*(rail.charged?.51:.3);
            const d=r*Math.cos(angle),X=rail.from.x+dx*f-d*dz/dist,Y=1.63-.51*f+r*Math.sin(angle),Z=rail.from.z+dz*f+d*dx/dist;
            line(x,y,z,X,Y,Z,.119,color,.89*(1-u));x=X;y=Y;z=Z;
          }
        }
      }
      for(const r of h.rockets){
        const u=(t-r.time)/.54;
        let x=0,y=0,z=0;
        for(let j=0;j<=8;j++){
          const f=Math.max(0,u-j*.047),k=Math.sin(f*Math.PI)*r.side;
          const X=r.from.x+(r.to.x-r.from.x)*f+2.2*k,Y=1.52+1.44*Math.sin(f*Math.PI)-.32*f,Z=r.from.z+(r.to.z-r.from.z)*f+.65*k;
          if(j)line(x,y,z,X,Y,Z,.17,0xff8526,1-(j-1)/8,1-j/8);
          x=X;y=Y;z=Z;
        }
      }
      for(const b of s.blades){
        const angle=Math.atan2(b.z-p.z,b.x-p.x),r=Math.hypot(b.x-p.x,b.z-p.z);
        sweep(p.x,1.09,p.z,angle,s.legend==='shield'?1.43:.82,r,s.legend==='shield'?.23:.14,spectrum.shield,.9,low?5:12);
        if(!low&&s.legend==='shield')sweep(p.x,1.06,p.z,angle,1.17,r-.18,.08,0xffde66,.85,10,.31);
      }
      for(const f of h.bursts)sparks(f.x,.34,f.z,(t-f.time)/.53,f.color,low?5:17,f.size*.9);
      for(const f of s.fields){
        const u=(t-f.time)/.48;
        if(f.radius===4.7||u<0||u>1)continue;
        for(let i=0;i<4;i++)sweep(f.x,.26,f.z,t*5+i*tau/4,1.53,Math.sqrt(u)*f.radius,.16,spectrum.boots,1-u,low?4:8,.42);
      }
      for(let i=0;i<Math.min(s.arcs.length,low?4:16);i++){
        const {a,b,kind,start}=s.arcs[i]!,k=1-(t-start)/.21;
        line(a.x,1.24,a.z,b.x,1.22,b.z,.17,spectrum[kind],k*.38,k*.66);
        if(!low)sparks(b.x,1.22,b.z,1-k,spectrum[kind],5,.8);
      }
    }
    // Team colours occupy the lower half of the silhouette. Leave the upper
    // body, the aim line and the red floor warning readable at close range.
    const identity=crewColor[g.operator],running=p.moving,boost=g.dash>g.dodgePeriod-.16;
    const sin=Math.sin(p.yaw),cos=Math.cos(p.yaw);
    const charged=g.skillTime>0||g.charge>=100;
    const rim=charged?base:identity;
    for(let side=-1;side<=1;side+=2){
      const a=t*1.24+side*Math.PI/2;
      sweep(p.x,.11,p.z,a,1.08+.011*g.charge,.59,.074,rim,charged?.91:.53,low?4:8);
      if(g.guard||g.immune>0){
        sweep(p.x,.35,p.z,-a,2.5,.77,.092,identity,.79,low?6:13,.71);
      }
      const x=p.x+side*cos*.23,z=p.z-side*sin*.23;
      if(running||boost){
        const length=boost?2.4:.45+.17*Math.sin(16*t+side);
        line(x,.19,z,x-sin*length,.06,z-cos*length,boost?.17:.083,rim,boost?.96:.57,0,.021);
      }
      if(!low){
        // Pair of exhaust streaks follows the companion instead of the camera.
        const q=side*.19;
        line(origin.x+q,origin.y-.09,origin.z,origin.x+q-sin*.19,origin.y-.42,origin.z-cos*.19,
          .081,identity,.65,0,.012);
      }
    }
    let reactions=low?2:5;
    for(let j=g.effects.length-1;j>=0&&reactions;j--){
      const e=g.effects[j]!,u=(t-e.time)/.46;
      if(u<0||u>=1)continue;
      if(e.kind==='dash'){
        const dx=p.x-e.x,dz=p.z-e.z,inv=1/Math.max(.1,Math.hypot(dx,dz));
        for(let k=-1;k<=1;k++){
          const ox=k*dz*.33*inv,oz=-k*dx*.33*inv;
          line(e.x+ox,.3,e.z+oz,p.x+ox,.4+.28*(1-Math.abs(k)),p.z+oz,.032,identity,0,(1-u)*.9,.14);
        }
        sparks(e.x,.13,e.z,u,identity,low?3:10,.93);reactions--;
      }else if(e.kind==='break'||e.kind==='burst'||e.kind==='perfect'){
        const heavy=e.kind!=='burst',color=e.kind==='perfect'?0x48ffe1:heavy?0xff6a20:0xffad37;
        const size=heavy?2.1:1.16;
        sparks(e.x,.8,e.z,u,color,low?5:heavy?18:10,size);
        if(!low)for(let side=0;side<2;side++){
          sweep(e.x,.2+u*.14,e.z,t*3+side*Math.PI,2.62,size*(.44+u),.1,color,(1-u)**2,7,.22);
        }
        reactions--;
      }
    }
    let lights=low?4:12;
    for(const d of g.drones){
      if(!lights)break;
      if(d.hp<=0||(!d.heavy&&!d.aim&&!d.special&&!d.frozen&&d.hit<=0))continue;
      const x=d.x,z=d.z;
      const grounded=d.role==='armor'||d===s?.raider;
      const y=d.heavy?2.14:grounded?.44:d.special==='shard'?.38:1.16+.135*Math.sin(t*4+d.id);
      if(d.frozen||d.heavy){
        const color=d.frozen?0x55e8ff:g.weak>0&&!g.shields?0xffe033:0xff4720;
        const r=d.heavy?1.8:.7;
        for(let k=0;k<3;k++){
          const a=k*tau/3+(d.frozen?-t:t*1.5);
          sweep(x,d.frozen?y-.18:.25,z,a,1.57,r,.098,color,.82,low?4:9,d.frozen?.37:.04);
        }
      }
      if(d.aim&&!d.frozen){
        const a=Math.atan2(d.aim.z-z,d.aim.x-x),dx=Math.cos(a),dz=Math.sin(a);
        const color=d.special?0xff2055:0xff6320;
        for(const side of [-1,1]){
          const offset=side*(d.heavy?1.24:.42);
          const hx=x+dx*.4-dz*offset,hz=z+dz*.4+dx*offset;
          line(hx,y,hz,hx+dx*.7,y,hz+dz*.7,.16,color,.93,0,.015);
        }
      }
      if(d.hit>0&&!low)sparks(x,y,z,Math.max(.11,1-d.hit/.16),0xffce7c,4,.72);
      lights--;
    }
    batch.finish();
  };
}

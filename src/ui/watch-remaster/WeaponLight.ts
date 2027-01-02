import * as T from 'three';
import type {WestGate} from '../../engine/watch-remaster';
import {EvolutionCue} from './BattleDirection';

const tau=2*Math.PI;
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
    let shots=0;
    for(let i=g.effects.length-1;i>=0&&shots<(low?3:8);i--){
      const e=g.effects[i]!,age=t-e.time;
      if(age<0||age>.32)continue;
      if(e.kind==='pulse'||e.kind==='research'){
        const r=.42+age*(form==='nova'?37:18);
        for(let j=0;j<3;j++)sweep(e.x,.25,e.z,j*tau/3+age*4,2,r,.18,base,1-age/.32,low?5:12);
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
      if(low||!form)continue;
      const dx=X-x,dz=Z-z,len=Math.max(.01,Math.hypot(dx,dz));
      if(form==='storm'||form==='split'||form==='salvo'){
        let ax=x,ay=y,az=z;
        for(let j=1;j<=9;j++){
          const q=j/9,k=Math.sin(q*Math.PI),d=k*.35*Math.sin(17*j+e.time*23+age*19);
          const bx=x+dx*q-d*dz/len,bz=z+dz*q+d*dx/len,by=y+(Y-y)*q+d*.8;
          line(ax,ay,az,bx,by,bz,.073,color,fade*.85);ax=bx;ay=by;az=bz;
        }
      }else for(let j=0;j<2;j++)sweep(X,Y,Z,j*Math.PI+t*9,2.79,.28+age*4,.078,color,fade,7,.28);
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
    batch.finish();
  };
}

import * as T from 'three';
import type {WestGate} from '../../engine/watch-remaster';

// All arcs use the simulation's XZ angles. A slit in the wall is the safe route.
export function counterFx(scene:T.Scene,reduced:boolean){
  function arc(color:number,opacity:number){
    const mesh=new T.Mesh(new T.PlaneGeometry(1,1,96,1),new T.MeshBasicMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,color,opacity,blending:T.AdditiveBlending
    }));
    mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
    const points=mesh.geometry.attributes.position!;
    return (x:number,z:number,a:number,b:number,r:number,width:number,height:number,alpha=opacity)=>{
      mesh.visible=alpha>0;
      if(!mesh.visible)return;
      mesh.material.opacity=alpha;mesh.position.set(x,.115,z);
      for(let i=0;i<97;i++){
        const t=a+(b-a)*i/96,c=Math.cos(t),s=Math.sin(t);
        points.setXYZ(i,c*r,0,s*r);
        points.setXYZ(i+97,c*(r-width),height,s*(r-width));
      }
      points.needsUpdate=true;
    };
  }
  const wall=arc(0xff4a28,.56),edge=arc(0xffbf58,1),safe=arc(0x46ffbb,.25);
  const rails=[arc(0x70ffcc,1),arc(0x70ffcc,1)];
  const halo=arc(0x60faff,.8),echo=arc(0xe3ffff,1);
  const path=new T.BufferGeometry(),vertices=new T.BufferAttribute(new Float32Array(3*33),3);
  path.setAttribute('position',vertices);
  const bolt=new T.Line(path,new T.LineBasicMaterial({color:0x99fffd,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  bolt.frustumCulled=false;scene.add(bolt);
  return (g:WestGate)=>{
    const p=g.player,r=g.counter.ring,t=g.time;
    const visible=r&&!r.resolved;
    if(visible){
      const a=r.angle-r.gap,b=r.angle+r.gap;
      const radius=Math.max(.42,r.radius),front=Math.min(36,radius+10);
      safe(r.x,r.z,a,b,front,front-radius,0,.13);
      rails.forEach((line,i)=>{
        const at=i?a:b;
        line(r.x,r.z,at-.008,at+.008,front,front-radius,.04);
      });
      wall(r.x,r.z,b,a+Math.PI*2,radius,0,r.radius<0?.6:.41);
      edge(r.x,r.z,b,a+Math.PI*2,radius,Math.min(.44,radius),.035);
    }else{
      for(const hide of [wall,edge,safe,...rails])hide(0,0,0,0,0,0,0,0);
    }
    const end=2*Math.PI,time=g.counter.remaining(t),near=g.counter.danger(g);
    halo(p.x,p.z,-Math.PI/2,-Math.PI/2+end*(time?time/2.5:1),1.09,.12,.07,time?.9:near<.55&&!g.dash?.7:0);
    const cue=g.effects.find(e=>e.kind==='perfect');
    const age=cue?t-cue.time:1;
    echo(cue?.x??0,cue?.z??0,0,end,reduced?1.2:1+age*9,.17,.12,1-age*2.5);
    const hit=g.effects.find(e=>e.kind==='return'&&t-e.time<.32);
    bolt.visible=!!hit;
    if(hit?.from){
      const a=hit.from;
      for(let i=0;i<=32;i++){
        const u=i/32,j=Math.sin(u*Math.PI);
        vertices.setXYZ(i,a.x+(hit.x-a.x)*u+j*.16*Math.sin(i*17),
          1+u+j*(1.8+.31*Math.cos(i*13)),a.z+(hit.z-a.z)*u+j*.18*Math.sin(i*9));
      }
      vertices.needsUpdate=true;bolt.material.opacity=1-(t-hit.time)/.32;
    }
  };
}

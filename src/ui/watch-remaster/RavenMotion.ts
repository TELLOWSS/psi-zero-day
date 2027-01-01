import * as T from 'three';

// Two damped axes with a second, slower response at the free end.
export class Drape {
  private x=0;
  private z=0;
  private last=0;
  private vx=0;
  private vz=0;
  private wx=0;
  private wz=0;
  private initialized=false;
  side=0;
  lift=0;
  tip=0;
  tail=0;
  constructor(private stiffness:number){}
  step(x:number,z:number,yaw:number,dt:number,wind:number,reduced:boolean){
    if(!this.initialized||dt<=0||reduced){
      this.x=x;this.z=z;this.last=yaw;this.initialized=true;
      this.side=this.lift=this.tip=this.tail=this.wx=this.wz=this.vx=this.vz=0;return;
    }
    const diff=yaw-this.last,spin=Math.atan2(Math.sin(diff),Math.cos(diff));
    const dx=x-this.x,dz=z-this.z;
    this.x=x;this.z=z;this.last=yaw;
    const drag=(dx*Math.cos(yaw)-dz*Math.sin(yaw))/dt;
    const flow=(dx*Math.sin(yaw)+dz*Math.cos(yaw))/dt;
    const side=T.MathUtils.clamp(wind-.045*drag+.018*spin/dt,-.8,.8);
    const lift=T.MathUtils.clamp(flow*.065+Math.abs(side)*.31,0,.93);
    const n=Math.ceil(Math.min(.16,dt)*120),h=Math.min(.16,dt)/n;
    const k=this.stiffness,b=1.5*Math.sqrt(k);
    for(let i=0;i<n;i++){
      this.vx+=((side-this.side)*k-b*this.vx)*h;
      this.vz+=((lift-this.lift)*k-b*this.vz)*h;
      this.side+=this.vx*h;this.lift+=this.vz*h;
      this.wx+=((this.side-this.tip)*k*.65-b*.64*this.wx)*h;
      this.wz+=((this.lift-this.tail)*k*.65-b*.64*this.wz)*h;
      this.tip+=this.wx*h;this.tail+=this.wz*h;
    }
  }
}

// Relative morph targets are built once. Weight is zero at the scalp or belt.
export function drapeMesh(mesh:T.Mesh,length:number){
  const g=mesh.geometry,p=g.getAttribute('position');
  g.morphTargetsRelative=true;
  g.morphAttributes.position=[0,1,2,3].map(channel=>{
    const a=new T.BufferAttribute(new Float32Array(3*p.count),3);
    for(let i=0;i<p.count;i++){
      const v=T.MathUtils.clamp(-p.getY(i)/length,0,1);
      const weight=channel<2?v*(1-v)*.9:v*v*.53;
      const curl=1+.1*Math.cos(p.getX(i)*27);
      if(channel%2)a.setXYZ(i,0,weight*.52,-weight*curl);
      else a.setXYZ(i,weight*curl,0,0);
    }
    return a;
  });
  mesh.updateMorphTargets();
  return (m:Drape)=>{
    const w=mesh.morphTargetInfluences!;
    w[0]=m.side;w[1]=m.lift;w[2]=m.tip;w[3]=m.tail;
  };
}

import {Vector3,Vector4} from 'three';
import {ankleHeight} from './CrewMotion';

export class BootContact {
  readonly ankle=new Vector3();
  readonly print=new Vector4(0,0,0,0);
  readonly ripple=new Vector4(0,0,2,0);
  private planted=true;
  update(scale:number,yaw:number,dt:number,wet:boolean){
    const p=this.ankle;
    const clearance=Math.max(0,p.y/scale-ankleHeight);
    const x=p.x+Math.sin(yaw)*.05*scale,z=p.z+Math.cos(yaw)*.05*scale;
    this.print.set(x,z,Math.max(0,1-clearance/.14),scale);
    this.ripple.z+=dt;
    if(!wet)this.ripple.w=0;
    if(clearance>.028)this.planted=false;
    if(clearance<.005&&!this.planted){
      if(wet)this.ripple.set(x,z,0,1);
      this.planted=true;
    }
  }
}

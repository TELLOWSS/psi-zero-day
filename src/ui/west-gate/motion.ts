import {MathUtils} from 'three';

export const legLength=.405;
export const stepLength=1.94;
export function turnTo(from:number,to:number,rate:number,dt:number){
  return from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*(1-Math.exp(-rate*dt));
}

// Solve each ankle in the vertical travel plane. The planted foot travels
// backwards by the exact distance covered by the pelvis during stance.
export function stride(cycle:number,pace:number,height:number,tuck:number){
  const u=cycle-Math.floor(cycle);
  const stance=.36;
  const swing=Math.max(0,(u-stance)/(1-stance));
  const lift=Math.sin(swing*Math.PI);
  const z=pace*(u<stance?(stance/2-u)*stepLength:
    (swing-.5)*stance*stepLength-.16*Math.sin(swing*2*Math.PI));
  const y=Math.max(.12,height-.09-pace*lift*(.21+.11*Math.cos(Math.PI*swing))-.33*tuck);
  const bend=Math.acos(MathUtils.clamp(Math.hypot(z,y)/(2*legLength),0,1));
  const hip=-Math.atan2(z,y)-bend;
  return {hip,knee:2*bend,ankle:-hip-2*bend+.47*lift*pace+.48*tuck,planted:u<stance};
}

export class WestMotion {
  yaw=.38; aim=.38; cycle=0; pace=0; bank=0; recoil=0; hurt=0; aimTime=0;
  last?:{x:number;z:number};
  advance(x:number,z:number,dt:number,dash:boolean,shot:number|undefined,hit:boolean){
    const dx=x-(this.last?.x??x),dz=z-(this.last?.z??z);
    this.last={x,z};
    const distance=Math.min(32,Math.hypot(dx,dz));
    const moving=distance>.01;
    const target=moving?Math.atan2(dx,dz):this.yaw;
    const before=this.yaw;
    if(dt<=0)return;
    this.yaw=turnTo(this.yaw,target,dash?60:17,dt);
    this.bank=MathUtils.damp(this.bank,MathUtils.clamp((this.yaw-before)/dt*.026,-.26,.26),10,dt);
    this.pace=MathUtils.damp(this.pace,moving?1:0,moving?21:14,dt);
    if(!dash)this.cycle=(this.cycle+distance/(stepLength*48))%1;
    this.aimTime=Math.max(0,this.aimTime-dt);
    if(shot!==undefined){this.aimTime=.39;this.aim=shot;this.recoil=1}
    else this.recoil*=Math.exp(-dt*15);
    if(!this.aimTime)this.aim=this.yaw;
    if(!moving&&this.aimTime>0)this.yaw=turnTo(this.yaw,this.aim,9,dt);
    this.hurt=hit?1:this.hurt*Math.exp(-dt*9);
  }
}
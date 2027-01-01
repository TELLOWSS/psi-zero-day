// Local metres. Y is up and the operator faces +Z. The support foot
// travels backwards by exactly the distance covered during stance.
export const thighLength=.432,shinLength=.42,ankleHeight=.115;
export const strideLength=2.64,stance=.235;
const tau=2*Math.PI;
export function pelvisHeight(phase:number,blend:number,dash:number){
  return .93-blend*(.045+.032*Math.cos(2*tau*(phase-stance/2)))-.127*dash;
}

export function legPose(phase:number,blend:number,hipY:number,side:number,spread=0){
  const u=(phase+(side===1?.5:0))%1;
  const f=Math.max(0,(u-stance)/(1-stance));
  // Cubic swing with the same velocity as the planted foot at each end.
  const forward=strideLength*(stance/2-u+f*f*(3-2*f));
  const wave=Math.sin(Math.PI*f);
  const lift=wave*wave*(.255+.105*Math.sin(tau*f))*blend;
  const pitch=wave*wave*(.24+.57*Math.sin(tau*f))*blend;
  const z=forward*blend+(.058+spread)*side*(1-blend);
  const down=hipY-ankleHeight-lift;
  const d=Math.min(thighLength+shinLength,Math.hypot(z,down));
  const cosKnee=(d*d-thighLength**2-shinLength**2)/(2*thighLength*shinLength);
  const knee=Math.acos(Math.min(1,Math.max(-1,cosKnee)));
  const hip=Math.atan2(-z,down)-Math.atan2(shinLength*Math.sin(knee),thighLength+shinLength*Math.cos(knee));
  return {hip,knee,ankle:pitch-hip-knee,swing:Math.cos(tau*(u+.12))*blend};
}

export class CrewMotion {
  phase=0;
  blend=0;
  dash=0;
  private x=0;
  private z=0;
  private tracking=false;
  advance(x:number,z:number,scale:number,dt:number,moving:boolean,fast:boolean,brief:boolean){
    const distance=Math.hypot(x-this.x,z-this.z)/scale;
    const running=this.tracking&&!brief&&(moving||fast)&&dt>0&&distance>.00001;
    this.x=x;this.z=z;this.tracking=!brief;
    if(brief){this.phase=this.blend=this.dash=0;return}
    if(running)this.phase=(this.phase+Math.min(distance/strideLength,dt*3.35))%1;
    this.blend+=((running?1:0)-this.blend)*(1-Math.exp(-dt*22));
    this.dash+=((fast?1:0)-this.dash)*(1-Math.exp(-dt*29));
  }
}

// Torso reactions are additive. The foot solver retains the ground constraint.
export function reaction(hitAge:number,dodgeAge:number,turn:number,reduced=false){
  const hit=hitAge>=0&&hitAge<.44?Math.sin(Math.PI*hitAge/.44)*(1-hitAge/.44)**2*2:0;
  const brake=dodgeAge>.16&&dodgeAge<.4?Math.sin(Math.PI*(dodgeAge-.16)/.24):0;
  const lean=Math.max(-1,Math.min(1,turn/.9));
  const amount=reduced?0:1;
  return {hit:hit*amount,brake:brake*amount,lean:lean*amount};
}

import type {WestGate} from '../../engine/watch-remaster';

export const views=['auto','close','overhead','diagonal'] as const;
export type CameraMode=typeof views[number];
const key='psi.watch.remaster.camera';
export function restoreView():CameraMode{
  try{return views.find(id=>id===localStorage.getItem(key))??'auto'}catch{return 'auto'}
}
export function nextView(current:CameraMode){
  const mode=views[(views.indexOf(current)+1)%views.length]!;
  try{localStorage.setItem(key,mode)}catch{/* session only */}
  return mode;
}
// Rotate the input basis with the lens, including frames during a transition.
export function localDirection(x:number,z:number,yaw:number){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  return {x:x*c+z*s,z:z*c-x*s};
}
export class CameraRig{
  yaw=0;
  height=8;
  distance=7;
  lead=1;
  private pressure=0;
  update(g:WestGate,mode:CameraMode,dt:number,portrait:boolean,reduced:boolean,brief:boolean){
    const alert=g.strikes.some(s=>s.delay<1.6)||g.drones.some(d=>d.aim)||!!g.shift?.mark;
    const level=g.boss?1:alert||g.drones.length>=9?.76:g.drones.length>=5?.45:0;
    this.pressure=reduced?.55:Math.max(level,this.pressure-dt*.48);
    const adjust=reduced||brief?1:1-Math.exp(-dt*4.3);
    const h=mode==='overhead'?17.6:mode==='diagonal'?11.8:mode==='close'?4.5+(g.boss?2:0):
      (g.shift?6.1:5.1)+(g.boss?8.4:6.4)*this.pressure;
    const melee=g.blade&&mode==='auto'&&!reduced&&!brief
      ?1-Math.min(1,Math.max(0,(g.drones.reduce((r,d)=>d.hp>0?Math.min(r,Math.hypot(d.x-g.player.x,d.z-g.player.z)):r,10)-3.9)/4)):0;
    const range=mode==='overhead'?2.1:mode==='close'?5.05:mode==='diagonal'?9.8:g.boss?7.6:6.95;
    const offset=mode==='overhead'?.15:mode==='close'?2.4:mode==='diagonal'?.9:portrait?.85:1.6;
    this.yaw+=((mode==='diagonal'?.62:0)-this.yaw)*adjust;
    this.height+=(h+(Math.min(h,6.25)-h)*melee+(portrait?2.4:0)-this.height)*adjust;
    this.distance+=(range-1.55*melee-this.distance)*adjust;
    this.lead+=(offset-this.lead)*adjust;
  }
}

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
  shoulder=0;
  update(g:WestGate,mode:CameraMode,dt:number,portrait:boolean,reduced:boolean,brief:boolean){
    const alert=g.strikes.some(s=>s.delay<1.6)||g.drones.some(d=>d.aim)||!!g.shift?.mark;
    const level=g.boss?1:alert||g.drones.length>=9?.76:g.drones.length>=5?.45:0;
    this.pressure=reduced?.55:Math.max(level,this.pressure-dt*.48);
    const adjust=reduced||brief?1:1-Math.exp(-dt*4.3);
    const h=mode==='overhead'?17.6:mode==='diagonal'?11.8:mode==='close'?4.5+(g.boss?2:0):
      (g.shift?6.1:5.1)+(g.boss?8.4:6.4)*this.pressure;
    const blade=g.blade,focus=blade?.focus;
    const chase=blade&&!brief&&!reduced&&(mode==='auto'||mode==='close');
    this.shoulder+=((chase?1:0)-this.shoulder)*adjust;
    if(chase){
      const x=g.player.x-(focus?.x??g.player.x),z=g.player.z-(focus?.z??g.player.z);
      const distance=Math.hypot(x,z),wide=mode==='close'?0:Math.max(0,Math.min(1,(distance-3)/7));
      // A soft orbit leaves room for the blade on the right. Freeze the
      // bearing during aim and at overlap, when atan2 can flip by pi.
      if(distance>1.12&&!blade.winding&&(!g.player.moving||blade.closing)){
        const delta=Math.atan2(x,z)+(portrait?.22:.54)-this.yaw;
        const turn=Math.atan2(Math.sin(delta),Math.cos(delta));
        this.yaw+=Math.max(-dt*2.3,Math.min(dt*2.3,turn*adjust));
      }
      this.height+=((portrait?5.85:3.95)+1.85*wide-this.height)*adjust;
      this.distance+=((portrait?5.1:4.75)+.9*wide-this.distance)*adjust;
      this.lead+=((portrait?1.22:1.47)+wide*1.24-this.lead)*adjust;
      return;
    }
    const range=mode==='overhead'?2.1:mode==='close'?5.05:mode==='diagonal'?9.8:g.boss?7.6:6.95;
    const offset=mode==='overhead'?.15:mode==='close'?2.4:mode==='diagonal'?.9:portrait?.85:1.6;
    const delta=(mode==='diagonal'?.62:0)-this.yaw;
    this.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*adjust;
    this.height+=(h+(portrait?2.4:0)-this.height)*adjust;
    this.distance+=(range-this.distance)*adjust;
    this.lead+=(offset-this.lead)*adjust;
  }
}

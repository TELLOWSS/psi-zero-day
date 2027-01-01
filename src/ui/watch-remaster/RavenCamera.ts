import type {WestGate} from '../../engine/watch-remaster';
import type {CameraMode} from './camera';

// Maintain the input basis. Only travel during the invulnerability window.
export function ravenShot(g:WestGate,mode:CameraMode,reduced:boolean){
  const blade=g.blade;
  if(!blade||reduced||mode==='overhead')return 0;
  const age=g.time-blade.storm;
  if(age>=0&&age<1.08)return Math.sin(Math.PI*age/1.08)**2;
  const link=g.time-blade.crescent;
  return link>=0&&link<.5?.42*Math.sin(Math.PI*link/.5)**2:0;
}

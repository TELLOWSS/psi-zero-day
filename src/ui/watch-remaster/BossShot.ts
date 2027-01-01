import * as T from 'three';
import type {WestGate} from '../../engine/watch-remaster';

export function bossShot(camera:T.PerspectiveCamera){
  const normal=new T.Vector3(),orientation=new T.Quaternion();
  return (g:WestGate,progress:number)=>{
    const b=g.boss;
    if(!b)return 0;
    normal.copy(camera.position);orientation.copy(camera.quaternion);
    const back=T.MathUtils.smoothstep(progress,.62,1);
    const push=T.MathUtils.smoothstep(progress,0,.76);
    const lift=1.7*(1-T.MathUtils.smoothstep(progress,0,.45));
    const heading=Math.atan2(g.player.x-b.x,g.player.z-b.z);
    const angle=heading+.86-.61*push;
    const distance=(7.2-1.66*push)*(g.shift?(g.shift.final?1.14:.8):1);
    camera.position.set(b.x+distance*Math.sin(angle),1.04+push*.55+lift,b.z+distance*Math.cos(angle));
    camera.lookAt(b.x,2.41+lift,b.z);
    camera.position.lerp(normal,back);
    camera.quaternion.slerp(orientation,back);
    const fov=2*Math.atan(.58/Math.min(1,camera.aspect))*180/Math.PI;
    camera.fov=T.MathUtils.lerp(fov,camera.fov,back);
    camera.updateProjectionMatrix();
    return lift;
  };
}

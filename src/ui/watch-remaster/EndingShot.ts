import * as T from 'three';
import type {Point,WestGate} from '../../engine/watch-remaster';

export type Ending={kind:'finish';progress:number;origin:Point}|{kind:'report';progress:number};

// About a quarter second of physical time in the first second of the cut.
// This is purely the wreck's clock. The simulation remains at the kill tick.
export function wreckTime(u:number){
  return .33*u+.69*u**5;
}
export function portraitShot(camera:T.PerspectiveCamera,progress:number){
  const tall=camera.aspect<=1;
  const ease=T.MathUtils.smootherstep(progress,0,1);
  const distance=(tall?3.85:3.12)-ease*.51;
  camera.position.set(-.57+.48*ease,1.49+.06*ease,5+distance);
  camera.lookAt(0,1.38,5);
  camera.fov=tall?55:39;
  camera.updateProjectionMatrix();
  // Reserve the lower half or the left column for the existing report.
  camera.projectionMatrix.elements[tall?9:8]=tall?-.40:-.525;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  return distance;
}

export function wreckShot(parent:T.Group,model:T.Group,compact:boolean){
  const wreck=model.clone(),pose=new T.Object3D();
  // The clone uses the same geometry. Separate materials allow the next
  // commander to spawn unscathed even if this cut is interrupted.
  const surfaces:T.Material[]=[];
  wreck.traverse(o=>{
    if(o instanceof T.Mesh){
      o.material=o.material.clone();o.material.transparent=true;surfaces.push(o.material);
    }
  });
  const count=compact?19:39;
  const fragments=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshPhongMaterial({
    color:0xffffff,emissive:0x3c1603,specular:0xffbd81,shininess:58
  }),count);
  fragments.frustumCulled=false;
  const colors=[0xf7a138,0x526178,0x283242,0xffde94];
  for(let i=0;i<count;i++)fragments.setColorAt(i,new T.Color(colors[i%4]!));
  parent.add(wreck,fragments);
  return (g:WestGate,camera:T.PerspectiveCamera,origin:Point,u:number)=>{
    const t=wreckTime(u),{x,z}=origin;
    const yaw=Math.atan2(g.player.x-x,g.player.z-z);
    const angle=yaw-.69+.97*u;
    const distance=6.85-1.2*Math.sin(u*Math.PI)+2.6*u*u;
    camera.position.set(x+distance*Math.sin(angle),1.62+u*u*3,z+distance*Math.cos(angle));
    camera.lookAt(x,2.06-1.04*u*u,z);
    camera.fov=2*Math.atan(.56/Math.min(1,camera.aspect))*180/Math.PI;
    camera.updateProjectionMatrix();
    wreck.position.set(x-.55*t,Math.max(.67,2.14+.44*t-4.9*t*t),z+.2*t);
    wreck.rotation.set(.08+.91*t,yaw+t*.74,-1.67*t,'YXZ');
    wreck.scale.setScalar(g.shift?(g.shift.final?2.42:1.45):2.05);
    for(const mat of surfaces)mat.opacity=1-T.MathUtils.smoothstep(t,.31,.64);
    wreck.visible=t<.64;
    for(let i=0;i<count;i++){
      const a=i*2.4,range=(.25+t*(1.7+i%6*.68)),size=(.04+i%5*.021)*(1-T.MathUtils.smoothstep(u,.75,1));
      pose.position.set(x+Math.sin(a)*range,Math.max(.08,1.61+(i%7-2)*.18+t*(i%9*.55)-4.9*t*t),z+Math.cos(a)*range);
      pose.rotation.set(a+t*6,t*(4+i%11),-a-t*4);
      pose.scale.set(size*1.8,size*.49,size);
      pose.updateMatrix();fragments.setMatrixAt(i,pose.matrix);
    }
    fragments.instanceMatrix.needsUpdate=true;
    return distance;
  };
}

import {expect,it,vi} from 'vitest';
import {DirectionalLight,PerspectiveCamera,Scene,ShadowMaterial,Vector3,Mesh,type WebGLRenderer} from 'three';
import {yardLight} from '../src/ui/watch-remaster/YardLight';
import {harborShot} from '../src/ui/watch-remaster/HarborLens';
import {Parts} from '../src/ui/watch-remaster/parts';

it('keeps light geometry out of the cast shadow pass',()=>{
  const s=new Scene(),kit=new Parts();
  kit.box(0,1,0,1,1,1,0x225577);
  const plate=kit.build(s);
  kit.box(0,1,.5,1,.1,.1,0x88ffff);
  const beacon=kit.build(s,true);
  expect([plate.castShadow,plate.receiveShadow,beacon.castShadow]).toEqual([true,true,false]);
});
it.each([true,false])('releases the shadow map, with the ground and sun disabled together (compact %s)',compact=>{
  const scene=new Scene(),sun=new DirectionalLight();
  const gl={shadowMap:{enabled:false}} as WebGLRenderer;
  const rig=yardLight(gl,scene,sun,compact);
  expect(gl.shadowMap.enabled).toBe(true);
  expect(sun.shadow.mapSize.x).toEqual(compact?768:1536);
  const plane=scene.children.find(o=>o instanceof Mesh&&o.material instanceof ShadowMaterial)!;
  expect(plane.position.y).toBeLessThan(.01);
  expect(plane.receiveShadow).toBe(true);
  for(const value of [false,true,false]){
    rig.setEnabled(value);
    expect([sun.castShadow,plane.visible]).toEqual([value,value]);
  }
  const dispose=vi.spyOn(sun.shadow,'dispose');
  rig.dispose();expect(dispose).toHaveBeenCalledOnce();
});
it('keeps the hard hat inside the cinematic frame at full dolly',()=>{
  for(const aspect of [.45,.75,1,1.5,16/9,21/9])for(const t of [0,3,9,14,23,38]){
    const s=harborShot(t,aspect,false);
    const cam=new PerspectiveCamera(s.fov,aspect,.09,125);
    cam.position.set(s.x,s.y,s.z);cam.lookAt(0,s.aim,0);
    cam.projectionMatrix.elements[8]=-2*s.offset;cam.updateMatrixWorld();
    const hat=new Vector3(0,2.03,.13).project(cam);
    expect(Math.abs(hat.x)).toBeLessThan(.8);
    expect(hat.y).toBeLessThan(.93);
  }
});

import {describe,expect,it} from 'vitest';
import {PerspectiveCamera,Vector3} from 'three';
import {harborBudget,harborShot} from '../src/ui/watch-remaster/HarborLens';

describe('West Gate live briefing',()=>{
  it.each([360/800,390/844,768/1024,1,16/9,21/9])('keeps the face on screen throughout the dolly at %f',aspect=>{
    for(let t=0;t<=45;t+=.25){
      const shot=harborShot(t,aspect,false);
      const camera=new PerspectiveCamera(shot.fov,aspect,.09,125);
      camera.position.set(shot.x,shot.y,shot.z);
      camera.lookAt(0,shot.aim,0);
      camera.projectionMatrix.elements[8]=-2*shot.offset;
      camera.updateMatrixWorld();
      const face=new Vector3(0,1.76,.19).project(camera);
      expect(Math.abs(face.x)).toBeLessThan(.8);
      expect(Math.abs(face.y)).toBeLessThan(.88);
      if(aspect>1.24)expect(face.x).toBeGreaterThan(.32);
      if(aspect<.8)expect(face.y).toBeGreaterThan(.3);
      expect(shot.focus).toBeCloseTo(Math.hypot(shot.x,shot.z));
    }
  });
  it('freezes the lens for reduced motion',()=>{
    expect(harborShot(360,1.8,true)).toEqual(harborShot(0,1.8,true));
  });
  it('caps mobile pixel cost independently of desktop vivid mode',()=>{
    expect(harborBudget(true,'vivid')).toBe(1020000);
    expect(harborBudget(false,'smooth')).toBeLessThan(harborBudget(true,'recommended'));
    expect(harborBudget(false,'recommended')).toBeLessThan(harborBudget(false,'vivid'));
  });
});

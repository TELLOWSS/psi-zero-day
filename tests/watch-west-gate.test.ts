import {describe,expect,it} from 'vitest';
import {PerspectiveCamera,Vector3} from 'three';
import {projection,depth} from '../src/ui/west-gate/projection';
import {animateCrew,crew,vehicle} from '../src/ui/west-gate/fleet';
import {createInitialSurvivorsState} from '../src/engine/patrol-survivors-engine';

describe('West Gate ground registration',()=>{
  it.each([[1440,850],[390,844],[844,390],[1024,768]])('keeps the tactical layer on the floor at %i x %i',(w,h)=>{
    for(const intro of [0,.5,1]){
      const optics=projection(w,h,intro),pitch=optics.pitch;
      const matrix=optics.transform.slice(9,-1).split(',').map(Number);
      for(const zoom of [.74,1.58,2.1]){
        const cam=new PerspectiveCamera(optics.fov,w/h,10,8500);
        const dist=optics.distance*h/zoom;
        cam.position.set(0,dist*pitch,dist*Math.sqrt(1-pitch*pitch));
        cam.lookAt(0,0,0);cam.updateMatrixWorld();
        for(const o of [...createInitialSurvivorsState().interactiveHazards,{x:700,y:450},{x:540,y:470}]){
          const x=o.x-690,y=o.y-433;
          const projected=new Vector3(x,0,depth(y)).project(cam);
          const u=x*zoom/optics.width,v=y*zoom/optics.height,k=1+v*matrix[7]!;
          expect(u*matrix[0]!/k).toBeCloseTo(projected.x*w/2,5);
          expect(v*matrix[5]!/k).toBeCloseTo(-projected.y*h/2,5);
        }
      }
    }
  });
  it('keeps six independently rotating wheels on the tipper and four on the light truck',()=>{
    expect(vehicle(true).wheels).toHaveLength(6);
    expect(vehicle(false).wheels).toHaveLength(4);
  });
  it('resets helmet and gait when a worker rig is reused',()=>{
    const rig=crew();
    animateCrew(rig,1,true,true);
    expect(rig.hat.visible).toBe(true);
    expect(rig.limbs[0]!.hip.rotation.x).not.toBe(rig.limbs[1]!.hip.rotation.x);
    animateCrew(rig,1,false,false);
    expect(rig.hat.visible).toBe(false);
    expect(rig.limbs[0]!.hip.rotation.x).toBe(rig.limbs[1]!.hip.rotation.x);
  });
});
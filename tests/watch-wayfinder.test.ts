import {it,expect} from 'vitest';
import * as T from 'three';
import {WestGate} from '../src/engine/watch-remaster';
import {Shift} from '../src/engine/watch-shift';
import {expeditionRoutes,type ExpeditionSite} from '../src/engine/watch-expedition';
import {wayfinder} from '../src/ui/watch-remaster/Wayfinder';

it('draws the active milestone independently of optional field pads, then clears the trail',()=>{
  for(const site of Object.keys(expeditionRoutes) as ExpeditionSite[]){
    const scene=new T.Scene(),draw=wayfinder(scene);
    const g=new WestGate(site,1,{},undefined,undefined,false,new Shift(1));
    const route=g.expedition!;
    const group=scene.children[0]!;
    const ring=group.children.find(o=>o instanceof T.Mesh&&o.geometry instanceof T.PlaneGeometry) as T.Mesh<T.PlaneGeometry>;
    const trail=group.children.find(o=>o instanceof T.InstancedMesh) as T.InstancedMesh;
    expect(g.operation.pad).toBeFalsy();
    for(const node of route.steps){
      g.time=node.opens+1;
      g.player.x=10;g.player.z=7;
      draw(g,1);
      expect(group.visible).toBe(true);
      expect([ring.position.x,ring.position.z]).toEqual([node.x,node.z]);
      expect(ring.geometry.parameters.width*ring.scale.x).toBeCloseTo(node.radius*2);
      expect(ring.geometry.parameters.height*ring.scale.y).toBeCloseTo(node.radius*2);
      expect(trail.count).toBeGreaterThan(0);
      const pose=new T.Matrix4();
      trail.getMatrixAt(0,pose);
      const forward=new T.Vector3(0,0,-1).transformDirection(pose);
      expect(forward.dot(new T.Vector3(node.x-10,0,node.z-7).normalize())).toBeCloseTo(1);
      g.player.x=node.x;g.player.z=node.z;
      draw(g,2);expect(trail.count).toBe(0);
      route.index++;
    }
    draw(g,3);expect(group.visible).toBe(false);
  }
});

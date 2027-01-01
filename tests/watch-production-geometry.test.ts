import {expect,it} from 'vitest';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {WestGate} from '../src/engine/watch-remaster';
import {missions,terrain} from '../src/engine/watch-route';
import {coverPlans,coverRadius} from '../src/engine/watch-strategy';
import {officer} from '../src/ui/watch-remaster/models';
import {surfacePass,loadSurfaces} from '../src/ui/watch-remaster/Alloy';
import {FrameMeter} from '../src/ui/watch-remaster/FrameMeter';
import {actuators} from '../src/ui/watch-remaster/Actuators';
import {paving} from '../src/ui/watch-remaster/GroundPlan';

it('deforms clothing through a shared weighted skeleton and keeps gloves on the wrist',()=>{
  const root=new T.Group(),pose=officer(root,'player'),game=new WestGate();
  const panels:T.SkinnedMesh[]=[];
  root.traverse(o=>{if(o instanceof T.SkinnedMesh)panels.push(o)});
  expect(panels).toHaveLength(1);
  const sleeve=panels[0]!,starts=sleeve.userData.panels;
  expect(Object.keys(starts)).toHaveLength(9);
  const full=sleeve.geometry.drawRange.count;
  const rig=panels[0]!.skeleton;
  expect(rig.bones).toHaveLength(18);
  expect(rig.getBoneByName('wrist.R')!.parent?.name).toBe('elbow.R');
  for(const mesh of panels){
    expect(mesh.skeleton).toBe(rig);
    const w=mesh.geometry.getAttribute('skinWeight'),ix=mesh.geometry.getAttribute('skinIndex');
    let blend=0;
    for(let i=0;i<w.count;i++){
      if(w.getY(i)>0&&w.getX(i)>0)blend++;
      if(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)-1)>1e-5||Math.min(w.getX(i),w.getY(i),w.getZ(i))<0||
        Math.max(ix.getX(i),ix.getY(i),ix.getZ(i))>=rig.bones.length)throw Error(mesh.name);
    }
    expect(blend).toBeGreaterThan(0);
  }
  const wrist=()=>{root.updateMatrixWorld(true);return sleeve.getVertexPosition(starts['elbow.R'],new T.Vector3())};
  const before=wrist();
  game.player.moving=true;
  for(let i=0;i<18;i++){game.player.x+=.07;pose(game,i/60,1/60,false)}
  expect(wrist().distanceTo(before)).toBeGreaterThan(.03);
  expect(sleeve.geometry.drawRange).toEqual({start:full,count:full/4});
  pose(game,1,1/60,true);
  expect(sleeve.geometry.drawRange).toEqual({start:0,count:full});
});

it('each machine has its own geometry and both mounts articulate and reset',()=>{
  const shapes=new Set<string>();
  for(const id of missions){
    const root=new T.Group(),move=actuators(root,id),sizes:number[]=[];
    root.traverse(o=>{if(o instanceof T.Mesh)sizes.push(o.geometry.attributes.position.count)});
    shapes.add(JSON.stringify(sizes));
    function pivots(){
      root.updateMatrixWorld(true);
      return ['port','starboard'].map(k=>root.getObjectByName(id+'-'+k)!.matrix.toArray());
    }
    const rest=pivots();move(1,.9,.15,1);
    pivots().forEach((m,i)=>{expect(m.every(Number.isFinite)).toBe(true);expect(m).not.toEqual(rest[i])});
    move(0,0,0,1);expect(pivots()).toEqual(rest);
  }
  expect(shapes.size).toBe(missions.length);
});

it('uses district cover positions for both seed directions with space between shelters',()=>{
  expect(new Set(Object.values(paving)).size).toBe(12);
  expect(new Set(Object.values(coverPlans).map(plan=>JSON.stringify(plan))).size).toBe(12);
  for(const id of missions)for(const seed of [1,2]){
    const g=new WestGate(terrain(id),seed,{},undefined,undefined,false,undefined,id);
    const walls=g.strategy.covers;
    expect(walls.map(c=>[c.x,c.z])).toEqual(coverPlans[id].map(([x,z])=>[seed===1?x:-x,z]));
    for(const c of walls){
      expect(Math.abs(c.x)).toBeLessThan(11);expect(Math.abs(c.z)).toBeLessThan(9);
      expect(Math.hypot(c.x,c.z-g.player.z)).toBeGreaterThan(coverRadius);
      for(const other of walls)if(other!==c)expect(Math.hypot(c.x-other.x,c.z-other.z)).toBeGreaterThan(coverRadius*2);
    }
  }
});

it('loads six local WebP maps, uses linear normals and skips detail on smooth',async()=>{
  const loader=new T.TextureLoader();
  loader.loadAsync=async url=>{
    expect(readFileSync('public'+url).toString('ascii',8,12)).toBe('WEBP');
    return new T.Texture();
  };
  const maps=await loadSurfaces(loader);
  expect(maps).toHaveLength(6);
  for(const smooth of [true,false])for(const cloth of [true,false]){
    const model=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial({vertexColors:true}));
    model.userData.workwear=cloth;surfacePass(maps,undefined,smooth)(model);
    expect(model.material.map?.colorSpace).toBe(T.SRGBColorSpace);
    expect(model.material.normalMap).toBe(smooth?null:maps[cloth?4:1]);
    expect(model.material.roughnessMap).toBe(smooth?null:maps[cloth?5:2]);
    expect(model.material.metalness===0).toBe(cloth);
  }
  loader.loadAsync=async()=>{throw Error('offline')};
  expect(await loadSurfaces(loader)).toEqual([]);
});

it('measures uncapped frame intervals without counting menus or previous sorties',()=>{
  const meter=new FrameMeter(),frame=(t:number)=>meter.frame(t,800,440);
  for(let t=0;t<=500;t+=20)frame(t);
  expect(meter.reading).toEqual({fps:50,p95:20,count:25,width:800,height:440});
  meter.pause();frame(8000);frame(8400);frame(8800);frame(9200);
  expect(meter.reading?.p95).toBe(400);
  for(let i=1;i<=350;i++)frame(9200+i*10);
  expect(meter.reading?.count).toBe(300);expect(meter.reading?.fps).toBe(100);
  meter.reset();frame(123456);expect(meter.reading).toBeUndefined();
});

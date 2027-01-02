// @vitest-environment node
import {expect,it} from 'vitest';
import * as T from 'three';
import {RavenRun,readRaven} from '../src/engine/watch-raven';
import {Chain,torsoSkin} from '../src/ui/watch-remaster/RavenRig';
import {bladeEffects,cutSide} from '../src/ui/watch-remaster/RavenImpact';
import {ravenModel} from '../src/ui/watch-remaster/RavenModel';

function setup(){
  const actor=new T.Group(),base=new T.Bone(),upper=new T.Bone(),lower=new T.Bone(),end=new T.Bone();
  actor.add(base);base.add(upper);upper.add(lower);lower.add(end);
  actor.scale.setScalar(1.25);actor.position.set(2,0,5);actor.rotation.y=1.31;
  base.rotation.set(.14,-.31,.21);
  upper.position.set(.15,.53,.017);
  lower.position.y=-.294;end.position.y=-.247;
  actor.updateMatrixWorld(true);
  const inverse=actor.matrixWorld.clone().invert();
  const point=(o:T.Object3D)=>o.getWorldPosition(new T.Vector3()).applyMatrix4(inverse);
  return {actor,base,upper,lower,end,inverse,point,chain:new Chain(upper,lower,end)};
}
it('plants a chain under a scaled and rotated actor without changing segment lengths',()=>{
  const {upper,lower,end,point,inverse,chain}=setup();
  const goal=point(upper).add(new T.Vector3(.04,-.31,.21));
  chain.solve(inverse,goal,new T.Vector3(0,0,1),1,true);
  expect(point(end).distanceTo(goal)).toBeLessThan(1e-6);
  expect(point(upper).distanceTo(point(lower))).toBeCloseTo(.294,6);
  expect(point(lower).distanceTo(point(end))).toBeCloseTo(.247,6);
  expect(new T.Vector3(0,1,0).applyQuaternion(end.getWorldQuaternion(new T.Quaternion())).y).toBeCloseTo(1,6);
});
it('keeps a finite folded or extended arm even when the pole and target coincide',()=>{
  const {upper,end,point,inverse,chain}=setup();
  const pole=new T.Vector3(0,-1,0);
  for(const distance of [0,4]){
    chain.solve(inverse,point(upper).addScaledVector(pole,distance),pole,1);
    expect(point(upper).distanceTo(point(end))).toBeCloseTo(distance?.541:.047,3);
  }
});
it('shares normalized rest weights between the fitted trim and body through spine flexion',()=>{
  const {base,upper,lower,end}=setup();
  const skin=torsoSkin(base,upper,lower,end);
  const build=()=>{
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,.15,0,0,.34,0,0,.62,0,0,.7,0],3));
    const m=new T.Mesh(g,new T.MeshStandardMaterial());base.add(m);return skin(m);
  };
  const a=build(),b=build(),weights=a.geometry.getAttribute('skinWeight');
  expect(a.skeleton).toBe(b.skeleton);
  for(let i=0;i<weights.count;i++){
    const row=[weights.getX(i),weights.getY(i),weights.getZ(i),weights.getW(i)];
    expect(Math.min(...row)).toBeGreaterThanOrEqual(0);
    expect(row.reduce((v,w)=>v+w)).toBeCloseTo(1,6);
  }
  expect(weights.getX(0)).toBe(1);expect(weights.getW(4)).toBe(1);
  upper.rotation.z=.48;base.updateMatrixWorld(true);
  const at=(m:T.SkinnedMesh)=>m.applyBoneTransform(2,new T.Vector3(0,.34,0));
  expect(at(a).distanceTo(at(b))).toBeLessThan(1e-6);expect(Math.abs(at(a).x)).toBeGreaterThan(.01);
});
it('locks both boots through the five-cut rehearsal and puts both hands on the finishing grip',()=>{
  const root=new T.Group(),g=new RavenRun('duel','harbor',1,readRaven()).game;
  const render=ravenModel(root,{url:'',shape:[[0,.16,.12,0],[.33,.17,.14,0],[.51,.19,.11,0]]},new T.Texture());
  const point=(key:string,y=0,z=0)=>root.getObjectByName(key)!.localToWorld(new T.Vector3(0,y,z));
  for(let n=0;n<5;n++){
    for(const u of [.2,.36,.48]){
      const age=(n+u)*.69;
      render(g,age,.016,true,0,false,{kind:'sword',age});
      for(const key of ['ankleR','ankleL'])expect(point(key).y/1.14).toBeCloseTo(.115,3);
      if(n===4){
        const hilt=root.getObjectByName('wristR')!.children.find(o=>o instanceof T.Group)!;
        const pommel=hilt.localToWorld(new T.Vector3(0,-.125,0));
        expect(pommel.distanceTo(point('wristL',-.052,.02))/1.14).toBeLessThan(.036);
      }
    }
  }
});
it('retains the contact on the struck boss and suppresses the effect in reduced motion and after decay',()=>{
  const run=new RavenRun('duel','harbor',1,readRaven()),g=run.game,b=run.blade;
  const frame=(tap=false)=>run.step(.02,{x:0,z:0,dash:false,pulse:false,sword:{tap}});
  const root=new T.Group(),draw=bladeEffects(root),fx=root.getObjectByName('bladeContact')!;
  frame();const foe=g.boss!;foe.cooldown=99;g.player.x=foe.x;g.player.z=foe.z+2;
  frame(true);draw(g,false,false);expect(fx.visible).toBe(false);
  for(let i=0;i<9;i++)frame();
  expect(b.impact).toMatchObject({boss:true,attack:1,blocked:false});
  expect(Math.cos(b.impact.heading)).toBeCloseTo(-1,3);
  draw(g,false,false);expect(fx.visible).toBe(true);
  const pos=fx.position.clone();expect(pos.z).toBeGreaterThan(b.impact.z);
  g.player.x+=2;draw(g,false,false);expect(fx.position.equals(pos)).toBe(true);
  draw(g,false,true);expect(fx.visible).toBe(false);
  for(let i=0;i<15;i++)frame();
  draw(g,false,false);expect(fx.visible).toBe(false);
});
it('reverses the spark fan and camera kick together on the return pass',()=>{
  expect(cutSide({attack:10,returning:true})).toBe(-cutSide({attack:10,returning:false}));
});

it('keeps face, costume and mantle on the same rig through inspection, reels and live play',()=>{
  const root=new T.Group(),r=new RavenRun('duel','harbor',1,readRaven()),g=r.game;
  const atlas=new T.Texture();
  const render=ravenModel(root,{url:'',shape:[[0,.17,.1,0],[.54,.18,.1,0]]},atlas);
  const mesh=(id:string)=>root.getObjectByName(id) as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
  const face=mesh('raven-head'),hair=mesh('raven-hair'),suit=mesh('raven-bodice'),plates=mesh('raven-mantle');
  const head=face.parent!;
  expect(hair.parent).toBe(head);expect(plates.parent?.name).toBe('armR');
  expect(suit).toBeInstanceOf(T.SkinnedMesh);
  const objects=[face,hair,suit,plates];
  for(const item of objects){
    const g=item.geometry;
    g.computeBoundingBox();
    const size=g.boundingBox!.getSize(new T.Vector3());
    expect(size.z).toBeGreaterThan(.1);
    const uv=g.getAttribute('uv');
    expect(uv.array.every(v=>v>=0&&v<=1)).toBe(true);
  }
  render(g,.66,.016,true,.42,false);
  const origin=face.localToWorld(new T.Vector3(0,0,.1));
  const pivot=head.getWorldPosition(new T.Vector3());
  render(g,.66,.016,true,.42+Math.PI,false);
  const other=face.localToWorld(new T.Vector3(0,0,.1));
  const opposite=head.getWorldPosition(new T.Vector3());
  expect(origin.sub(pivot).normalize().dot(other.sub(opposite).normalize())).toBeLessThan(-.95);
  render(g,2,.016,true,0,false,{kind:'eclipse',age:2});
  render(g,3,.016,true,0,false,{kind:'sword',age:3});
  render(g,4,.016,false,undefined,true);
  for(const item of objects)expect(mesh(item.name)).toBe(item);
  expect(face.material.map).toBe(atlas);expect(plates.material.map).toBe(atlas);
  expect(hair.geometry.drawRange.count).toBeLessThan(hair.geometry.index!.count);
});

it('measures the neutral head count on the actual face mesh and checks reach without bone scaling',()=>{
  const root=new T.Group();
  ravenModel(root,{url:'',shape:[[0,.17,.1,0],[.54,.18,.1,0]]},new T.Texture());
  const bone=(name:string)=>root.getObjectByName(name)!;
  const face=bone('raven-head') as T.Mesh;
  // Bounding boxes include the extremes of every facial expression. Read the neutral positions only.
  const bounds=new T.Box3().setFromBufferAttribute(face.geometry.getAttribute("position") as T.BufferAttribute);
  const top=face.localToWorld(new T.Vector3(0,bounds.max.y,0)).y;
  const chin=face.localToWorld(new T.Vector3(0,bounds.min.y,0)).y;
  expect(top/(top-chin)).toBeCloseTo(8.2,1);
  const pelvis=bone('pelvis').position.y;
  for(const side of ['R','L']){
    const lengths=['shin','ankle','elbow','wrist'].map(key=>{
      const b=bone(key+side);
      expect(b.scale.toArray()).toEqual([1,1,1]);
      return b.position.length();
    });
    expect(lengths[0]!+lengths[1]!+.115-pelvis).toBeCloseTo(.037,5);
    expect(lengths[2]!+lengths[3]!).toBeCloseTo(.58,4);
  }
});

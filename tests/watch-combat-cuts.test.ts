import {describe,expect,it} from 'vitest';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {WestGate} from '../src/engine/watch-remaster';
import {Shift} from '../src/engine/watch-shift';
import {missions} from '../src/engine/watch-route';
import {afterCut} from '../src/ui/watch-remaster/BattleDirection';
import {attackBeat,driveTool,fracture} from '../src/ui/watch-remaster/AttackMotion';
import {reaction} from '../src/ui/watch-remaster/CrewMotion';
import {portraitShot,wreckTime} from '../src/ui/watch-remaster/EndingShot';

const idle={x:0,z:0,pulse:false,dash:false};
describe('Remaster impact and recovery',()=>{
  it('drives 12 distinct mechanical windups and leaves no recoil on retry',()=>{
    const poses=new Set<string>(),arm=new Group();
    for(const id of missions){
      driveTool(arm,id,0,1,0,false);arm.updateMatrix();
      poses.add(arm.matrix.toArray().join(','));
      driveTool(arm,id,0,0,.7,true);arm.updateMatrix();
      expect(arm.matrix.determinant()).toBeGreaterThan(0);
      driveTool(arm,id,0,0,0,false);arm.updateMatrix();
      expect(arm.matrix.equals(new Group().matrix)).toBe(true);
    }
    expect(poses.size).toBe(12);
  });
  it('follows actual extended strike delays and ignores site impacts',()=>{
    const g=new WestGate();
    g.drones.push({id:1,heavy:true,x:0,z:-3,hp:400,cooldown:4,hit:0});
    g.strikes.push({source:'boss',duration:2,delay:1,x:4,z:1,radius:1});
    expect(attackBeat(g).charge).toBeCloseTo(.5);
    g.cue('strike',g.player);g.time+=.08;
    expect(attackBeat(g).punch).toBe(0);
    g.strikes[0]!.delay=.01;
    g.step(.12,idle);
    expect(attackBeat(g).punch).toBeGreaterThan(0);
    expect(attackBeat(g).charge).toBe(0);
  });
  it.each([true,false])('uses the actual side of the broken component, long shift %s',long=>{
    const g=new WestGate('harbor',2,{},undefined,undefined,false,long?new Shift(2):undefined);
    g.drones.push({id:1,heavy:true,x:2,z:-3,hp:400,cooldown:4,hit:0});
    g.partSide=-1;
    const target=g.partTarget!;
    expect(fracture(g)).toBeUndefined();
    g.cue('break',long?g.boss!:target);g.broken=true;
    expect(fracture(g)?.x).toBeCloseTo(target.x);
    g.time=.9;
    expect(fracture(g)!.x).toBeLessThan(target.x);
    expect(fracture(g)!.y).toBeCloseTo(.33);
  });
  it('settles the dodge and damps the hit without affecting the input vector',()=>{
    expect(reaction(.08,.28,1).hit).toBeGreaterThan(.6);
    expect(reaction(.08,.28,1).brake).toBeCloseTo(1);
    expect(reaction(.08,.28,1,true)).toEqual({hit:0,brake:0,lean:0});
    expect(reaction(1,1,0)).toEqual({hit:0,brake:0,lean:0});
  });
  it('uses a slow start and preserves draft, pause and result routing',()=>{
    expect(wreckTime(.5)).toBeLessThan(.25);
    expect(wreckTime(1)).toBeGreaterThan(1);
    const g=new WestGate();
    expect(afterCut(g,false)).toBe('run');
    expect(afterCut(g,true)).toBe('paused');
    g.choices=['split'];
    expect(afterCut(g,true)).toBe('draft');
    g.status='clear';
    expect(afterCut(g,false)).toBe('result');
  });
  it.each([.45,.8,1,1.24,16/9,21/9])('keeps the face above or beside the report at %f',aspect=>{
    const cam=new PerspectiveCamera(50,aspect,.09,125);
    for(const u of [0,.5,1]){
      portraitShot(cam,u);cam.updateMatrixWorld();
      const face=new Vector3(0,1.86,5).project(cam);
      expect(Math.abs(face.x)).toBeLessThan(.88);
      expect(Math.abs(face.y)).toBeLessThan(.87);
      expect(aspect<=1?face.y:face.x).toBeGreaterThan(.4);
    }
  });
});

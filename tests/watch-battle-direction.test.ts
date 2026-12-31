import {describe,it,expect} from 'vitest';
import {InstancedMesh,PerspectiveCamera,Scene,Vector3} from 'three';
import {WestGate} from '../src/engine/watch-remaster';
import {missions} from '../src/engine/watch-route';
import {Shift} from '../src/engine/watch-shift';
import {BossReveals,climates,EvolutionCue,forecast} from '../src/ui/watch-remaster/BattleDirection';
import {bossShot} from '../src/ui/watch-remaster/BossShot';
import {combatFx} from '../src/ui/watch-remaster/CombatFx';

const commander=()=>({id:1,heavy:true,x:0,z:-3,hp:90,cooldown:2,hit:0});
describe('Remaster combat direction',()=>{
  it('defers to the draft, recognizes a second commander and resets on retry',()=>{
    const g=new WestGate(),reels=new BossReveals();
    g.drones.push(commander());g.choices=['split'];
    expect(reels.begin(g,false)).toBe(false);
    g.equip('split');
    expect(reels.begin(g,false)).toBe(true);
    expect(reels.begin(g,false)).toBe(false);
    g.drones[0]={...commander(),id:2};
    expect(reels.begin(g,false)).toBe(true);
    const retry=new WestGate();retry.drones.push(commander());
    expect(reels.begin(retry,true)).toBe(false);
    expect(reels.begin(retry,false)).toBe(true);
  });
  it.each([.45,.75,1,16/9,21/9])('frames the boss and hands the camera back at aspect %f',aspect=>{
    const g=new WestGate(),cam=new PerspectiveCamera(51,aspect,.09,125);
    g.drones.push(commander());cam.position.set(0,12,10);cam.lookAt(0,0,0);
    const start=cam.clone(),reveal=bossShot(cam);
    for(const t of [0,.28,.55]){
      cam.copy(start);
      const lift=reveal(g,t);
      cam.updateMatrixWorld();
      for(const x of [-1.7,1.7]){
        const v=new Vector3(x,2.14+lift,-3).project(cam);
        expect(Math.abs(v.x)).toBeLessThan(.99);
        expect(Math.abs(v.y)).toBeLessThan(.85);
      }
    }
    cam.copy(start);expect(reveal(g,1)).toBe(0);
    expect(cam.position.distanceTo(start.position)).toBeCloseTo(0);
    expect(cam.quaternion.angleTo(start.quaternion)).toBeCloseTo(0);
    expect(cam.fov).toBeCloseTo(start.fov);
  });
  it('keeps a combination, its final form and the shift legend separate',()=>{
    const cue=new EvolutionCue(),g=new WestGate();
    g.loot.push('split');expect(cue.sample(g)).toBeUndefined();
    g.loot.push('boost');expect(cue.sample(g)?.progress).toBe(0);
    g.time=1.6;expect(cue.sample(g)).toBeUndefined();
    g.loot.push('scanner');expect(cue.sample(g)?.progress).toBe(0);
    g.time+=.75;expect(cue.sample(g)?.progress).toBeCloseTo(.5);
    const shift=new Shift(1),long=new WestGate('harbor',1,{},undefined,undefined,false,shift);
    expect(cue.sample(long)).toBeUndefined();
    shift.legend='boots';expect(cue.sample(long)?.progress).toBe(0);
  });
  it('lets only storm fronts in rain districts produce lightning',()=>{
    expect(new Set(missions.map(id=>climates[id].fog)).size).toBe(missions.length);
    for(const id of missions){
      const {period,kind}=climates[id],t=period*.47+.33;
      const peak=forecast(id,t,false,false,false);
      expect(peak.strength).toBeGreaterThan(.97);
      expect(peak.wind).toBeGreaterThan(forecast(id,0,false,false,false).wind);
      expect(peak.bolt).toBeCloseTo(kind==='rain'?1:0);
      expect(forecast(id,t,true,true,false).bolt).toBe(0);
      expect(forecast(id,t,false,false,true).bolt).toBe(0);
    }
  });
  it('bounds simultaneous blasts and suppresses the plume on reduced motion',()=>{
    const g=new WestGate();
    for(let i=0;i<100;i++)g.cue('burst',{x:i%8,z:0});
    g.cue('finish',g.player);g.time=.2;
    for(const reduced of [true,false]){
      const scene=new Scene(),render=combatFx(scene,reduced);
      render(g,.8,false);
      const meshes=scene.children.filter((o):o is InstancedMesh=>o instanceof InstancedMesh);
      expect(meshes.every(m=>m.count<=m.instanceMatrix.count)).toBe(true);
      const plume=meshes.find(m=>m.geometry.type==='PlaneGeometry')!;
      expect(plume.visible).toBe(!reduced);
      render(g,.8,true);
      expect(plume.count).toBeLessThanOrEqual(16);
    }
    expect(g.effects.length).toBe(101);
  });
});

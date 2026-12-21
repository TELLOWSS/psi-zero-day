import {describe,it,expect} from 'vitest';
import {Breakwater,levels,sectors,readGuardLog,recordGuard,distance,type Sector,type Level} from '../src/engine/guard-breakwater';

function wait(g:Breakwater,seconds:number){
  for(let t=0;t<seconds-.0001;t+=.1)g.step(.1);
}
function play(sector:Sector,level:Level){
  const g=new Breakwater(sector,level,73);
  const equip=()=>{
    for(const i of [1,5,3,7])if(!g.pads[i]!.gun)g.install(i,i===1||i===5?'arc':'rail');
    for(const i of [3,7,1,5])if(g.pads[i]!.gun?.rank===1)g.upgrade(i);
    for(const i of [g.stage%2?7:3,g.stage%2?3:7,1,5])if(g.pads[i]!.gun?.rank===2)g.upgrade(i,'power');
    for(const i of [2,6,0,4])if(!g.pads[i]!.gun)g.install(i,i===2||i===6?'frost':'rail');
  };
  let boss=false;
  for(let i=0;i<1200&&g.phase!=='win'&&g.phase!=='loss';i++){
    if(g.phase==='pick'){
      const options=g.options.slice();
      expect(new Set(options).size).toBe(3);
      const item=options.sort((a,b)=>['repair','storm','crew','scope'].indexOf(b)-['repair','storm','crew','scope'].indexOf(a))[0]!;
      expect(g.pick(item)).toBe(true);expect(g.pick(item)).toBe(false);
    }
    if(g.phase==='plan'){equip();g.start()}
    if(g.canSail&&g.elapsed>=5)g.sail();
    equip();
    const threat=g.enemies.slice().sort((a,b)=>b.d-a.d)[0];
    if(threat)g.power(g.warning?.pad??(threat.path*4+(threat.d>11?3:1)));
    if(g.enemies.length>=4||g.boss||threat&&threat.d>18)g.stop();
    g.step(.2);boss||=!!g.boss;
    if(g.enemies.length>30||g.funds<0)throw Error('Out of pool or budget');
  }
  expect(boss).toBe(true);return g;
}
describe('Signal Guard / Black Tide',()=>{
  it.each(levels)('completes all six sectors with legal actions on %s',level=>{
    for(const id of sectors){
      const g=play(id,level);
      expect(g.phase,id).toBe('win');expect(g.rescued).toBe(4);expect(g.early).toBe(4);
      expect(new Set(g.modules).size).toBe(3);expect(g.stars).toBeGreaterThanOrEqual(2);
      const score=g.score;wait(g,2);expect(g.score).toBe(score);expect(g.sell(1)).toBe(false);
    }
  });
  it('locks a single branch, rejects over-budget purchases and refunds only actual costs',()=>{
    const g=new Breakwater('pier','patrol');
    const funds=g.funds;
    expect(g.start()).toBe(false);expect(g.install(1,'arc')).toBe(true);
    expect(g.install(1,'frost')).toBe(false);expect(g.upgrade(1)).toBe(true);
    expect(g.upgrade(1)).toBe(false);expect(g.upgrade(1,'tempo')).toBe(true);
    expect(g.upgrade(1,'power')).toBe(false);expect(g.install(3,'rail')).toBe(false);
    expect(g.sell(1)).toBe(true);expect(g.sell(1)).toBe(false);expect(g.funds).toBe(funds);
    expect(g.install(3,'mortar')).toBe(true);g.start();g.sell(3);
    expect(g.funds).toBe(funds-35);expect(g.focus).toBe(-1);
  });
  it('keeps terrain, wave previews and the first charge deterministic while planning',()=>{
    for(const id of sectors){
      const g=new Breakwater(id);
      const plan=g.plan;
      wait(g,9);expect(g.time).toBe(0);expect(g.plan).toEqual(plan);expect(g.charge).toBe(70);
      expect(g.pads).toHaveLength(8);
      for(const p of g.pads)for(const q of g.pads)if(p!==q)expect(distance(p,q)).toBeGreaterThan(2.5);
      expect(plan.flat().length).toBe(g.remaining);
    }
  });
  it('trades the power boost for an early bonus once, or sails automatically for free',()=>{
    for(const t of [1,9,13.1]){
      const g=new Breakwater();g.install(1,'rail');g.install(5,'rail');g.start();
      expect(g.powered(1)).toBe(true);wait(g,t);
      const funds=g.funds;
      expect(g.sail()).toBe(t<13);expect(g.sail()).toBe(false);
      expect(g.funds-funds).toBe(t===1?45:t===9?20:0);
      expect(g.early).toBe(t===1?1:0);expect(g.powered(1)).toBe(false);
      expect(g.power(5)).toBe(true);expect(g.powered(5)).toBe(false);
      wait(g,7.2);expect(g.powered(5)).toBe(true);
    }
  });
  it('counters a timed jam with power or emergency stop, and punishes an ignored warning',()=>{
    for(const strategy of ['power','stop','ignore']){
      const g=new Breakwater('ice');g.install(1,'rail');g.install(5,'rail');g.start();
      wait(g,10);const pad=g.warning!.pad;
      if(strategy==='power')g.power(pad);
      if(strategy==='stop'){
        expect(g.stop()).toBe(true);expect(g.stop()).toBe(false);expect(g.warning).toBeUndefined();
        expect(g.enemies.every(d=>d.stun>0)).toBe(true);
      }
      wait(g,3.2);expect(g.pads[pad]!.gun!.jam>0).toBe(strategy==='ignore');
    }
  });
  it('preserves best scores and rejects unknown, malformed and losing records',()=>{
    const g=play('pier','tactical'),log=recordGuard({},g);
    expect(recordGuard(log,new Breakwater())).toBe(log);
    expect(recordGuard(log,g)).toEqual(log);
    expect(readGuardLog({...log,unknown:1,'patrol-ice':{stars:4,best:1},'siege-eye':{stars:1,best:NaN}})).toEqual(log);
    const lost=new Breakwater('abyss','siege');
    lost.install(0,'frost');lost.start();wait(lost,45);
    expect(lost.phase).toBe('loss');expect(lost.stars).toBe(0);
    expect(recordGuard(log,lost)).toBe(log);
  });
});

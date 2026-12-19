import {describe,expect,it} from 'vitest';
import {WestGate,distance,gate,stations,totalTime,type Point} from '../src/engine/watch-remaster';
const idle={x:0,z:0,dash:false,pulse:false};
function run(g:WestGate,seconds:number){
  for(let i=0;i<Math.round(seconds*60);i++)g.step(1/60,idle);
}
describe('West Gate remaster',()=>{
  it('requires continuous presence and locks out the other station',()=>{
    const g=new WestGate();
    Object.assign(g.player,stations[0][0],{hp:49});
    run(g,.8);
    Object.assign(g.player,stations[0][1]);
    run(g,.5);
    expect(g.links).toEqual([]);
    run(g,.7);
    expect(g.links).toEqual(['power']);
    expect(g.charge).toBe(100);
    expect(g.equip(g.choices[0]!)).toBe(true);
    Object.assign(g.player,stations[0][0]);run(g,2);
    expect(g.player.hp).toBe(49);
    expect(g.wave).toBe(1);
  });
  it.each([0,1,2,3,4,5,6,7])('supports an input-only clear on relay route %i',route=>{
    const g=new WestGate();
    for(let frame=0;frame<totalTime*60&&g.status==='active';frame++){
      if(g.choices.length)g.equip(g.choices[0]!);
      let target:Point|undefined;
      if(g.objective==='relay')target=g.targets[(route>>g.wave)&1];
      if(g.objective==='exit')target=gate;
      if(g.boss&&distance(g.boss,g.player)>6)target=g.boss;
      const danger=g.strikes.find(s=>s.delay<.93&&distance(s,g.player)<s.radius+.2);
      if(danger&&g.objective!=='relay')target={x:g.player.x,z:danger.z>0?-8:8};
      const move=target&&distance(target,g.player)>.55;
      g.step(1/60,{x:move?target!.x-g.player.x:0,z:move?target!.z-g.player.z:0,dash:false,pulse:!!g.boss&&g.charge===100});
    }
    expect(g.links).toEqual([0,1,2].map(i=>(route>>i)&1?'power':'aid'));
    expect(g.status).toBe('clear');
    const score=g.score;
    run(g,2);expect(g.score).toBe(score);
    expect(new WestGate().score).toBe(0);
  });
  it('never lets the dodge cross a boundary or repeat on cooldown',()=>{
    const g=new WestGate();
    g.player.x=11.4;
    g.step(.12,{...idle,x:1,dash:true});
    const cd=g.dash;
    g.step(.13,{...idle,x:1,dash:true});
    expect(g.player.x).toBe(12);
    expect(g.dash).toBeLessThan(cd);
  });
  it('can fail and has a finite deadline',()=>{
    const g=new WestGate();
    run(g,120);
    expect(g.status).toBe('down');
    const late=new WestGate();late.time=119.98;run(late,.1);
    expect(late.status).toBe('timeout');
  });
});

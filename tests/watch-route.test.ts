import {it,expect} from 'vitest';
import {WestGate,gate,distance} from '../src/engine/watch-remaster';
import {Shift} from '../src/engine/watch-shift';
import {missions,outer,missionId,terrain,nextMission,within,readTour,recordTour,badges} from '../src/engine/watch-route';
import {shiftJournalKey} from '../src/engine/watch-expedition';

const idle={x:0,z:0,pulse:false,dash:false};
it.each(outer)('plays all three relay choices in %s with the original short timer',id=>{
  const g=new WestGate(terrain(id),1,{},undefined,undefined,false,undefined,id);
  for(let i=0;i<1600&&g.status==='active';i++){
    if(g.choices.length)g.equip(g.choices[0]!);
    const target=g.objective==='relay'?g.targets[0]:g.objective==='exit'?gate:g.boss;
    const move=target&&distance(g.player,target)>.5;
    g.step(.08,{x:move?target.x-g.player.x:0,z:move?target.z-g.player.z:0,pulse:!!g.boss,skill:!!g.boss,dash:false});
  }
  expect(g.limit).toBe(120);
  expect(g.status).toBe('clear');
  expect(g.loot.length).toBe(3);
  expect(g.quickLinks).toBe(3);
  expect(g.linkBonus).toBe(600);
  expect(g.echoReady).toBe(false);
  const tour=recordTour({},g);
  expect(tour[id]?.best).toBe(g.score);
  expect(tour[terrain(id)]).toBeUndefined();
});
it.each(outer)('telegraphs a dodgeable lane, then turns it against enemies in %s',id=>{
  const g=new WestGate(terrain(id),1,{},undefined,undefined,false,new Shift(1),id);
  const h=g.machinery!;
  g.time=14;h.tick(g);
  expect(h.front?.lanes.length).toBe(2);
  g.time=h.front!.until-.01;h.tick(g);
  const lanes=h.front!.lanes;
  expect([-8,0,8].some(x=>[-7,0,7].some(z=>lanes.every(l=>!within({x,z},l))))).toBe(true);
  Object.assign(g.player,{x:lanes[0]!.x,z:lanes[0]!.z});
  g.time+=.02;h.tick(g);
  expect(g.hits).toBe(1);
  g.time=80;Object.assign(g.player,g.panel);g.step(.1,idle);
  expect(h.linked).toBe(true);expect(g.switched).toBe(false);
  Object.assign(g.player,g.panel);g.step(.1,idle);
  expect(g.switched).toBe(true);expect(h.front).toBeUndefined();
  g.step(.1,{...idle,pulse:true});
  const target=h.front!.lanes[0]!;
  g.drones=[{x:target.x,z:target.z,id:123,hp:20,hit:0,heavy:false,cooldown:0}];
  g.immune=0;g.time=h.front!.until+.1;h.tick(g);
  expect(g.hits).toBe(1);expect(g.drones[0]!.hp).toBeLessThan(20);
});
it('keeps independent records and ends the route without auto-wrapping',()=>{
  expect(new Set(missions.map(id=>shiftJournalKey('old',id))).size).toBe(12);
  expect(nextMission('offshore')).toBe('rail');
  expect(nextMission('dam')).toBeUndefined();
  expect(missionId('other')).toBe('harbor');
  const record={best:12500,stars:2,clears:2};
  const saved=readTour({rail:record,solar:{...record,stars:7},wind:{...record,best:-1},invalid:record});
  expect(saved).toEqual({rail:record});
  const g=new WestGate('tunnel',1,{},undefined,undefined,false,new Shift(1),'rail');
  expect(recordTour(saved,g)).toBe(saved);
  g.status='clear';
  expect(recordTour(saved,g)).toEqual({rail:{...record,clears:3}});
  expect(saved.rail?.clears).toBe(2);
});
it('repairs once with two cores without counting damage as a clean defense or calling the boss',()=>{
  const s=new Shift(1),g=new WestGate('harbor',1,{},undefined,undefined,false,s);
  s.arsenal.recovered=3;
  g.step(.1,{...idle,repair:true});expect(s.arsenal.spent).toBe(0);
  s.hull=2;g.step(.1,{...idle,repair:true});
  expect(s.hull).toBe(3);expect(s.arsenal.available).toBe(1);
  expect(s.early).toBe(false);expect(s.arsenal.upgraded).toBe(false);
  s.arsenal.recovered=5;s.hull=2;g.step(.1,{...idle,repair:true});
  expect(s.arsenal.spent).toBe(2);
  s.hull=3;g.status='clear';expect(badges(g)).toBe(1);
});
it('allows late relay completion without awarding the speed bonus',()=>{
 const g=new WestGate();
 g.time=7;Object.assign(g.player,g.targets[0]);
 for(let i=0;i<14;i++)g.step(.1,idle);
 expect(g.wave).toBe(1);expect(g.linkBonus).toBe(0);
});
it('keeps an alternate relay open and lets a local pulse clear the blocked channel',()=>{
 const g=new WestGate('tunnel',2,{}, {operator:'player',difficulty:'extreme'},undefined,false,undefined,'rail');
 g.wave=1;
 const blocked=g.jammedChannel;
 expect([0,1]).toContain(blocked);
 Object.assign(g.player,g.targets[blocked]);g.charge=100;
 g.step(.1,idle);expect(g.progress).toBe(0);
 g.step(.1,{...idle,pulse:true});expect(g.jammedChannel).toBe(-1);
 g.step(.1,idle);expect(g.progress).toBeGreaterThan(0);
 const other=new WestGate('tunnel',2,{}, {operator:'player',difficulty:'extreme'},undefined,false,undefined,'rail');
 other.wave=1;Object.assign(other.player,other.targets[1-blocked]);other.step(.1,idle);
 expect(other.progress).toBeGreaterThan(0);
});
it('telegraphs a sprint on the second outer raid while leaving the original patrol unchanged',()=>{
  for(const id of ['rail','tunnel'] as const){
    const s=new Shift(1),g=new WestGate('tunnel',1,{}, {operator:'player',difficulty:'hard'},undefined,false,s,id);
    g.time=48;g.step(.1,idle);
    expect(s.sprintCountdown(g.time)).toBe(Infinity);
    s.raider!.hp=0;g.step(.1,idle);
    g.time=83;g.step(.1,idle);
    expect(s.raider).toBeDefined();
    if(id==='rail')expect(s.sprintCountdown(g.time)).toBeCloseTo(2.5,1);
    else expect(s.sprintCountdown(g.time)).toBe(Infinity);
  }
});

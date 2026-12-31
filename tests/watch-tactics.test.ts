import {expect,it} from 'vitest';
import {WestGate,type Flyer,type Point} from '../src/engine/watch-remaster';
import {operators} from '../src/engine/watch-campaign';
import {Shift} from '../src/engine/watch-shift';
import {directives,distinction} from '../src/engine/watch-tactics';
import {missions,terrain} from '../src/engine/watch-route';
import copy from '../content/localization/watch-tactics-ko.json';

const unit=(id:number,x:number,z:number):Flyer=>({id,x,z,hp:100,hit:0,cooldown:5,heavy:false,role:'scout'});
const idle={x:0,z:0,dash:false,pulse:false};
function open(g:WestGate){
  g.time=g.shift?24:12;g.tactics.tick(g,.01);
  expect(g.tactics.state).toBe('offer');
  return g.tactics;
}
it('keeps the existing first phase and alternates twelve distinct transformed openers',()=>{
  const moves=new Set();
  for(const id of missions){
    const g=new WestGate(terrain(id),1,{},undefined,undefined,false,undefined,id);
    const d=unit(100,0,0);d.heavy=true;d.hp=g.bossCapacity;g.drones.push(d);
    expect(copy.calls[id][0]).toBeTruthy();
    expect(g.tactics.pattern(g,'rail')).toBe('rail');
    d.hp/=2;g.time=41;
    const signature=g.tactics.pattern(g,'fan');
    expect(signature).toBe(directives[id].move);
    moves.add(signature);g.time++;
    expect(g.tactics.pattern(g,signature)).not.toBe(signature);
    expect(g.tactics.phaseAt).toBe(41);
    expect(g.tactics.pattern(g,'rail')).toBe(signature);
  }
  expect(moves.size).toBe(12);
});
it('does not grant credit for kills before acceptance, expiry or duplicate inputs',()=>{
  const g=new WestGate();g.kills=42;
  const a=open(g);expect(a.respond(g,'intercept')).toBe(true);
  expect(a.progress(g)).toBe(0);expect(a.respond(g,'secure')).toBe(false);
  g.time+=24;g.kills+=10;a.tick(g,.02);
  expect(a.state).toBe('expired');expect(a.completed).toBe(0);
  const other=new WestGate();const b=open(other);
  other.time+=18;b.tick(other,.02);
  expect(b.respond(other,'secure')).toBe(false);expect(b.accepted).toBe(0);
});
it('retains cumulative capture on leaving the pad and issues the second, mirrored long call only once',()=>{
  const shift=new Shift(5),g=new WestGate('harbor',5,{},undefined,undefined,false,shift);
  const a=open(g);a.respond(g,'secure');
  const first=a.point;
  Object.assign(g.player,first);a.tick(g,1);g.player.x+=5;a.tick(g,2);
  expect(a.hold).toBe(1);expect(a.completed).toBe(0);
  Object.assign(g.player,first);a.tick(g,1);
  expect(g.guard).toBe(1);expect(a.completed).toBe(1);
  g.time=175;a.tick(g,.01);expect(a.state).toBe('done');
  shift.miniDone=true;a.tick(g,.01);expect(a.state).toBe('offer');
  expect(a.point).toEqual({x:-first.x,z:-first.z});
  expect(a.respond(g,'pass')).toBe(true);a.tick(g,.01);expect(a.state).toBe('passed');
});
it.each(operators)('activates the %s module on success, then on a landed return after cooldown',operator=>{
  const g=new WestGate('harbor',1,{}, {operator,difficulty:'standard'});
  const a=open(g);a.respond(g,'intercept');
  const d=unit(1,g.player.x,g.player.z);
  g.drones.push(d);g.player.hp-=25;g.skill=0;g.charge=0;
  g.strikes.push({x:0,z:1,radius:1,delay:1,duration:1});
  g.kills=a.quota;a.tick(g,.05);
  expect(a.uses).toBe(1);expect(g.skill).toBe(operator==='player'?54:30);
  if(operator==='kang_taesik')expect(g.player.hp).toBe(g.maxHP-7);
  if(operator==='yoon_sungho')expect(d.frozen).toBe(2);
  if(operator==='lee_jaehoon')expect(g.charge).toBe(100);
  if(operator==='lim_junho')expect(g.immune).toBe(1.8);
  if(operator==='safety_monitor'){expect(g.strikes[0]?.delay).toBe(1.8);expect(g.weak).toBe(3)}
  for(const t of [20,27]){
    g.time=t;g.strikes=[{x:d.x,z:d.z,delay:.12,radius:2,duration:1}];
    g.counter.evade(g);g.counter.reflect(g);g.counter.reflect(g);
    expect(a.uses).toBe(t===20?1:2);
  }
  expect(a.returns).toBe(2);expect(distinction(g)).toBeUndefined();
  g.status='clear';expect(distinction(g)).toBe('counter');
});
it('locks the flank before impact and cancels both projectiles on freeze or kill',()=>{
  for(const cause of ['launch','freeze','kill']){
    const g=new WestGate();g.time=16;
    Object.assign(g.player,{x:0,z:0});
    const d=unit(1,5,0),e=unit(2,-5,0);
    g.drones.push(d,e);
    const a=g.tactics,targets:Point[]=[];
    const aim=()=>a.coordinate(g,.01,p=>targets.push(p));
    aim();expect(a.squad).toBeDefined();
    expect(a.flank(d,.1)).toBe(true);a.flank(e,.1);
    expect(d.z*e.z).toBeLessThan(0);
    if(cause==='kill')d.hp=0;
    if(cause==='freeze')e.frozen=1;
    g.player.z=4;g.time+=1.7;aim();
    expect(a.squad).toBeUndefined();
    expect(targets.map(p=>p.z)).toEqual(cause==='launch'?[-2.4,2.4]:[]);
  }
});
it('keeps story pressure and unaccepted long missions unchanged',()=>{
  for(const story of [true,false]){
    const g=new WestGate('harbor',1,{}, {operator:'player',difficulty:story?'story':'standard'},undefined,false,story?undefined:new Shift(1));
    g.time=26;g.drones.push(unit(1,4,g.player.z),unit(2,-4,g.player.z));
    g.tactics.coordinate(g,.01,()=>{throw Error()});
    expect(g.tactics.squad).toBeUndefined();
  }
});
it('keeps the best streak across damage, timeout and report without changing points',()=>{
  const g=new WestGate(),a=g.tactics;
  const d=unit(2,4,4);d.hp=0;g.drones.push(d,{...d,id:3});
  g.step(.01,idle);
  expect(a.combo).toBe(2);
  g.harm(2);expect(a.combo).toBe(0);expect(a.peak).toBe(2);
  a.kill(4);a.kill(8);a.kill(10);g.time=14.01;a.tick(g,.01);
  expect(a.combo).toBe(0);expect(a.peak).toBe(3);
  g.status='clear';const points=g.score;
  expect(distinction(g)).toBeUndefined();
  a.completed=1;expect(distinction(g)).toBe('response');expect(g.score).toBe(points);
});

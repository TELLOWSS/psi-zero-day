import {expect,it} from 'vitest';
import {WestGate,type Flyer} from '../src/engine/watch-remaster';
import {Shift} from '../src/engine/watch-shift';
import {courierPosition,pickupRadius} from '../src/engine/watch-sortie';

const idle={x:0,z:0,dash:false,pulse:false};
function mission(t=24,site:'harbor'|'tunnel'='harbor'){
  const s=new Shift(1),g=new WestGate(site,1,{},undefined,undefined,false,s);
  // Advance field equipment through its regular windows without taking the bonus.
  for(let start=12;start+11<=t;start+=34){
    g.time=start;g.operation.tick(g,.1);
    g.time=start+11;g.operation.tick(g,.1);
  }
  g.time=t;
  const jobs=s.sorties;
  const tick=()=>jobs.tick(g,.1);
  tick();
  return {jobs,g,s,tick};
}
function drone(id:number):Flyer{
  return {id,x:10,z:0,heavy:false,hp:100,hit:0,cooldown:1};
}
it.each([0,1])('requires a deliberate stop and resolves only supply %i',i=>{
  const {g,jobs,tick}=mission();
  const targets=jobs.active!.points;
  g.player.hp=70;g.charge=0;
  Object.assign(g.player,targets[i],{moving:true});
  tick();tick();tick();tick();
  expect(jobs.completed).toBe(0);
  g.player.moving=false;tick();tick();
  g.player.z+=pickupRadius+.01;tick();
  Object.assign(g.player,targets[i]);tick();
  expect(jobs.completed).toBe(0);
  tick();tick();
  Object.assign(g.player,targets[1-i]);tick();tick();tick();
  expect(jobs.completed).toBe(1);
  expect(jobs.active).toBeUndefined();
  expect([g.charge,g.guard,g.player.hp,jobs.salvos]).toEqual(i?[0,1,95,0]:[100,0,70,1]);
  expect(jobs.points).toBe(150);
});
it('banks an empty pulse and fires once at up to six targets without bypassing shields',()=>{
  const {g,jobs}=mission();
  jobs.salvos=1;g.charge=100;
  g.step(.016,{...idle,pulse:true});
  expect(jobs.salvos).toBe(1);
  const boss={...drone(20),heavy:true};
  const pack=Array.from({length:8},(_,i)=>({...drone(i),relayGuard:i===0}));
  g.drones=[boss,...pack];
  jobs.fire(g);
  expect(boss.hp).toBe(100);
  expect(pack.filter(d=>d.hp===80)).toHaveLength(6);
  expect(jobs.salvos).toBe(0);
  g.drones=[boss];jobs.fire(g);
  expect(boss.hp).toBe(100);
  jobs.salvos=1;jobs.fire(g);
  expect(boss.hp).toBe(48);
});
it('intercepts a moving courier only during the dash, once per flight',()=>{
  const {g,s,jobs,tick}=mission(64);
  const a=jobs.active!;
  expect(a.kind).toBe('courier');
  g.time=a.start+(a.until-a.start)*.25;
  const point=courierPosition(.25,a.direction);
  Object.assign(g.player,point);tick();
  expect(jobs.current).toEqual(point);
  expect(s.arsenal.recovered).toBe(0);
  g.dash=g.dodgePeriod;tick();tick();
  expect(s.arsenal.recovered).toBe(1);
  expect(s.arsenal.hotUntil).toBe(g.time+9);
  expect(jobs.tally.core).toBe(1);
});
it('connects the circuit in order and stuns the current wave',()=>{
  const {g,s,jobs,tick}=mission(92);
  const a=jobs.active!;
  expect(a.kind).toBe('circuit');
  g.drones=[{...drone(1),aim:{x:3,z:4}}];
  Object.assign(g.player,a.points[2]);tick();
  expect(a.step).toBe(0);
  for(const p of a.points){Object.assign(g.player,p);tick()}
  expect(g.drones[0]?.frozen).toBe(3);
  expect(g.drones[0]?.aim).toBeUndefined();
  expect(s.surge).toBe(7);
  expect(g.skill).toBe(100);
  expect(jobs.tally.blackout).toBe(1);
});
it('freezes with the gear draft and expires without penalty or a second offer',()=>{
  const {g,jobs,tick}=mission();
  const end=jobs.active!.until,before=g.score;
  g.choices=['split'];
  g.step(.1,idle);
  expect(g.time).toBe(24);
  g.choices=[];g.time=end;tick();tick();
  expect(jobs.active).toBeUndefined();
  expect(jobs.started).toBe(1);
  expect(g.score).toBe(before);
});
it('yields to required relays, defense, escort and boss encounters',()=>{
  expect(mission(24,'tunnel').jobs.active).toBeUndefined();
  for(const stop of ['raider','escort','boss']){
    const {g,s,jobs,tick}=mission();
    if(stop==='raider')s.raider=drone(1);
    if(stop==='escort')g.rescue='escort';
    if(stop==='boss')g.drones.push({...drone(2),heavy:true});
    tick();
    expect(jobs.active).toBeUndefined();
    expect(jobs.points).toBe(0);
  }
});
it('keeps the first squad size while spacing its arrival on a quiet standard floor',()=>{
  const s=new Shift(1),g=new WestGate('harbor',1,{},undefined,undefined,false,s);
  for(let i=0;i<11;i++)g.step(.1,idle);
  const count=()=>g.kills+g.drones.length;
  expect(count()).toBe(1);
  for(let i=0;i<14;i++)g.step(.1,idle);
  expect(count()).toBe(2);
});
it('limits responses to quiet moments after an early win within the original deadline',()=>{
  const {g,jobs,tick}=mission();
  const end=jobs.active!.until;
  Object.assign(g.player,jobs.current);tick();tick();tick();
  expect(jobs.respond(g)).toBe(false);
  g.time+=1;
  g.drones.push(drone(1));
  expect(jobs.respond(g)).toBe(false);
  g.drones=[];
  expect(jobs.respond(g)).toBe(true);
  expect(jobs.respond(g)).toBe(false);
  g.time=end;
  expect(jobs.respond(g)).toBe(false);
});
it('saves a separate block for the final commander after five optional wins',()=>{
  const {s,jobs,g}=mission();
  jobs.tally.guard=3;jobs.tally.core=1;
  expect(jobs.reserve).toBe(false);
  jobs.tally.blackout++;
  expect(jobs.reserve).toBe(true);
  g.immune=0;g.harm(10);
  expect(jobs.reserve).toBe(true);
  const hp=g.player.hp;
  s.final=true;g.guard=1;
  g.immune=0;g.harm(10);
  expect(jobs.reserve).toBe(true);
  g.immune=0;g.harm(10);
  expect(jobs.reserve).toBe(false);
  expect(g.player.hp).toBe(hp);
  g.immune=0;g.harm(10);
  expect(g.player.hp).toBeLessThan(hp);
});

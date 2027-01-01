// @vitest-environment node
import {expect,it} from 'vitest';
import {RavenRun,readRaven,bladePower,type SwordInput} from '../src/engine/watch-raven';

function duel(){
  const r=new RavenRun('duel','harbor',1,readRaven()),g=r.game,b=r.blade;
  const frame=(sword:SwordInput={},dt=.02,dash=false,pulse=false)=>r.step(dt,{x:0,z:0,sword,dash,pulse});
  const wait=(count:number,input:SwordInput={})=>{for(let i=0;i<count;i++)frame(input)};
  frame();
  const foe=g.boss!,hp=foe.hp;
  foe.cooldown=99;g.player.x=foe.x;g.player.z=foe.z+2;
  return {r,g,b,foe,hp,frame,wait};
}

it('requires input even at point blank, and resolves a tap once after windup',()=>{
  const {b,foe,hp,frame,wait}=duel();
  wait(32);expect(foe.hp).toBe(hp);
  frame({tap:true},.12);
  expect(b.combo).toBe(1);expect(foe.hp).toBe(hp);
  wait(3);expect(b.contact).toBeGreaterThan(b.cut);
  wait(35);expect(hp-foe.hp).toBeCloseTo(bladePower(1));
});
it('buffers a well-timed second edge across recovery and awards precision damage once',()=>{
  const {g,b,hp,foe,frame,wait}=duel();
  frame({tap:true});wait(11);expect(b.timing(g.time)).toBe(true);
  frame({tap:true},.1);
  expect(b.queued).toBe(true);
  wait(17);
  expect(b.combo).toBe(2);expect(b.impact.perfect).toBe(true);
  expect(hp-foe.hp).toBeCloseTo(2.55*bladePower(1));
});
it('repeats only while held, allows the fifth-hit follow-up without precision bonuses',()=>{
  const {b,frame,wait}=duel();
  wait(83,{held:true});expect(b.combo).toBe(5);expect(b.impact.perfect).toBe(false);
  frame({},.02,false,true);expect(b.crescent).toBeGreaterThan(0);
});
it('aims the charged cut on release, recovers from whiffs without gaining spirit',()=>{
  const {g,b,hp,foe,frame,wait}=duel();
  wait(32,{charging:true,aim:0});expect(b.power(g.time)).toBe(1);
  frame({release:true,aim:0});wait(30);
  expect(foe.hp).toBe(hp);expect(b.spirit).toBe(0);
  b.shield=true;
  wait(32,{charging:true,aim:Math.PI});expect(b.shield).toBe(true);
  frame({release:true,aim:Math.PI});expect(foe.hp).toBe(hp);
  wait(14);expect(b.impact.heavy).toBe(true);expect(b.shield).toBe(false);
  expect(hp-foe.hp).toBeGreaterThan(5*bladePower(1));
});
it('lets a dodge cancel pending contact without a second hit from the interrupted stroke',()=>{
  const {b,hp,foe,frame,wait}=duel();
  frame({tap:true});frame({},.02,true);wait(18);
  expect(hp-foe.hp).toBe(2*bladePower(1));expect(b.combo).toBe(1);
});
it('does not reward an empty swing or leave a charge queued on cancellation',()=>{
  const {b,foe,hp,g,frame,wait}=duel();
  frame({tap:true});g.player.z+=6;wait(22);
  expect(b.combo).toBe(0);expect(b.strokeIndex).toBe(1);expect(b.spirit).toBe(0);
  wait(35,{charging:true});frame();wait(25);
  expect(b.winding).toBe(false);expect(foe.hp).toBe(hp);expect(b.heavyAt).toBe(-Infinity);
});
it('lets one semi-auto input play a single sequence and stops after the finisher',()=>{
  const {b,frame,wait,foe,hp}=duel();
  wait(15,{mode:'semi'});expect(foe.hp).toBe(hp);
  frame({mode:'semi',tap:true});wait(123,{mode:'semi'});
  expect(b.combo).toBe(5);expect(hp-foe.hp).toBeCloseTo(6*bladePower(1));
  wait(16,{mode:'auto'});expect(hp-foe.hp).toBeGreaterThan(6*bladePower(1));
});
it('breaks semi-auto on disengaging and never restarts on its own',()=>{
  const {b,g,frame,wait,foe,hp}=duel();
  frame({mode:'semi',tap:true});wait(10,{mode:'semi'});
  g.player.z+=6;wait(20,{mode:'semi'});g.player.z=foe.z+2;wait(30,{mode:'semi'});
  expect(b.combo).toBe(1);expect(hp-foe.hp).toBe(bladePower(1));
});
it('closes on a target, strikes twice on separate beats and respects range and cooldown',()=>{
  const {b,g,frame,wait,foe,hp}=duel();
  g.player.z=foe.z+7;
  frame({rush:true});expect(b.rushAt).toBe(-Infinity);
  g.player.z=foe.z+5;
  frame({rush:true});const time=b.rushAt;
  expect(time).toBeGreaterThan(0);expect(hp).toBe(foe.hp);
  wait(6);expect(hp-foe.hp).toBeCloseTo(bladePower(1)*1.7);
  expect(Math.abs(g.player.z-foe.z)).toBeLessThan(2);
  frame({rush:true});wait(14);
  expect(b.rushAt).toBe(time);expect(hp-foe.hp).toBeCloseTo(bladePower(1)*4.5);
  expect(b.getReadiness(g).rush).toBe(false);
  wait(210);expect(b.getReadiness(g).rush).toBe(true);
});
it('chains out of the returning slash only in semi-auto and allows dodge cancellation',()=>{
  const {b,frame,wait}=duel();
  frame({mode:'semi',rush:true});wait(34,{mode:'semi'});
  expect(b.combo).toBe(1);
  const next=duel();
  next.frame({mode:'semi',rush:true});next.frame({},.02,true);next.wait(35,{mode:'semi'});
  expect(next.hp-next.foe.hp).toBe(2*bladePower(1));
});

it('approaches once on semi tap, lets a movement command cancel, never approaches in manual',()=>{
  const {b,g,foe,hp,frame,wait}=duel();
  g.player.z=foe.z+8;
  frame({mode:'semi',tap:true});expect(b.closing).toBe(true);
  expect(b.cut).toBe(-Infinity);
  wait(48,{mode:'semi'});expect(foe.hp).toBeLessThan(hp);
  const other=duel();
  other.g.player.z=other.foe.z+8;
  other.frame({mode:'semi',tap:true});
  other.r.step(.08,{x:1,z:0,sword:{mode:'semi'},dash:false,pulse:false});
  const here=other.g.player.z;
  other.wait(54,{mode:'semi'});expect(other.g.player.z).toBe(here);
  other.frame({mode:'manual',tap:true});other.wait(18,{mode:'manual'});
  expect(other.g.player.z).toBe(here);expect(other.b.contact).toBe(-Infinity);
});

it('converts a fifth hit into a one-shot crescent on the normal attack button',()=>{
  const {b,g,frame,wait}=duel();
  frame({mode:'semi',tap:true});wait(81,{mode:'semi'});
  expect(b.action(g)).toBe('follow');
  g.charge=0;frame({mode:'semi',tap:true});
  expect(b.crescent).toBeGreaterThan(0);expect(b.action(g)).toBeUndefined();
  const at=b.crescent;
  frame({mode:'semi',tap:true});expect(b.crescent).toBe(at);
});

it('chains perfect dodge into a single closing counter and a stagger, preserving draw',()=>{
  const {b,g,foe,frame,wait}=duel();
  g.strikes.push({...g.player,delay:.22,duration:1,radius:2,source:'boss'});
  frame({mode:'semi'},.02,true);
  expect(b.action(g)).toBe('counter');
  wait(9,{mode:'semi'});frame({mode:'semi',tap:true});
  expect(b.counterAt).toBeGreaterThan(0);expect(b.action(g)).toBeUndefined();
  expect(g.charge).toBe(100);expect(foe.frozen).toBeGreaterThan(0);
  expect(Math.hypot(g.player.x-foe.x,g.player.z-foe.z)).toBeCloseTo(1.25,1);
  wait(32,{mode:'semi'});expect(b.combo).toBeGreaterThanOrEqual(1);
});

it('limits consecutive dodges, expires the counter window and recovers the reserve',()=>{
  const {b,g,frame,wait}=duel();
  g.strikes.push({...g.player,delay:.22,duration:1,radius:2,source:'boss'});
  frame({mode:'semi'},.02,true);expect(b.canEvade(g)).toBe(false);
  wait(18);expect(b.canEvade(g)).toBe(true);
  frame({mode:'semi'},.02,true);wait(19);
  expect(b.canEvade(g)).toBe(false);expect(b.reserve(g.time)).toBe(false);
  wait(30);expect(b.action(g)).toBeUndefined();
  wait(170);expect(b.reserve(g.time)).toBe(true);
});

it('refreshes the rush only on a fully charged hit and clears an inactive hit streak',()=>{
  const {b,g,frame,wait}=duel();
  frame({rush:true});wait(26);expect(b.hits).toBe(2);
  expect(b.getReadiness(g).rush).toBe(false);
  wait(33,{charging:true});frame({release:true});wait(16);
  expect(b.getReadiness(g).rush).toBe(true);
  wait(119);expect(b.hits).toBe(0);
});

it('tracks a distant duel opponent on one press and cancels when the target disappears',()=>{
  const {g,foe,frame,wait,b,hp}=duel();
  g.player.z=8;foe.z=-8;
  frame({tap:true,mode:'semi'});expect(b.closing).toBe(true);
  wait(114,{mode:'semi'});expect(foe.hp).toBeLessThan(hp);
  const other=duel();
  other.g.player.z=8;other.foe.z=-8;
  other.frame({mode:'semi',tap:true});
  const z=other.g.player.z;
  other.foe.hp=0;other.frame({mode:'semi'});
  expect(other.b.closing).toBe(false);expect(other.g.player.z).toBe(z);
});

it('does not carry a buffered precision bonus through an interrupted approach',()=>{
  const {frame,b,foe,g,wait}=duel();
  frame({tap:true,mode:'semi'});wait(11,{mode:'semi'});
  frame({tap:true,mode:'semi'});expect(b.queued).toBe(true);
  b.clearInput();foe.z=g.player.z-7;wait(10,{mode:'semi'});
  frame({tap:true,mode:'semi'});wait(37,{mode:'semi'});
  expect(b.impact.perfect).toBe(false);expect(b.contact).toBeGreaterThan(.6);
});

it('lights each link on contact, not during windup, and clears the meter on consumption',()=>{
  const {b,g,frame,wait}=duel();
  const mode='semi';
  frame({tap:true,mode});expect(b.connected(g.time)).toBe(0);
  wait(10,{mode});expect(b.connected(g.time)).toBe(1);
  wait(9,{mode});expect(b.combo).toBe(2);expect(b.connected(g.time)).toBe(1);
  wait(65,{mode});expect(b.connected(g.time)).toBe(5);
  frame({tap:true,mode});expect(b.connected(g.time)).toBe(0);
});

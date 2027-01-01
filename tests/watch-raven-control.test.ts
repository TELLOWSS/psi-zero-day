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

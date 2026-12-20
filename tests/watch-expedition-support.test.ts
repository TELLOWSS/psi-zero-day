import {expect,it} from 'vitest';
import {WestGate} from '../src/engine/watch-remaster';
import {Shift} from '../src/engine/watch-shift';
import {type ExpeditionSite,applyExpeditionSupport} from '../src/engine/watch-expedition';

const idle={x:0,z:0,dash:false,pulse:false};
function state(site:ExpeditionSite,complete=true){
  const g=new WestGate(site,8,{},undefined,undefined,false,new Shift(8));
  if(complete)g.expedition!.index=g.expedition!.steps.length;
  g.time=180;
  return g;
}
function boss(g:WestGate){
  g.drones.push({id:45,x:3,z:1,hp:500,heavy:true,hit:0,cooldown:1});
}
it('does not award a reserve before completion or in legacy and opening missions',()=>{
  const g=state('plant',false);
  g.player.hp=40;g.step(.05,idle);expect(g.player.hp).toBe(40);
  const classic=new WestGate('plant'),harbor=new WestGate('harbor',1,{},undefined,undefined,false,new Shift(1));
  expect(applyExpeditionSupport(classic,false)).toBe(false);
  expect(applyExpeditionSupport(harbor,false)).toBe(false);
});
it('uses tunnel reserve once only at low charge during a commander fight',()=>{
  const g=state('tunnel');g.charge=30;
  expect(applyExpeditionSupport(g,false)).toBe(false);
  boss(g);expect(applyExpeditionSupport(g,false)).toBe(true);expect(g.charge).toBe(100);
  g.charge=20;
  expect(applyExpeditionSupport(g,false)).toBe(false);expect(g.charge).toBe(20);
});
it('extends one actually fired tower dodge without using reserve on movement',()=>{
  const g=state('tower');boss(g);
  expect(applyExpeditionSupport(g,false)).toBe(false);
  g.step(.02,{...idle,dash:true});
  expect(g.immune).toBeGreaterThan(1);
  expect(g.expedition?.supportUsedAt).toBeDefined();
});
it('heals through normal simulation only while hurt and still alive',()=>{
  const g=state('plant');g.player.hp=55;
  g.step(.03,idle);
  expect(g.player.hp).toBe(79);
  g.player.hp=35;g.step(.03,idle);expect(g.player.hp).toBe(35);
  const down=state('plant');down.player.hp=0;
  expect(applyExpeditionSupport(down,false)).toBe(false);
});
it('does not spend demolition support on a shielded enemy',()=>{
  const g=state('demolition');boss(g);
  g.drones.push({id:46,x:0,z:0,hp:20,relayGuard:true,heavy:false,hit:0,cooldown:1});
  expect(applyExpeditionSupport(g,false)).toBe(false);
  g.drones.pop();
  expect(applyExpeditionSupport(g,false)).toBe(true);expect(g.weak).toBeCloseTo(2.8);
});
it('gives offshore escort one shield only when the threat is near enough',()=>{
  const g=state('offshore');g.rescue='escort';
  g.strikes=[{x:11,z:9,radius:2,delay:.1,duration:.1}];
  expect(applyExpeditionSupport(g,false)).toBe(false);
  g.strikes=[{x:g.player.x,z:g.player.z,radius:2,delay:.1,duration:.1}];
  expect(applyExpeditionSupport(g,false)).toBe(true);expect(g.guard).toBe(1);
  g.guard=0;expect(applyExpeditionSupport(g,false)).toBe(false);
});

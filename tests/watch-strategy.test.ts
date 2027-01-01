import {expect,it} from 'vitest';
import {WestGate} from '../src/engine/watch-remaster';
import {Shift} from '../src/engine/watch-shift';
import {operators,type Gear} from '../src/engine/watch-campaign';
import {maxWarnings} from '../src/engine/watch-encounters';
import {change,dayKST,deployed,readCareer,settleCareer,type Pilot} from '../src/engine/watch-career';
import {legends,readVault,seasonView,weekly,traits,Strategy} from '../src/engine/watch-strategy';
import {Replay} from '../src/ui/watch-remaster/Replay';
import type {Dispatch} from '../src/engine/watch-trials';

const idle={x:0,z:0,dash:false,pulse:false};
const rush:Dispatch={format:'rush',contract:'calm'};
const run=(seed=11,dispatch=rush,pilot?:Pilot)=>new WestGate('harbor',seed,{},undefined,undefined,false,undefined,'harbor',pilot,dispatch);
function advance(g:WestGate,n:number){for(let i=0;i<n;i++)g.step(.1,idle)}
const launch=dayKST(Date.parse('2026-12-28T00:00:00+09:00'));

it('offers distinct seeded traits with each supply and does not carry them to a retry',()=>{
  const g=run(),s=g.strategy;
  const offers=(a:Strategy)=>[0,1,2].map(i=>a.offer(i));
  expect(offers(s)).toEqual(offers(run().strategy));
  expect(offers(s)).not.toEqual(offers(run(913).strategy));
  const deck=[];
  for(let i=0;i<3;i++){
    const row=offers(s);deck.push(...row);
    g.choices=['boost','split','boots'];
    expect(g.equip('scanner')).toBe(false);expect(g.equip(g.choices[i] as Gear)).toBe(true);
    expect(s.traits[i]).toBe(row[i]);
  }
  expect(new Set(deck)).toEqual(new Set(traits));
  expect(s.offer(0)).toBeUndefined();expect(run().strategy.traits).toEqual([]);
});
it('rescue is consumed once, and a dash can charge the pulse',()=>{
  const g=run();
  const pick=(k:'rescue'|'surge')=>{
    for(let seed=1;seed<100;seed++){
      const a=new Strategy(seed,'player');
      const i=[0,1,2].find(j=>a.offer(j)===k);
      if(i!==undefined){a.select(g,i);return a}
    }
    throw Error(k);
  };
  const a=pick('rescue');g.player.hp=0;a.save(g);expect(g.player.hp).toBe(24);
  g.player.hp=0;a.save(g);expect(g.player.hp).toBe(0);
  g.charge=10;pick('surge').onDash(g);expect(g.charge).toBe(22);
});
it('third phase uses two destroyable flanks, respects the warning budget, then resets',()=>{
  const g=run();g.step(.02,idle);
  const b=g.boss!,a=g.strategy;
  b.hp=g.bossCapacity*.26;a.tick(g,.01);expect(a.rage).toBe(false);
  b.hp=g.bossCapacity*.25;a.tick(g,.01);expect(a.rage).toBe(true);
  g.time+=1;a.tick(g,.01);
  expect(g.strikes).toHaveLength(3);
  const f=a.flanks[0]!;
  g.player.x=f.x;g.player.z=f.z;g.charge=100;g.step(.02,{...idle,pulse:true});
  expect(f.live).toBe(false);expect(a.flanks[1]!.live).toBe(true);
  g.time+=6;a.tick(g,.01);expect(g.strikes).toHaveLength(2);
  while(g.strikes.length<maxWarnings-1)g.strikes.push({...g.strikes[0]!});
  g.time+=6;a.tick(g,.01);expect(g.strikes.length).toBeLessThanOrEqual(maxWarnings);
  b.hp=0;g.step(.02,idle);expect(a.rage).toBe(false);expect(a.flanks).toHaveLength(0);
});
it('does not promote a defense lieutenant to the final phase',()=>{
  const g=new WestGate('harbor',1,{},undefined,undefined,false,new Shift(1));
  g.drones.push({x:2,z:-3,hp:8,heavy:true,hit:0,cooldown:5,id:5});
  g.strategy.tick(g,.1);expect(g.strategy.rage).toBe(false);
});
it('protects against two real blasts, leaves rubble and exposes the player on the third',()=>{
  const g=run(),b=g.strategy.covers[0]!;g.step(.01,idle);
  g.player.x=b.x;g.player.z=b.z;
  const hit=()=>{
    g.time+=.5;g.strikes.push({x:b.x,z:b.z,duration:.01,delay:.01,radius:2,source:'boss'});
    g.immune=0;g.step(.02,idle);
  };
  hit();expect(b.hp).toBe(1);hit();expect(b.hp).toBe(0);
  expect(g.player.hp).toBe(g.maxHP);
  hit();expect(g.player.hp).toBeLessThan(g.maxHP);
  expect(g.strategy.cover(g.player)).toBeUndefined();
});
it('summons a distinct teammate, fires, combines with the ultimate and enforces cooldown',()=>{
  for(const op of operators){
    const g=new WestGate('harbor',11,{},{operator:op,difficulty:'standard'},undefined,false,undefined,'harbor',undefined,rush);
    const s=g.strategy;
    expect(s.squadmate).not.toBe(op);
    g.step(.1,idle);g.skill=80;
    g.step(.03,{...idle,call:true,skill:true});
    expect(s.jointCount).toBe(1);expect(s.call(g)).toBe(false);
    expect(g.boss!.hp).toBeLessThan(g.bossCapacity-16);
    g.time=s.until;g.skill=100;g.skillTime=0;g.step(.02,{...idle,skill:true});
    expect(s.jointCount).toBe(1);expect(s.call(g)).toBe(false);
    g.time=s.ready;expect(s.call(g)).toBe(true);
  }
});
it('gates crafting by unlocked relics and parts, keeps originals and persists the equipped fusion',()=>{
  const old=readCareer({scrap:39,unlocked:['harbor','tunnel','tower','plant','demolition','offshore']});
  expect(change(old,'player',{type:'build',value:'eclipse'})).toBe(old);
  for(const profile of [readCareer({scrap:40}),readCareer({...old,scrap:7})])
    expect(change(profile,'player',{type:'build',value:'nova'})).toBe(profile);
  let c=old;
  for(const value of legends){
    c=change(c,'player',{type:'build',value});
    expect(change(c,'player',{type:'build',value})).toBe(c);
  }
  c=change(c,'player',{type:'legend',value:'eclipse'});
  c=change(c,'player',{type:'partner',value:'lim_junho'});
  const saved=readCareer(JSON.parse(JSON.stringify(c)));
  expect(saved.vault.owned).toEqual(legends);expect(saved.scrap).toBe(0);expect(saved.unlocked).toEqual(old.unlocked);
  expect(saved.pilots.lim_junho.legend).toBeUndefined();
  const g=run(12,rush,deployed(saved,'player'));expect(g.strategy.squadmate).toBe('lim_junho');
  expect(g.strategy.covers[0]!.hp).toBe(4);g.step(.01,{...idle,call:true});expect(g.strategy.until-g.time).toBeCloseTo(20);
  const b=g.boss!,hp=b.hp;
  g.player.x=b.x;g.player.z=b.z;g.strategy.onPulse(g);expect(b.hp).toBe(hp-8);
});
it('rotates on Monday KST, grants one weekly payout and both season milestones without double counting',()=>{
  expect(weekly(dayKST(Date.parse('2027-01-03T23:59:59+09:00')))).toEqual(weekly(launch));
  expect(weekly(dayKST(Date.parse('2027-01-04T00:00:00+09:00')))).not.toEqual(weekly(launch));
  let c=readCareer();
  for(let i=0;i<5;i++){
    const day=launch+i*7,config=weekly(day);
    for(let repeat=0;repeat<2;repeat++){
      const g=run(11,config),a=g.trial!;
      a.completed=5;a.bossWins=a.format==='rush'?12:1;g.status='clear';
      c=settleCareer(c,g,day)!;
      expect(g.payout?.seasonPay).toBe(repeat?0:[5,13,5,21,5][i]);
      expect(settleCareer(c,g,day)).toBeUndefined();
    }
    expect(c.vault.weeks.length).toBe(1+i%4);
  }
  expect(seasonView(c.vault,weekly(launch+28).week!).done).toBe(true);
  expect(readVault({weeks:[-1,1,1,7]}).weeks).toEqual([1]);
});
it('rejects failed, stale and non-weekly operations for seasonal credit',()=>{
  for(const config of [weekly(launch),rush,{...weekly(launch),week:undefined}]){
    const g=run(12,config);g.status='down';
    expect(settleCareer(readCareer(),g,launch)?.vault.weeks).toEqual([]);
  }
  const expired=run(9,weekly(launch));expired.trial!.completed=5;expired.status='clear';
  expect(settleCareer(readCareer(),expired,launch+7)?.vault.weeks).toEqual([]);
});
it('records a bounded, independent 3D highlight with playback controls and no reward mutation',()=>{
  const g=run(),r=new Replay();
  advance(g,2);r.record(g);
  for(let i=0;i<400;i++){
    g.time+=.05;g.player.x=Math.sin(i);
    if(i===90)g.cue('skill',g.player);
    if(i===180)g.cue('finish',g.boss!);
    r.record(g);
  }
  expect(r.kind).toBe('boss');expect(r.frames.length).toBeLessThanOrEqual(130);
  expect(r.duration).toBeGreaterThan(5);expect(r.duration).toBeLessThanOrEqual(6.01);
  const first=r.advance(0);expect(first.boss).toBe(first.drones[0]);expect(first.boss).not.toBe(g.boss);
  const before=JSON.stringify(g);r.toggle();r.slow=true;r.advance(1);
  expect(r.cursor).toBeCloseTo(.5);r.seek(999);expect(r.playing).toBe(false);
  r.toggle();expect(r.cursor).toBe(0);expect(JSON.stringify(g)).toBe(before);
});

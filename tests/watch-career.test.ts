import {it,expect} from 'vitest';
import {WestGate} from '../src/engine/watch-remaster';
import {Shift} from '../src/engine/watch-shift';
import {operators,type Operator} from '../src/engine/watch-campaign';
import {missions} from '../src/engine/watch-route';
import {boardKey,bonuses,challengeFor,change,dayKST,inheritClear,level,readCareer,settleCareer,type Pilot} from '../src/engine/watch-career';

function run(id:Operator='player',p:Pilot={xp:0,tier:0},long=false){
  return new WestGate('harbor',9,{}, {operator:id,difficulty:'standard'},undefined,false,long?new Shift(9):undefined,'harbor',p);
}
const today=dayKST(Date.parse('2027-01-01T07:15:00+09:00'));
const idle={x:0,z:0,dash:false,pulse:false};

it('awards a run once and isolates pilot XP, shared parts, and the clearing rig',()=>{
  const old=readCareer(),g=run('kang_taesik');
  expect(settleCareer(old,g,today)).toBeUndefined();
  g.status='clear';g.time=82;
  const next=settleCareer(old,g,today)!;
  expect(g.payout).toMatchObject({rank:1,record:true,unlock:'harbor',levelUp:true});
  expect(next.unlocked).toEqual(['harbor']);expect(old.unlocked).toEqual([]);
  expect(level(next.pilots.kang_taesik)).toBe(2);
  expect(next.pilots.player.xp).toBe(0);
  expect(next.scrap).toBeGreaterThanOrEqual(3);
  expect(settleCareer(next,g,today)).toBeUndefined();
  const down=run();down.kills=44;down.status='down';
  const loss=settleCareer(old,down,today)!;
  expect(loss.unlocked).toEqual([]);expect(loss.pilots.player.xp).toBe(50);
  expect(loss.boards).toEqual({});
});

it('unlocks all twelve stage items from clear data without fabricating a score history',()=>{
  const c=readCareer();
  expect(change(c,'player',{type:'relic',value:'harbor'})).toBe(c);
  for(const id of missions){
    inheritClear(c,id,'hard','defense',8000);
    inheritClear(c,id,'hard','defense',4500);
    const loaded=readCareer(JSON.parse(JSON.stringify(c)));
    expect(loaded.boards[boardKey(id,'hard','defense')]).toEqual({best:8000,rows:[]});
    const worn=change(loaded,'player',{type:'relic',value:id});
    expect(worn.pilots.player.relic).toBe(id);
    const p=worn.pilots.player,stats=bonuses(p),g=run('player',p);
    expect([g.maxHP,g.charge,g.skill]).toEqual([100+stats.hp,50+stats.pulse,25+stats.focus]);
    expect(change(worn,'player',{type:'relic'}).pilots.player.relic).toBeUndefined();
  }
  expect(c.unlocked).toHaveLength(12);
});

it('respects upgrade prices, caps, skill locks and module option switching',()=>{
  let c=readCareer();
  expect(change(c,'player',{type:'path',value:'drive'})).toBe(c);
  expect(change(c,'player',{type:'upgrade'})).toBe(c);
  expect(change(c,'player',{type:'option',value:'scan'})).toBe(c);
  c.scrap=27;c.pilots.player.xp=1500;
  for(const balance of [24,16,0]){
    c=change(c,'player',{type:'upgrade'});expect(c.scrap).toBe(balance);
  }
  expect(change(c,'player',{type:'upgrade'})).toBe(c);
  c=change(c,'player',{type:'path',value:'drive'});
  c=change(c,'player',{type:'path',value:'guard'});
  expect(c.pilots.player.path).toBe('guard');
  expect(c.pilots.kang_taesik.tier).toBe(0);
  for(const opt of ['cell','kit','scan'] as const){
    c=change(c,'player',{type:'option',value:opt});
    const g=run('player',c.pilots.player),a=g.tactics;
    expect([g.charge,g.skill,g.moduleCooldown]).toEqual([65,30,12]);
    g.player.hp=80;g.time=12;a.tick(g,.01);a.respond(g,'intercept');
    g.kills=a.quota;a.tick(g,.01);
    expect([g.skill,g.player.hp,g.weak]).toEqual([opt==='cell'?92:84,opt==='kit'?86:80,opt==='scan'?3:0]);
    g.time=23.9;a.reflect(g);expect(a.uses).toBe(1);
    g.time=24;a.reflect(g);expect(a.uses).toBe(2);
  }
});

it.each(operators)('applies the selected %s branch only on the correct trigger',id=>{
  const g=run(id,{xp:500,tier:0,path:'drive'});
  g.player.hp=50;g.skill=100;g.charge=0;
  g.step(.01,{...idle,skill:true});
  expect(g.charge).toBeCloseTo(25.04);
  if(id==='player')expect(g.skillTime).toBeCloseTo(3.65);
  if(id==='kang_taesik')expect(g.player.hp).toBe(62);
  if(id==='yoon_sungho')expect(g.guard).toBe(1);
  if(id==='lee_jaehoon')expect(g.skillTime).toBe(5);
  if(id==='lim_junho')expect(g.skillTime).toBeCloseTo(5.2);
  if(id==='safety_monitor')expect(g.skillTime).toBe(8);
  const h=run(id,{xp:500,tier:0,path:'guard'});
  h.player.hp=50;h.skill=0;h.counter.evade(h);expect(h.skill).toBe(0);
  h.strikes.push({x:h.player.x,z:h.player.z,radius:1,delay:.2,duration:1});
  h.counter.evade(h);
  expect(h.skill).toBe(id==='player'?26:18);
  if(id==='kang_taesik')expect(h.player.hp).toBe(55);
  if(id==='yoon_sungho')expect(h.weak).toBe(1.6);
  if(id==='lee_jaehoon')expect(h.counter.speed(1.5)).toBe(1.5);
  if(id==='lim_junho')expect(h.immune).toBe(1.2);
  if(id==='safety_monitor')expect(h.strikes[0]?.delay).toBeCloseTo(.55);
});

it('pays once per KST calendar day and Monday week, including across the UTC date boundary',()=>{
  const sunday=dayKST(Date.parse('2027-01-03T14:59:59Z')),monday=dayKST(Date.parse('2027-01-03T15:00:00Z'));
  expect(monday).toBe(sunday+1);
  let c=readCareer();
  for(let i=0;i<9;i++){
    const g=run();g.status='clear';g.time=75;g.tactics.completed=1;g.counter.count=2;g.kills=30;
    c=settleCareer(c,g,sunday)!;
    expect(g.payout?.day).toBe(i===0);
  }
  expect(c.scrap).toBe(9*4+2+7);
  for(const period of ['day','week'] as const){
    const q=challengeFor(c,period,sunday);
    expect(q.value).toBe(q.need);
    expect(challengeFor(c,period,monday).value).toBe(0);
  }
  const g=run();g.status='clear';g.time=82;g.kills=45;g.tactics.completed=1;
  c=settleCareer(c,g,monday)!;
  expect(g.payout?.day).toBe(true);
  expect(challengeFor(c,'day',sunday)).toEqual(challengeFor(c,'day',monday));
});

it('ranks the top five clears independently by site, mode and difficulty, using time to break ties',()=>{
  let c=readCareer();
  for(const seconds of [90,66,65,45,44,47,40]){
    const g=run();g.time=seconds;g.status='clear';g.kills=20;
    if(seconds===40)g.player.hp-=8;
    c=settleCareer(c,g,today)!;
  }
  const g=run('player',undefined,true);g.time=290;g.status='clear';c=settleCareer(c,g,today)!;
  const k=boardKey('harbor','standard','relay');
  expect(c.boards[k]!.rows.map(r=>r.seconds)).toEqual([40,44,45,47,65]);
  expect(c.boards[boardKey('harbor','standard','defense')]!.rows).toHaveLength(1);
  expect(c.boards[boardKey('harbor','hard','relay')]).toBeUndefined();
  expect(c.boards[boardKey('dam','standard','relay')]).toBeUndefined();
});
it('discards unsupported equipment, invalid pilots and malformed ranking entries',()=>{
  const c=readCareer({scrap:-2,pilots:{player:{tier:99,xp:-1,relic:'dam',path:'guard',option:'cell'}},
    unlocked:['bogus'],boards:{'harbor/standard/relay':{rows:[null,{operator:'bogus',score:10,seconds:45}]}}});
  expect(c.pilots.player).toEqual(readCareer().pilots.player);
  expect(c.unlocked).toHaveLength(0);expect(c.scrap).toBe(0);
  expect(c.boards['harbor/standard/relay']?.rows).toHaveLength(0);
});

// @vitest-environment node
import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {RavenRun,bladePower,levelCap,threshold,ravenLevel,readRaven} from '../src/engine/watch-raven';
import {missions} from '../src/engine/watch-route';
import {WestGate} from '../src/engine/watch-remaster';
import {openRaven} from '../src/ui/watch-remaster/RavenAccess';

const idle={x:0,z:0,dash:false,pulse:false};
const sortie=()=>new RavenRun('rush','harbor',1,readRaven());
it('keeps the development fighter out of regular campaign and public trials',()=>{
  expect(new WestGate().blade).toBeUndefined();
  expect(new WestGate('harbor',2,{},undefined,undefined,false,undefined,'harbor',undefined,
    {format:'rush',contract:'calm'}).blade).toBeUndefined();
});
it('launches all twelve districts with both trial formats',()=>{
  for(const site of missions)for(const format of ['rush','survival'] as const){
    const r=new RavenRun(format,site,5,readRaven());
    r.step(.05,idle);
    expect(r.game.mission).toBe(site);
    expect(r.game.drones.length).toBeGreaterThan(0);
    expect(r.game.blade).toBe(r.blade);
    expect(r.game.trial?.format).toBe(format);
  }
});
it('slashes at melee range with a five-cut finisher, no passive drone shots',()=>{
  const r=sortie(),g=r.game;
  r.step(.1,idle);const b=g.boss!,hp=b.hp;
  for(let i=0;i<5;i++)r.step(.12,idle);
  expect(b.hp).toBe(hp);
  g.player.x=b.x;g.player.z=b.z+2;
  for(let i=0;i<5;i++)for(let k=0;k<4;k++)r.step(.08,idle);
  expect(r.blade.combo).toBe(5);
  expect(b.hp).toBeLessThan(hp-5*bladePower(1));
  expect(g.effects.some(e=>e.kind==='beam')).toBe(false);
});
it('checks drawing range and spends each ability only once',()=>{
  const r=sortie(),g=r.game;
  r.step(.05,{...idle,pulse:true});
  expect(g.charge).toBe(100);
  g.player.x=g.boss!.x;g.player.z=g.boss!.z+6;
  r.step(.016,{...idle,pulse:true});
  expect(g.charge).toBeLessThan(1);
  expect(Math.abs(g.boss!.z-g.player.z)).toBeCloseTo(1.25,1);
  g.skill=100;r.step(.016,{...idle,skill:true});
  expect(g.skill).toBeLessThan(1);
  expect(r.blade.storm).toBeGreaterThan(0);
  expect(g.halted).toBe(false);
});
it('preserves a single payout per kill, applies level bonuses to the next run and caps progress',()=>{
  const r=sortie(),g=r.game;
  r.step(.05,idle);g.boss!.hp=0;
  expect(r.step(.05,idle)).toBe(true);
  expect(r.save).toEqual({xp:65,rush:1,survival:0});
  expect(r.step(.05,idle)).toBe(false);
  expect(g.choices).toHaveLength(0);
  expect(r.blade.level).toBe(1);
  const next=new RavenRun('survival','wind',4,readRaven(JSON.parse(JSON.stringify(r.save))));
  expect(next.blade.level).toBe(2);
  expect(next.game.maxHP).toBe(g.maxHP+3);
  expect(ravenLevel(readRaven({xp:1e9}).xp)).toBe(levelCap);
  expect(readRaven({xp:-3,survival:NaN,rush:100})).toEqual({xp:0,survival:0,rush:12});
  expect(threshold(2)).toBe(40);
});
it('rejects an incorrect passphrase on the actual sealed asset',async()=>{
  const bytes=Uint8Array.from(readFileSync('public/watch-remaster/raven.bin'));
  expect(bytes.length).toBeGreaterThan(10000);
  await expect(openRaven('invalid-test-input',bytes.buffer)).rejects.toMatchObject({name:'OperationError'});
});
it('advertises draw only within reach of a live target and never wastes a charged skill between waves',()=>{
  const r=sortie(),g=r.game;
  g.skill=100;
  const ready=()=>r.blade.getReadiness(g);
  expect(ready()).toEqual({draw:false,target:false,skill:false});
  r.step(.05,idle);
  const b=g.boss!;
  g.player.x=b.x;g.player.z=b.z+7.01;
  expect(ready()).toEqual({draw:false,target:true,skill:true});
  g.player.z=b.z+7;
  expect(ready().draw).toBe(true);
  g.charge=99;
  expect(ready().draw).toBe(false);
  b.hp=0;
  r.step(.05,{...idle,skill:true});
  expect(g.skill).toBe(100);
  expect(ready().skill).toBe(false);
});
it('counts down rush only and stops the clock at zero',()=>{
  const r=sortie();
  expect(r.secondsLeft).toBe(540);
  r.game.time=510.01;
  expect(r.secondsLeft).toBe(30);
  r.game.time=539.95;r.step(.1,idle);
  expect(r.game.status).toBe('timeout');
  expect(r.secondsLeft).toBe(0);
  expect(new RavenRun('survival','wind',9,readRaven()).secondsLeft).toBeUndefined();
});
it('reports earned levels separately from the deployed stats and fills the last bar at cap',()=>{
  const r=sortie();
  expect(r.progress).toEqual({level:1,max:false,goal:40,value:0,remaining:40});
  r.step(.05,idle);r.game.boss!.hp=0;r.step(.05,idle);
  expect(r.progress).toEqual({level:2,max:false,goal:50,value:25,remaining:25});
  expect(r.blade.level).toBe(1);
  const capped=new RavenRun('rush','harbor',4,readRaven({xp:threshold(levelCap)-1}));
  capped.step(.05,idle);capped.game.boss!.hp=0;capped.step(.05,idle);
  expect(capped.gained).toBe(1);
  expect(capped.progress).toMatchObject({level:levelCap,max:true,remaining:0,value:capped.progress.goal});
});

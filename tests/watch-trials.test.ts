import {it,expect} from 'vitest';
import {WestGate} from '../src/engine/watch-remaster';
import {contracts,readService,recordId,shadowRoutes,type Format,type Contract} from '../src/engine/watch-trials';
import {missions,terrain,type Mission} from '../src/engine/watch-route';
import {capacity,maxWarnings} from '../src/engine/watch-encounters';
import {operators,type Difficulty} from '../src/engine/watch-campaign';
import {awakened,change,deployed,inheritClear,link,readCareer,settleCareer} from '../src/engine/watch-career';

const idle={x:0,z:0,pulse:false,dash:false};
function run(format:Format,contract:Contract='calm',id:Mission='harbor',difficulty:Difficulty='standard'){
  return new WestGate(terrain(id),7,{}, {difficulty,operator:'player'},undefined,false,undefined,id,undefined,{format,contract});
}
function equip(g:WestGate){
  if(g.choices.length)expect(g.equip(g.choices[0]!)).toBe(true);
}
function clearEnemies(g:WestGate){
  for(const d of g.drones)d.hp=0;
  g.step(.05,idle);
}
function wave(g:WestGate){
  const a=g.trial!,start=a.completed;
  for(let n=0;n<500&&a.completed===start;n++){
    g.step(.15,idle);clearEnemies(g);
  }
  expect(a.completed).toBe(start+1);
  equip(g);
}
it('survives past all fixed timers, repeats bosses, extracts and settles exactly once',()=>{
  const g=run('survival','gale','dam','hard'),a=g.trial!;
  expect(g.machinery).toBeUndefined();expect(a.extract(g)).toBe(false);
  g.time=800;
  for(let i=1;i<=16;i++){
    wave(g);
    expect(a.bossWins).toBe(Math.floor(i/5));expect(g.status).toBe('active');
    expect(a.paid).toBe(i>=5);
  }
  expect(g.loot).toHaveLength(3);expect(a.extract(g)).toBe(true);
  const old=readCareer();inheritClear(old,'dam','hard','relay',4010);
  const saved=settleCareer(old,g,20000)!;
  expect(saved.boards).toEqual(old.boards);expect(saved.unlocked).toEqual(old.unlocked);
  expect(g.payout?.medals).toEqual(expect.arrayContaining(['five','fifteen','storm','veteran']));
  expect(g.payout!.scrap).toBeGreaterThanOrEqual(15);
  expect(settleCareer(saved,g,20000)).toBeUndefined();expect(a.extract(g)).toBe(false);
  expect(readCareer(JSON.parse(JSON.stringify(saved))).service.records['dam/hard/survival/gale']!.progress).toBe(16);
});
it('bounds simultaneous hostiles and warnings in later waves and keeps completed progress on defeat',()=>{
  const g=run('survival','thunder','rail','extreme'),a=g.trial!;
  wave(g);a.round=150;g.immune=90;
  for(let i=0;i<260;i++){
    g.step(.15,idle);
    expect(g.drones.length).toBeLessThanOrEqual(capacity.extreme);
    expect(g.strikes.length).toBeLessThanOrEqual(maxWarnings);
  }
  expect(a.reserves).toBeGreaterThan(0);
  g.player.hp=0;g.step(.01,idle);
  expect(g.status).toBe('down');expect(a.paid).toBe(false);
  expect(settleCareer(readCareer(),g,100)?.service.records['rail/extreme/survival/thunder']?.progress).toBe(1);
});
it('rotates all twelve leaders, restarts armor and stops after the last kill',()=>{
  const g=run('rush','calm','solar'),a=g.trial!,seen=new Set<Mission>(),moves=new Set();
  for(let i=0;i<12;i++){
    for(let j=0;j<20&&!g.boss;j++)g.step(.15,idle);
    expect(g.boss).toBeDefined();expect(g.broken).toBe(false);expect(g.drones).toHaveLength(1);
    seen.add(a.commander);moves.add(a.attack(g));g.broken=true;
    clearEnemies(g);equip(g);
  }
  expect(seen).toEqual(new Set(missions));expect(moves.size).toBe(12);
  expect(a.progress).toBe(12);expect(g.status).toBe('clear');expect(a.paid).toBe(false);
  expect(settleCareer(readCareer(),g,100)?.service.earned).toContain('rush');
});
it('requires three ordered actions on each map and collects twelve different hidden encounters',()=>{
  let c=readCareer();
  const routes=new Set(),attacks=new Set();
  for(const id of missions){
    const g=run('secret','whiteout',id),a=g.trial!;
    routes.add(shadowRoutes[id].join('/'));
    for(const action of shadowRoutes[id]){
      const s=a.seal!;
      expect(s.action).toBe(action);expect(g.boss).toBeUndefined();
      g.player.x=s.x;g.player.z=s.z;g.step(.1,idle);expect(a.seal!.index).toBe(s.index);
      if(action==='hold')for(let i=0;i<10;i++)g.step(.12,idle);
      else g.step(.02,{...idle,[action]:true});
      expect(a.progress).toBe(s.index+1);equip(g);
    }
    expect(a.seal).toBeUndefined();
    for(let i=0;i<12;i++)g.step(.15,idle);
    expect(g.boss).toBeDefined();attacks.add(a.attack(g));
    clearEnemies(g);expect(g.status).toBe('clear');
    c=settleCareer(c,g,100)!;
    expect(c.service.secrets).toContain(id);
  }
  expect(routes.size).toBe(12);expect(attacks.size).toBe(12);
  expect(c.service.earned.filter(m=>m==='shadow')).toHaveLength(1);
  expect(c.service.earned).toContain('collector');expect(c.unlocked).toHaveLength(0);
  const titled=change(c,'player',{type:'title',value:'collector'});
  expect(readCareer(titled).service.title).toBe('collector');
  expect(change(titled,'player',{type:'title',value:'rush'})).toBe(titled);
  expect(change(titled,'player',{type:'title'}).service.title).toBeUndefined();
});
it('uses the deadline before a simultaneous kill and separates partial records by contract',()=>{
  let c=readCareer();
  for(const contract of contracts){
    const g=run('rush',contract);
    wave(g);g.time=g.limit-.01;g.step(.02,idle);
    expect(g.status).toBe('timeout');expect(g.trial!.paid).toBe(false);
    c=settleCareer(c,g,100)!;
    expect(c.service.records[recordId(g.mission,g.difficulty,g.trial!.config)]?.progress).toBe(1);
  }
  expect(Object.keys(c.service.records)).toHaveLength(4);
  expect(c.service.earned).not.toContain('rush');
  expect(readService({records:{bad:{score:5,progress:3}},earned:['rush','rush']})).toMatchObject({records:{},earned:['rush']});
});
it('changes movement, strike telegraph and passive pulse generation',()=>{
  const a=run('rush','gale'),b=run('rush','thunder'),c=run('rush','whiteout');
  for(const g of [a,b,c]){g.charge=0;g.step(.1,idle)}
  expect(a.player.x).toBeGreaterThan(0);expect(c.charge).toBeCloseTo(.6*b.charge);
  b.time=4.99;b.step(.02,idle);expect(b.strikes.some(s=>s.source==='site'&&s.delay>1.5)).toBe(true);
});
it('enables each set only when a recovered pair has one piece equipped',()=>{
  const keys=new Set();
  for(const id of missions){
    let c=readCareer({unlocked:[id]});
    c=change(c,'player',{type:'relic',value:id});
    const pair=link(c,id);
    expect(deployed(c,'player').set).toBeUndefined();
    c.unlocked.push(pair.other);keys.add(pair.key);
    expect(deployed(c,'player').set).toBe(pair.key);
    expect(deployed(c,'lim_junho').set).toBeUndefined();
    expect(deployed(change(c,'player',{type:'relic'}),'player').set).toBeUndefined();
  }
  expect(keys.size).toBe(6);
});
it('evolves all six ultimates after training with either branch',()=>{
  expect(awakened({xp:899,tier:3,path:'drive'})).toBe(false);
  expect(awakened({xp:900,tier:0})).toBe(false);
  for(const operator of operators){
    const g=new WestGate('harbor',9,{},{operator,difficulty:'standard'},undefined,false,undefined,'harbor',
      {xp:900,tier:0,path:'guard'});
    g.skill=100;g.charge=0;g.player.hp=40;
    const d={id:1,x:0,z:-4,hp:60,cooldown:2,heavy:false,hit:0,frozen:0};
    g.drones.push(d);g.step(.01,{...idle,skill:true});
    switch(operator){
      case 'player':expect(g.charge).toBe(100);expect(g.guard).toBe(1);break;
      case 'kang_taesik':expect(g.player.hp).toBe(65);break;
      case 'yoon_sungho':expect(d.hp).toBe(48);break;
      case 'lee_jaehoon':expect(g.counter.speed(5)).toBeGreaterThan(1);break;
      case 'lim_junho':expect(g.skillTime).toBe(6);break;
      case 'safety_monitor':expect(d.frozen).toBeGreaterThan(2);break;
    }
  }
});

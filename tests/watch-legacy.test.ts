import {it,describe,expect} from 'vitest';
import {WestGate,gate,distance,type Point,type Flyer} from '../src/engine/watch-remaster';
import {readLegacy,settle,rank,finaleOpen,incident,advanceZone,inside} from '../src/engine/watch-legacy';
import {sites,operators,type Records,saveClear,type Site,evolution,finalEvolution} from '../src/engine/watch-campaign';

const idle={x:0,z:0,pulse:false,dash:false};
const full:Records=Object.fromEntries(sites.map(s=>[s,{stars:3,best:1}]));
const crew=()=>readLegacy({team:sites,signals:sites});
const unit=(x=3,heavy=false):Flyer=>({x,z:5,id:1,heavy,hp:80,hit:0,cooldown:10});
describe('Watch legacy and finale',()=>{
  it('rejects invalid collections and unearned assistance',()=>{
    const b=readLegacy({team:['tower','tower','invalid'],signals:5,support:'plant',plans:{storm:['bad']}});
    expect(b.team).toEqual(['tower']);expect(b.support).toBeUndefined();
    expect(rank(b,'storm')).toBe(0);expect(finaleOpen(b,full)).toBe(false);
    expect(new WestGate('tower',33,full,undefined,b,true).finale).toBe(false);
  });
  it('only banks new discoveries on extraction and never doubles progress',()=>{
    let book=readLegacy();
    const g=new WestGate();
    g.found=true;g.switched=true;g.usedSkill=true;g.broken=true;g.rescue='safe';g.loot=['split','boost','scanner'];
    g.status='down';expect(settle(book,g)).toBe(book);
    g.status='clear';book=settle(book,g);expect(book.trained).toEqual(['player']);
    expect(book.support).toBe('harbor');expect(rank(book,'storm')).toBe(1);
    expect(settle(book,g)).toEqual(book);
    for(const site of ['tower','offshore'] as const){
      const other=new WestGate(site);other.status='clear';other.loot=g.loot;
      book=settle(book,other);
    }
    expect(rank(book,'storm')).toBe(2);expect(rank({...book,parts:[]},'storm')).toBe(1);
    const awake=new WestGate('tower',1,{},undefined,book);awake.loot=g.loot;
    awake.drones=[unit(),unit(4),unit(5),unit(6)];awake.step(1/60,idle);
    expect(awake.drones[3]!.hp).toBe(77);
  });
  it.each(operators)('requires a charged deliberate input for %s',operator=>{
    const g=new WestGate('tower',7,{}, {operator,difficulty:'standard'});
    g.drones=[unit(),unit(4),unit(5)];
    g.step(1/60,{...idle,skill:true});expect(g.usedSkill).toBe(false);
    g.skill=100;g.step(1/60,{...idle,skill:true});
    expect(g.usedSkill).toBe(true);expect(g.skill).toBeLessThan(1);
    if(operator==='player')expect(g.drones[0]?.frozen).toBeGreaterThan(2);
    if(operator==='kang_taesik')expect(g.immune).toBeCloseTo(4-1/60);
    if(operator==='yoon_sungho')expect(g.drones[1]!.hp).toBe(64);
    if(operator==='lee_jaehoon')expect(g.drones[2]!.hp).toBe(78);
    if(operator==='safety_monitor')expect(g.weak).toBeCloseTo(6-1/60);
    if(operator==='lim_junho'){
      g.step(.1,{...idle,dash:true});for(let i=0;i<6;i++)g.step(.1,idle);
      expect(g.dash).toBe(0);
    }
    g.step(.1,{...idle,skill:true});expect(g.effects.filter(e=>e.kind==='skill')).toHaveLength(1);
  });
  it.each(sites)('triggers the selected %s teammate exactly once',support=>{
    const g=new WestGate('harbor',1,{},undefined,{...crew(),support});
    g.player.hp=30;g.drones=[unit(4,true),unit(),unit(),unit(),unit()];
    g.strikes=[{x:0,z:0,duration:1,delay:1,radius:1}];
    g.zone=incident('tunnel',0,0,g.player);g.zone.age=.6;
    g.step(.1,idle);expect(g.assisted).toBe(true);
    if(support==='harbor')expect(g.strikes[0]?.delay).toBeGreaterThan(2);
    if(support==='tunnel')expect(g.charge).toBe(100);
    if(support==='tower')expect(g.guard).toBe(1);
    if(support==='plant')expect(g.weak).toBeGreaterThan(2);
    if(support==='demolition')expect(g.drones[1]?.frozen).toBeGreaterThan(1);
    if(support==='offshore')expect(g.player.hp).toBe(55);
    g.step(.1,idle);expect(g.effects.filter(e=>e.kind==='support')).toHaveLength(1);
  });
  it('requires a side angle to break the marked component',()=>{
    const g=new WestGate('harbor',1);g.wave=3;g.drones=[unit(3,true)];g.part=1;
    g.step(.1,idle);expect(g.broken).toBe(false);
    g.player.x=7;for(let i=0;i<4;i++)g.step(.1,idle);
    expect(g.broken).toBe(true);expect(g.partTarget).toBeUndefined();expect(g.weak).toBeGreaterThan(2);
  });
  it('reserves a warning second for all six zones',()=>{
    for(const id of sites){
      const a=incident(id,71,1,gate);
      expect(inside(a,a)).toBe(false);advanceZone(a,1.1);expect(inside(a,a)).toBe(true);
    }
  });
  it('holds the gate for the six-site crisis and requires a three-star rescue',()=>{
    const book=crew(),g=new WestGate('harbor',42,full,undefined,book,true);
    expect(g.finale).toBe(true);g.wave=3;Object.assign(g.player,gate);
    g.rescue='escort';g.switched=true;g.step(.1,idle);expect(g.status).toBe('active');
    const seen=new Set<string>();
    for(let i=0;i<350&&g.status==='active';i++){
      g.immune=2;g.step(.1,idle);if(g.zone)seen.add(g.zone.site);
    }
    expect([...seen]).toEqual(sites);expect(g.status).toBe('clear');
    expect(settle(book,g).ending).toBe(true);g.switched=false;expect(settle(book,g).ending).toBe(false);
  });
});

it('unlocks the finale through six input-only rescues and finishes the chain',()=>{
  let book=readLegacy(),records:Records={};
  function run(site:Site,finale=false){
    const g=new WestGate(site,71,records,{operator:'kang_taesik',difficulty:'story'},book,finale);

    for(let i=0;i<60*120&&g.status==='active';i++){
      if(g.choices.length){
        const now=g.time;
        g.step(.15,{x:1,z:0,dash:true,pulse:true});
        expect(g.time).toBe(now);
        const finish=g.choices.find(item=>finalEvolution([...g.loot,item]));
        const pick=finish??g.choices.find(item=>evolution([...g.loot,item]))??g.choices.find(item=>item==='boost')??g.choices[0]!;
        expect(g.equip(pick)).toBe(true);expect(g.equip(pick)).toBe(false);
      }
      let dest:Point|undefined;
      if(g.showWorker&&g.rescue==='waiting')dest=g.worker;
      else if(g.showPanel)dest=g.panel;
      else if(g.trace)dest=g.beacon;
      else if(g.objective==='relay')dest=g.targets[g.wave===1?0:1];
      else if(g.objective==='exit')dest=gate;
      else if(g.boss&&distance(g.player,g.boss)>6)dest=g.boss;
      const danger=g.strikes.find(s=>distance(s,g.player)<s.radius+.35&&s.delay<.82);
      if(danger&&g.channel===-1){
        const exits=[{x:0,z:1},{x:0,z:-1},{x:1,z:0},{x:-1,z:0}].map(({x,z})=>({x:g.player.x+x*3.6,z:g.player.z+z*3.6}));
        const escape=exits.find(p=>Math.abs(p.x)<=12&&Math.abs(p.z)<=10&&g.strikes.every(s=>distance(p,s)>s.radius+.2));
        if(escape)dest=escape;
      }
      const move=dest&&distance(g.player,dest)>.5;
      g.step(1/60,{x:move?dest!.x-g.player.x:0,z:move?dest!.z-g.player.z:0,dash:false,skill:g.skill===100,pulse:g.charge===100&&(!!g.boss||g.drones.length>=5)});
    }
    expect(g.status,site).toBe('clear');
    expect(g.stars).toBe(3);
    expect(g.finale).toBe(finale);
    if(!finale)expect(g.found).toBe(true);
    else expect(g.crises).toBe(6);
    records=saveClear(records,site,g.stars,g.score);
    book=settle(book,g);
  }
  for(const site of sites)run(site);
  expect(finaleOpen(book,records)).toBe(true);
  run('offshore',true);
  expect(book.ending).toBe(true);
});

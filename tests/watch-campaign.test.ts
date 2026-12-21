import {describe,it,expect} from 'vitest';
import {WestGate,distance,gate,type Point} from '../src/engine/watch-remaster';
import {operators,difficulties,finalEvolution,type Loadout,draft,evolution,gear,mastery,readRecords,saveClear,sites,type Site} from '../src/engine/watch-campaign';

function play(site:Site,seed:number,loadout?:Loadout){
  const g=new WestGate(site,seed,{},loadout);
  const seen=new Set<string>();
  for(let i=0;i<60*120&&g.status==='active';i++){
    if(g.choices.length){
      const now=g.time;
      g.step(.15,{x:1,z:0,dash:true,pulse:true});
      expect(g.time).toBe(now);
      const finish=loadout&&g.choices.find(item=>finalEvolution([...g.loot,item]));
      const pick=finish??g.choices.find(item=>evolution([...g.loot,item]))??g.choices.find(item=>item==='boost')??g.choices[0]!;
      expect(g.equip(pick)).toBe(true);expect(g.equip(pick)).toBe(false);
    }
    let dest:Point|undefined;
    if(g.showWorker&&g.rescue==='waiting')dest=g.worker;
    else if(g.showPanel)dest=g.panel;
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
    g.step(1/60,{x:move?dest!.x-g.player.x:0,z:move?dest!.z-g.player.z:0,dash:!!g.boss&&g.counter.danger(g)<=.24,pulse:!!g.boss&&g.charge===100&&distance(g.player,g.boss)<7.5});
    if(g.hazardActive)seen.add('event');
    if(g.boss)seen.add('boss');
    if(g.secondPhase)seen.add('phase');
  }
  return {g,seen};
}

describe('Signal Watch campaign',()=>{
  it.each(sites)('can rescue, activate the controls and extract through inputs at %s',site=>{
    const {g,seen}=play(site,71);
    expect([...seen]).toEqual(['event','boss','phase']);
    expect(g.status).toBe('clear');
    expect(g.stars).toBe(3);
    expect(g.loot.length).toBe(3);
    expect(g.combo).toBeDefined();
  });
  it.each(difficulties)('has a three-star input route for every operator and site on %s',difficulty=>{
    for(const operator of operators)for(const site of sites){
      const completed=[71,42,137,509,103].some(seed=>{
        const {g}=play(site,seed,{operator,difficulty});
        return g.stars===3&&!!g.final;
      });
      expect(completed,operator+' / '+site).toBe(true);
    }
  },30000);
  it('offers one available matching evolution and three unique items',()=>{
    for(const item of gear)for(let seed=0;seed<120;seed++){
      const options=draft(seed,[item]);
      expect(new Set(options).size).toBe(3);
      expect(options).not.toContain(item);
      expect(options.some(g=>evolution([item,g]))).toBe(true);
    }
  });
  it('awards permanent bonuses once and keeps high scores independent from stars',()=>{
    const one=saveClear({},'tower',3,5100);
    const again=saveClear(one,'tower',1,6100);
    expect(again.tower).toEqual({stars:3,best:6100});
    expect(mastery(again).health).toBe(105);
    expect(new WestGate('offshore',1,saveClear(again,'plant',3,3300)).charge).toBe(60);
    expect(readRecords({tower:{stars:40,best:0},plant:{stars:1,best:NaN}})).toEqual({});
  });
});

describe('Signal Watch gate rescue',()=>{
  const idle={x:0,z:0,dash:false,pulse:false};
  function atGate(){
    const g=new WestGate();
    g.wave=3;
    g.switched=true;
    g.rescue='escort';
    Object.assign(g.player,gate);
    return g;
  }

  it('credits the escort when the final drone falls at the gate on the extraction tick',()=>{
    const g=atGate();
    g.drones.push({id:1,heavy:true,hp:1,cooldown:1,hit:0,x:0,z:-5});
    g.step(1/60,idle);
    expect(g.status).toBe('clear');
    expect(g.rescue).toBe('safe');
    expect(g.stars).toBe(3);
    const normal=atGate();
    normal.kills=1;
    normal.step(1/60,idle);
    expect(g.score).toBe(normal.score);
  });

  it('does not count a gate rescue if time runs out before extraction',()=>{
    const g=atGate();
    g.time=119.99;
    g.step(1/60,idle);
    expect(g.status).toBe('timeout');
    expect(g.rescue).toBe('escort');
    expect(g.score).toBe(1900);
  });

  it('only credits a worker who is already following the player',()=>{
    const g=atGate();
    g.rescue='waiting';
    g.step(1/60,idle);
    expect(g.status).toBe('clear');
    expect(g.stars).toBe(2);
  });
});

import {describe,it,expect} from 'vitest';
import {WestGate,type Flyer} from '../src/engine/watch-remaster';
import {operators,difficulties,challenge,defaultLoadout,readLoadout,draft,finalEvolution,
  catalysts,evolutions,type Gear,type Evolution,type Operator} from '../src/engine/watch-campaign';

const idle={x:0,z:0,dash:false,pulse:false};
const make=(operator:Operator='player')=>new WestGate('harbor',1,{}, {operator,difficulty:'standard'});
const drone=(x:number,id=1):Flyer=>({id,x,z:5,heavy:false,hp:80,hit:0,cooldown:5});
function relay(g:WestGate,frames:number){
  Object.assign(g.player,g.targets[0]);
  for(let i=0;i<frames;i++)g.step(1/60,idle);
}

describe('Signal Watch crew and difficulty',()=>{
  it('rejects unknown or damaged selections without losing valid fields',()=>{
    expect(readLoadout(null)).toEqual(defaultLoadout);
    expect(readLoadout({operator:'unknown',difficulty:'hard'})).toEqual({operator:'player',difficulty:'hard'});
    for(const operator of operators)for(const difficulty of difficulties)
      expect(readLoadout({operator,difficulty})).toEqual({operator,difficulty});
  });
  it('distinguishes support, health and faster relay specialists',()=>{
    const player=make(),kang=make('kang_taesik'),monitor=make('safety_monitor');
    expect(kang.maxHP).toBe(130);
    relay(monitor,54);relay(player,54);
    expect(monitor.wave).toBe(1);expect(player.wave).toBe(0);
    relay(player,18);relay(kang,72);
    expect(player.charge-kang.charge).toBeCloseTo(20);
  });
  it('modifies close hits, fire cadence and movement independently',()=>{
    const yoon=make('yoon_sungho'),lee=make('lee_jaehoon'),lim=make('lim_junho');
    for(const g of [yoon,lee,lim]){
      g.drones.push(drone(4));
      for(let i=0;i<18;i++)g.step(1/60,idle);
    }
    expect([yoon,lee,lim].map(g=>g.drones[0]!.hp)).toEqual([77,76,78]);
    for(const g of [lim,lee])g.step(.1,{...idle,x:1});
    expect(lim.player.x/lee.player.x).toBeCloseTo(1.15);
    lim.step(1/60,{...idle,dash:true});
    expect(lim.dash).toBe(2);
  });
  it.each(difficulties)('scales damage, pressure, boss and score on %s',difficulty=>{
    const g=new WestGate('harbor',1,{}, {operator:'player',difficulty});
    const rule=challenge[difficulty];
    g.strikes.push({x:0,z:5,delay:.001,duration:1,radius:2});
    g.step(1/60,idle);
    expect(g.player.hp).toBe(100-Math.round(18*rule.damage));
    expect(g.heavyHP).toBe(Math.round(90*rule.boss));
    for(let i=0;i<120;i++)g.step(1/60,idle);
    expect(g.drones.length).toBe(difficulty==='story'?0:1);
    g.kills=1;
    expect(g.score).toBe(Math.round(rule.reward*100));
  });
});

describe('Final equipment evolutions',()=>{
  it('always offers the final component after a pair, in either order',()=>{
    for(const id of Object.keys(evolutions) as Evolution[]){
      const [a,b]=evolutions[id],last=catalysts[id];
      for(const pair of [[a,b],[b,a]] as Gear[][])for(let seed=0;seed<100;seed++){
        const options=draft(seed,pair);
        expect(new Set(options).size).toBe(3);
        expect(options).toContain(last);
        expect(finalEvolution([...pair,last])).toBe(id);
        expect(finalEvolution([last,...pair])).toBe(id);
      }
    }
  });
  it('hits a third drone, boosts the full field pulse, and charges on a successful dodge',()=>{
    const storm=make(),nova=make(),aegis=make();
    storm.loot=['split','boost','scanner'];
    storm.drones=[drone(2),drone(3,2),drone(4,3)];
    storm.step(1/60,idle);
    expect(storm.drones.map(d=>d.hp)).toEqual([77,77,77]);
    nova.loot=['scanner','capacitor','boost'];nova.charge=100;
    nova.drones=[{...drone(12),z:-8}];
    nova.step(1/60,{...idle,pulse:true});
    expect(nova.drones[0]!.hp).toBe(30);
    aegis.loot=['boots','shield','capacitor'];aegis.charge=0;
    for(let i=0;i<2;i++)aegis.step(1/60,{...idle,dash:true});
    expect(aegis.guard).toBe(1);
    expect(Math.floor(aegis.charge)).toBe(25);
  });
});

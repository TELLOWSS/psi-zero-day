import {it,describe,expect} from 'vitest';
import {WestGate,type Flyer} from '../src/engine/watch-remaster';
import {sortie,bossPattern,capacity,maxWarnings} from '../src/engine/watch-encounters';
import {draft,alternates,catalysts,evolutions,finalEvolution,partnerFor,sites,type Evolution,type Gear} from '../src/engine/watch-campaign';

const idle={x:0,z:0,dash:false,pulse:false};
const start=()=>new WestGate('harbor',41,{}, {operator:'player',difficulty:'extreme'});
const enemy=(fields:Partial<Flyer>={}):Flyer=>({heavy:false,x:4,z:5,hp:100,cooldown:2,id:1,hit:0,...fields});
const advance=(game:WestGate,n:number)=>{
  for(let i=0;i<n;i++)game.step(1/60,idle);
};

describe('Encounter director',()=>{
  it.each(sites)('varies the attack geometry and squad at %s without repeating the previous attack',site=>{
    const attacks=Array.from({length:6},(_,i)=>bossPattern(site,'extreme',i,71,i>=3));
    expect(new Set(attacks).size).toBe(3);
    expect(attacks.every((a,i)=>!i||attacks[i-1]!==a)).toBe(true);
    const group=sortie(site,'extreme',2,4,71);
    expect(group.length).toBeGreaterThan(1);
    expect(new Set(group.map(d=>d.role)).size).toBeGreaterThan(1);
    expect(group).toEqual(sortie(site,'extreme',2,4,71));
    expect(group).not.toEqual(sortie(site,'extreme',2,5,71));
    expect(sortie(site,'story',2,4,71)).toHaveLength(1);
  });
  it('keeps a dash on its telegraphed course and allows a sidestep',()=>{
    const g=start(),d=enemy({role:'lancer',cooldown:0});
    g.drones=[d];advance(g,1);
    expect(d.aim).toEqual({x:-2,z:5});
    for(let i=0;i<35;i++)g.step(1/60,{...idle,z:-1});
    expect(d.x).toBe(4);
    for(let i=0;i<55&&d.aim;i++)advance(g,1);
    expect(d.aim).toBeUndefined();
    expect(d.x).toBeCloseTo(-2);
    expect(d.z).toBeCloseTo(5,1);
    expect(g.player.hp).toBe(100);
  });
  it('makes a marked mortar shot avoidable and clears it on pulse',()=>{
    const g=start();
    g.drones=[enemy({role:'mortar',cooldown:0})];
    advance(g,1);
    expect(g.strikes[0]).toMatchObject({source:'mortar',x:0,z:5});
    expect(g.strikes[0]!.delay).toBeGreaterThan(1);
    g.charge=100;g.step(1/60,{...idle,pulse:true});
    expect(g.strikes).toHaveLength(0);
  });
  it('bounds live enemies and strikes without losing the second phase',()=>{
    const g=start();
    g.wave=2;
    for(let i=0;i<60*32;i++){
      g.immune=1;g.step(1/60,idle);
      if(g.drones.length>capacity.extreme||g.strikes.length>maxWarnings)throw Error('Render capacity exceeded');
    }
    expect(g.drones.length).toBeGreaterThan(10);
    g.wave=3;
    const boss=enemy({heavy:true,id:101,hp:g.heavyHP/2});
    g.drones.push(boss);advance(g,1);
    expect(g.shields).toBe(2);
    expect(g.drones.length).toBeLessThanOrEqual(capacity.extreme+1);
  });
  it('forces an escort break before a second burst can damage the boss',()=>{
    const g=start();g.wave=3;
    const boss=enemy({heavy:true,hp:g.heavyHP/2+1});
    g.drones=[boss];g.loot=['scanner','capacitor','boost'];
    g.charge=100;g.step(1/60,{...idle,pulse:true});
    expect(boss.hp).toBe(g.heavyHP/2);
    expect(g.shields).toBe(2);
    g.charge=100;g.step(1/60,{...idle,pulse:true});
    expect(boss.hp).toBe(g.heavyHP/2);
    expect(g.shields).toBe(0);
    expect(g.weak).toBeGreaterThan(1);
    advance(g,23);
    expect(boss.hp).toBeLessThan(g.heavyHP/2);
    expect(g.shields).toBe(0);
  });
});

describe('Branching upgrades',()=>{
  it('offers three starting paths, both finishes or both late pair completions',()=>{
    for(let seed=0;seed<60;seed++){
      const opening=draft(seed,[]);
      expect(new Set(opening.map(k=>partnerFor(k).path)).size).toBe(3);
      const first=opening[0]!,second=opening[1]!;
      expect(draft(seed,[first,second])).toEqual(expect.arrayContaining([partnerFor(first).partner,partnerFor(second).partner]));
      for(const family of Object.keys(evolutions) as Evolution[]){
        const owned:Gear[]=[...evolutions[family]],options=draft(seed,owned);
        expect(new Set(options).size).toBe(3);
        expect(options).toEqual(expect.arrayContaining([catalysts[family],alternates[family].item]));
        expect(finalEvolution([alternates[family].item,...owned])).toBe(alternates[family].form);
      }
    }
  });
  it('limits salvo to four targets, including drones beyond base pulse range',()=>{
    const g=start();g.loot=['split','boost','capacitor'];g.charge=100;
    g.drones=Array.from({length:5},(_,i)=>enemy({x:9+i*.5,id:i+1}));
    g.step(1/60,{...idle,pulse:true});
    expect(g.drones.map(d=>d.hp)).toEqual([90,90,90,90,100]);
  });
  it('stops attacks for two seconds and returns part of the charge',()=>{
    const g=start();g.loot=['scanner','capacitor','shield'];g.charge=100;
    const d=enemy({role:'mortar',cooldown:0});g.drones=[d];
    g.step(1/60,{...idle,pulse:true});
    expect(g.guard).toBe(1);expect(g.charge).toBe(20);
    advance(g,100);expect(g.strikes).toHaveLength(0);
    advance(g,25);expect(g.strikes.length).toBeGreaterThan(0);
  });
  it('repulses close drones once per successful dodge',()=>{
    const g=start();g.loot=['boots','shield','scanner'];
    const d=enemy({role:'lancer',aim:{x:0,z:5},windup:.3});g.drones=[d];
    g.step(1/60,idle);
    g.step(1/60,{...idle,dash:true});
    expect(d.hp).toBe(89);expect(d.aim).toBeUndefined();
    expect(d.frozen).toBeGreaterThan(.8);
    g.step(1/60,{...idle,dash:true});expect(d.hp).toBe(89);
  });
});

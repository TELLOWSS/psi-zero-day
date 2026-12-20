import {expect,it} from 'vitest';
import {WestGate,gate,distance} from '../src/engine/watch-remaster';
import {Shift,weapons,journal,saveShift,type Weapon} from '../src/engine/watch-shift';
import {type Difficulty} from '../src/engine/watch-campaign';
function play(seed:number,weapon:Weapon,difficulty:Difficulty){
 const s=new Shift(seed),g=new WestGate('harbor',seed,{}, {operator:'player',difficulty},undefined,false,s);
 let first=0,picks=0,peak=0;
 for(let i=0;i<3600&&g.status==='active';i++){
  peak=Math.max(peak,g.drones.length);
  if(g.choices.length){
   first ||= g.time;picks++;
   const frozen=g.time;
   g.step(.15,idle);expect(g.time).toBe(frozen);
   const index=[weapon,'boost','split','shield','boots','scanner','capacitor'].find(k=>g.choices.some(v=>v===k));
   const item=g.choices.find(k=>k===index)!;
   expect(g.equip(item)).toBe(true);expect(g.equip(item)).toBe(false);continue;
  }
  const t=g.time,p=g.player,m=s.mark;
  let aim={x:6*Math.cos(t*.65),z:6*Math.sin(t*.65)},dash=weapon==='boots'&&g.drones.length>=4&&!m;
  if(g.objective==='exit'||g.rescue==='escort')aim=gate;
  else if(g.showWorker)aim=g.worker;
  else if(g.showPanel)aim=g.panel;
  else if(s.raider){aim=s.raider;dash=distance(aim,p)>4||weapon==="boots"}
  else if(g.boss){
    const d=g.boss;
    aim={x:d.x+g.partSide*3.2,z:d.z+2*Math.sin(t*2)};
    if(g.intense&&weapon==='split'&&!m)aim={x:d.x+(d.x<0?7:-7),z:d.z+2*Math.sin(t*2)};
    if(weapon==='boots'&&!g.dash){aim=d;dash=true}
  }
  if(m&&m.lock<=t&&distance(p,m)<5.3||g.strikes.some(b=>b.delay<.8&&distance(p,b)<b.radius+.3)){
   aim={x:p.x>0?-6:6,z:p.z>0?-6:6};dash=true;
  }
  // Dodge across the strike instead of running straight down its line of fire.
  if(weapon==='shield'&&g.intense&&g.boss&&g.strikes.some(b=>b.delay<.55&&distance(p,b)<b.radius+.3)){
    const side=p.x>0?-1:1;
    aim={x:p.x+side*6,z:p.z+(p.z>0?-2:2)};dash=true;
  }
  if(weapon==='shield'&&g.shields&&!m)aim=g.drones.find(d=>d.relayGuard)!;
  g.step(.1,{x:aim.x-p.x,z:aim.z-p.z,dash,skill:g.drones.length>=7||!!g.boss,pulse:g.drones.length>=5||!!g.boss||!!s.raider});
 }
 return {s,g,picks,first,peak};
}
const idle={x:0,z:0,pulse:false,dash:false};

it.each(weapons)('plays a complete standard shift using only commands and %s picks',weapon=>{
 const {g,s,first,picks,peak}=play(1,weapon,'standard');
 expect(g.status).toBe('clear');
 expect(g.rescue).toBe('safe');expect(g.switched).toBe(true);
 expect(g.time).toBeGreaterThan(265);expect(g.time).toBeLessThan(g.limit);
 expect(first).toBeLessThan(15);expect(picks).toBe(13);
 expect(peak).toBeLessThanOrEqual(25);
 expect(s.legend).toBe(weapon);expect(s.focus).toBe(20);
 expect(g.time-s.legendAt).toBeGreaterThan(100);
 expect(s.legendKills).toBeGreaterThan(100);
 expect(s.stops).toBeGreaterThan(0);expect(s.deflected).toBeGreaterThan(0);
 const before=journal(),after=saveShift(before,g);
 expect(before.wins).toEqual([]);expect(after.wins).toEqual([weapon]);
 expect(saveShift(after,g)).toEqual(after);expect(after.best).toBe(g.score);
 expect(new Shift(2,after.wins[0]).ranks[weapon]).toBe(1);
 expect(g.loot).toEqual([]);
});

it.each(weapons)('allows an extreme %s win through the escort phase within the enemy pool',weapon=>{
 const seed={split:3,shield:2,boots:17}[weapon];
 const {g,peak}=play(seed,weapon,'extreme');
 expect(g.status).toBe('clear');expect(peak).toBeLessThanOrEqual(25);
});
it('cannot skip either rescue or power even with the boss defeated',()=>{
 const s=new Shift(1),g=new WestGate('harbor',1,{},undefined,undefined,false,s);
 s.mini=s.miniDone=s.final=s.won=true;
 Object.assign(g.player,gate);
 g.step(.1,idle);expect(g.status).toBe('active');
 g.switched=true;g.step(.1,idle);expect(g.status).toBe('active');
 g.switched=false;g.rescue='safe';g.step(.1,idle);expect(g.status).toBe('active');
 g.switched=true;g.step(.1,idle);expect(g.status).toBe('clear');
});
it('loses the north gate on the third missed carrier, even during invulnerability',()=>{
 const s=new Shift(1),g=new WestGate('harbor',1,{},undefined,undefined,false,s);
 g.immune=100;
 for(let n=0;n<3;n++){
   const d={x:0,z:-8.9,hit:0,hp:1000,cooldown:0,id:n,heavy:false};
   s.raider=d;g.drones=[d];g.step(.1,idle);
   expect(s.hull).toBe(2-n);expect(g.kills).toBe(0);
 }
 expect(g.status).toBe('down');expect(saveShift(journal(),g)).toEqual(journal());
});
it('retains up to two ranks of the original weapon on a cross evolution',()=>{
 const s=new Shift(1,'shield'),g=new WestGate('harbor',1,{},undefined,undefined,false,s);
 s.ranks.shield=4;s.special=true;g.choices=[...weapons];
 expect(g.equip('scanner')).toBe(false);expect(g.equip('boots')).toBe(true);
 g.step(.1,{...idle,dash:true});
 expect(s.secondary).toBe('shield');expect(s.blades.length).toBe(3);
 expect(s.fields.length).toBeGreaterThan(0);expect(s.focus).toBe(0);
});
it('rejects malformed records and leaves the original objective intact',()=>{
 expect(journal({wins:['hack','split','split'],best:-1,chain:'42'})).toEqual({wins:['split'],best:0,chain:0});
 const g=new WestGate();expect(g.objective).toBe('relay');expect(g.limit).toBe(120);
});
it('locks the incoming strike before impact and rewards a clean escape',()=>{
 const s=new Shift(1),g=new WestGate('harbor',1,{},undefined,undefined,false,s);
 g.time=30;g.player.hp=50;g.step(.1,idle);
 expect(s.mark).toBeDefined();
 for(let i=0;i<18;i++)g.step(.1,{...idle,x:1});
 const mark=s.mark!;
 expect(g.time).toBeGreaterThan(mark.lock);
 const target={x:mark.x,z:mark.z};
 g.drones=[{...target,hp:300,id:501,heavy:true,hit:0,cooldown:10}];
 for(let i=0;i<13;i++)g.step(.1,{...idle,x:-1,dash:i===0});
 expect(s.mark).toBeUndefined();expect(s.deflected).toBe(1);
 expect(g.player.hp).toBe(68);expect(g.weak).toBeGreaterThan(0);
});

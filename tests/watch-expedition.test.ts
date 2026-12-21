import {outer,terrain,type Mission} from '../src/engine/watch-route';
import {expect,it} from 'vitest';
import {WestGate,gate,distance} from '../src/engine/watch-remaster';
import {Shift,type Weapon} from '../src/engine/watch-shift';
import {type Difficulty} from '../src/engine/watch-campaign';
import {milestoneState,expeditionRoutes,ExpeditionRoute,shiftJournalKey,type ExpeditionSite} from '../src/engine/watch-expedition';
function play(seed:number,weapon:Weapon,difficulty:Difficulty,site:Mission){
 const s=new Shift(seed),g=new WestGate(terrain(site),seed,{}, {operator:'player',difficulty},undefined,false,s,site);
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
  const route=g.expedition?.active;
  let taskPulse=false;
  if(g.objective==='exit'||g.rescue==='escort')aim=gate;
  else if(route&&t>=route.opens&&(!s.raider||t<65)&&!g.boss){
    const near=distance(p,route)<1.3;
    aim=near&&route.action!=='dash'?p:route;
    if(route.action==='dash'&&distance(p,route)<3.4){
      dash=true;
      if(distance(p,route)<.8)aim={x:route.x+.8,z:route.z};
    }else dash=false;
    if(route.action==='pulse')taskPulse=near;
  }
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
  g.step(.1,{x:aim.x-p.x,z:aim.z-p.z,dash,skill:g.drones.length>=7||!!g.boss,pulse:taskPulse||route?.action!=='pulse'&&(g.drones.length>=5||!!g.boss||!!s.raider)});
 }
 return {s,g,picks,first,peak};
}
const idle={x:0,z:0,pulse:false,dash:false};

it.each(['tunnel','tower','plant','demolition','offshore'] as const)('finishes %s by playing its own objectives and returning',site=>{
  const {g}=play(1,'split','standard',site);
  const detail={time:g.time,status:g.status,checks:g.expedition?.index,rescue:g.rescue,boss:g.shift?.won,hp:g.player.hp};
  expect(g.expedition?.complete).toBe(true);
  expect(g.switched).toBe(true);
  expect(g.rescue).toBe('safe');
  expect(g.status,JSON.stringify(detail)).toBe('clear');
  expect(g.time).toBeLessThan(g.limit);
});

it.each(['tunnel','tower','plant','demolition','offshore'] as const)('cannot skip checkpoints or take rescue early in %s',site=>{
  const g=new WestGate(site,1,{},undefined,undefined,false,new Shift(1));
  g.time=120;
  g.shift!.won=true;
  g.rescue='safe';
  g.switched=true;
  Object.assign(g.player,gate);
  g.step(.1,idle);
  expect(g.status).toBe('active');
  g.rescue='waiting';
  expect(g.showWorker).toBe(false);
  expect(g.showPanel).toBe(false);
});
it('keeps timing, movement, pulse, dash and offshore order distinct',()=>{
 const check=(site:ExpeditionSite,time:number,moving=false,dash=false,pulse=false,position?:{x:number;z:number})=>{
   const route=new ExpeditionRoute(site),p=position??route.active!;
   for(let i=0;i<20&&route.index===0;i++)route.tick({position:p,time,moving,dash,pulse,dt:.1});
   return route.index;
 };
 expect(check('tunnel',7)).toBe(0);
 expect(check('tunnel',10,true)).toBe(0);
 expect(check('tunnel',10)).toBe(1);
 expect(check('tower',14)).toBe(0);
 expect(check('tower',16.5)).toBe(1);
 expect(check('plant',12,false,true)).toBe(0);
 expect(check('plant',12,false,false,true)).toBe(1);
 expect(check('demolition',15,false,false,true)).toBe(0);
 expect(check('demolition',15,true,true)).toBe(1);
 expect(check('offshore',90,false,false,false,{x:7,z:-5})).toBe(0);
 expect(check('offshore',90)).toBe(1);
});
it('does not rewrite the existing harbor key or share journals across sectors/difficulties',()=>{
 const base='psi.watch.remaster.campaign.v2';
 expect(shiftJournalKey(base,'harbor')).toBe(base+'.lastShift.v1');
 expect(shiftJournalKey(base,'tunnel')).not.toBe(shiftJournalKey(base,'plant'));
 expect(shiftJournalKey(base,'tunnel')).not.toBe(shiftJournalKey(base+'.hard','tunnel'));
});

it.each(outer)('rescues, connects both switches and defeats the commander in %s',id=>{
  const {g,s}=play(1,'shield','standard',id);
  expect(g.machinery?.linked).toBe(true);
  expect(g.machinery!.turns).toBeGreaterThan(1);
  expect(g.expedition).toBeUndefined();
  expect(g.switched).toBe(true);
  expect(g.rescue).toBe('safe');
  expect(s.won).toBe(true);
  expect(g.status).toBe('clear');
  expect(g.time).toBeLessThan(g.limit);
});

it('matches every objective boundary, opening and action to its guide, including the far edge',()=>{
 for(const site of Object.keys(expeditionRoutes) as ExpeditionSite[]){
   const route=new ExpeditionRoute(site);
   for(const node of route.steps){
     const position={x:node.x+node.radius,z:node.z};
     const time=Math.ceil(node.opens/8)*8+1;
     const input={position,moving:false,dash:node.action==='dash',pulse:node.action==='pulse',dt:.1,time};
     expect(milestoneState(node,position,time).inside).toBe(true);
     const outside={...position,x:position.x+.001};
     expect(milestoneState(node,outside,time).inside).toBe(false);
     expect(route.tick({...input,time:node.opens-.01})).toBe(false);
     expect(route.tick({...input,position:outside})).toBe(false);
     expect(route.active).toBe(node);
     for(let i=0;i<Math.round((node.seconds??.1)*10);i++)route.tick({...input,time:time+i*.1});
     expect(route.active).not.toBe(node);
   }
   expect(route.complete).toBe(true);
 }
});

it('requires a continuous stop after drift, a cancelled dash, leaving the circle or a closed signal',()=>{
 for(const site of ['tunnel','tower'] as const){
   const route=new ExpeditionRoute(site);
   const position=route.active!;
   const command={position,moving:false,dash:false,pulse:false,time:17,dt:.1};
   for(const change of [{moving:true},{dash:true},{position:{...position,z:position.z+2}},...(site==='tower'?[{time:21}]:[])]){
     for(let n=0;n<6;n++)route.tick(command);
     expect(route.progress).toBeCloseTo(.6);
     route.tick({...command,...change});
     expect(route.progress).toBe(0);expect(route.index).toBe(0);
   }
 }
});

it.each([.016,.05,.15])('tunnel entrance and deep relay accept early arrival at %s s per frame',dt=>{
 const g=new WestGate('tunnel',1,{},undefined,undefined,false,new Shift(1));
 const route=g.expedition!;
 for(const [i,node] of route.steps.entries()){
   Object.assign(g.player,{x:node.x+node.radius-.02,z:node.z});
   g.time=node.opens-.6;
   for(let n=0;n<Math.ceil(2.2/dt);n++)g.step(dt,idle);
   expect(route.index).toBe(i+1);
   expect(g.showWorker).toBe(i===1);
 }
 expect(g.switched).toBe(true);
});

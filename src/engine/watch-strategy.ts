import {operators,type Operator} from './watch-campaign';
import {maxWarnings} from './watch-encounters';
import type {Mission} from './watch-route';
import type {WestGate,Point,Flyer} from './watch-remaster';
import type {Dispatch} from './watch-trials';

export const legends=['nova','bastion','echo','eclipse'] as const;
export type Legend=typeof legends[number];
export const recipes:Record<Legend,{parts:number;items:Mission[];cores:Legend[]}>={
  nova:{parts:8,items:['harbor','tunnel'],cores:[]},
  bastion:{parts:8,items:['tower','plant'],cores:[]},
  echo:{parts:8,items:['demolition','offshore'],cores:[]},
  eclipse:{parts:15,items:[],cores:['nova','bastion','echo']}
};
export type Vault={owned:Legend[];season:number;weeks:number[]};
export function readVault(data?:Partial<Vault>):Vault{
  const saved=data?.season??0;
  const season=Number.isSafeInteger(saved)&&saved>=0?saved:0;
  return {season,owned:legends.filter(k=>Array.isArray(data?.owned)&&data.owned.includes(k)),
    weeks:[0,1,2,3].filter(i=>Array.isArray(data?.weeks)&&data.weeks.includes(i))};
}
export function canBuild(v:Vault,items:Mission[],scrap:number,k:Legend){
  const recipe=recipes[k];
  return legends.includes(k)&&!v.owned.includes(k)&&scrap>=recipe.parts&&recipe.items.every(m=>items.includes(m))&&
    recipe.cores.every(m=>v.owned.includes(m));
}

// Four Monday-to-Sunday assignments in KST. The player picks the arena.
export function weekly(day:number):Dispatch{
  // Align the first slot with the launch week (Monday, 2026-12-28).
  const week=Math.floor((day+3)/7)+2;
  return {week,format:(['survival','secret','rush','secret'] as const)[week%4]!,
    contract:(['gale','thunder','whiteout'] as const)[week%3]!};
}
export function seasonView(v:Vault,week:number){
  const season=Math.floor(week/4),slot=week%4;
  const weeks=v.season===season?v.weeks:[];
  return {season,slot,weeks,done:weeks.includes(slot),bonus:weeks.length===1?8:weeks.length===3?16:0};
}
export function settleWeek(v:Vault,g:WestGate,day:number){
  const a=g.trial,current=weekly(day);
  if(!a?.paid||a.config.week!==current.week||a.format!==current.format||a.contract!==current.contract)return 0;
  const view=seasonView(v,current.week!);
  if(view.done||view.season<v.season)return 0;
  v.season=view.season;v.weeks=[...view.weeks,view.slot];
  return 5+view.bonus;
}

export const traits=['siphon','tempo','ice','salvage','fortify','rescue','surge','link','hunter'] as const;
export type Trait=typeof traits[number];
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=(n:number,r:number)=>Math.max(-r,Math.min(n,r));
export const coverRadius=1.9;
export const walls=[[-4,-3],[4,3],[7,-4],[-7,4]] as const;
type Pad=readonly [number,number];
// All sites retain four destructible objects, mirrored together with the sortie seed.
export const coverPlans:Record<Mission,readonly [Pad,Pad,Pad,Pad]>={
  harbor:walls,
  tunnel:[[-3,-6],[3,-6],[-3,4],[3,4]],
  tower:[[0,-7],[6,0],[-6,0],[0,8]],
  plant:[[-6,-4],[-6,3],[6,-4],[6,3]],
  demolition:[[-9,1],[-3,-4],[3,4],[9,-2]],
  offshore:[[-5,5],[5,5],[5,-5],[-5,-5]],
  rail:[[-4,-7],[4,-2],[-4,2],[4,7]],
  solar:[[-9,-3],[-4,4],[4,-4],[9,3]],
  wind:[[-4,-5],[7,-2],[4,5],[-7,2]],
  cryo:[[-8,0],[-3,-6],[3,6],[8,0]],
  forge:[[-6,-3],[6,-3],[-3,5],[3,5]],
  dam:[[-9,3],[-3,3],[3,-4],[9,-4]]
};
export const partnerFor=(op:Operator)=>operators[(operators.indexOf(op)+1)%operators.length]!;
export type Barricade=Point&{hp:number;hit:number;broken:number};
export type Flank=Point&{live:boolean};
const heal=(g:WestGate,hp:number)=>g.player.hp=Math.min(g.maxHP,g.player.hp+hp);
const pulse=(g:WestGate,n:number)=>g.charge=Math.min(100,g.charge+n);
const focus=(g:WestGate,n:number)=>g.skill=Math.min(100,g.skill+n);
export class Strategy{
  readonly covers:Barricade[];
  readonly squadmate:Operator;
  readonly traits:Trait[]=[];
  private order:Trait[]=[...traits];
  private last?:Flyer;
  private nextSalvo=0;
  private nextShot=0;
  private reserve=false;
  private harvest=0;
  rage=false;
  flanks:Flank[]=[];
  salvoAt=-Infinity;
  ready=0;
  until=0;
  jointAt=-Infinity;
  jointCount=0;
  protectedAt=-Infinity;
  ally={x:0,z:0,yaw:0,moving:false,hp:100};
  constructor(seed:number,op:Operator,partner?:Operator,readonly legend?:Legend,mission:Mission='harbor'){
    this.squadmate=partner&&partner!==op?partner:partnerFor(op);
    this.covers=coverPlans[mission].map(([x,z])=>({x:seed%2?x:-x,z,hp:legend==='bastion'||legend==='eclipse'?4:2,hit:-Infinity,broken:-Infinity}));
    let n=seed>>>0;
    for(let i=this.order.length-1;i>0;i--){
      n=(Math.imul(n,1664525)+1013904223)>>>0;
      const j=n%(i+1),tmp=this.order[i]!;
      this.order[i]=this.order[j]!;this.order[j]=tmp;
    }
  }
  offer(index:number){return this.traits.length<3&&index>=0&&index<3?this.order[this.traits.length*3+index]:undefined}
  select(g:WestGate,index:number){
    const k=this.offer(index);
    if(!k)return;
    this.traits.push(k);
    if(k==='rescue')this.reserve=true;
    if(k==='fortify'){
      for(const b of this.covers)if(b.hp)b.hp+=2;
      g.guard=1;
    }
    if(k==='link'&&this.ready>g.time)this.ready=Math.max(g.time,this.ready-10);
  }
  onKill(g:WestGate){
    if(this.traits.includes('siphon')&&++this.harvest%4===0)heal(g,4);
    if(this.traits.includes('tempo'))focus(g,2);
  }
  onDash(g:WestGate){
    if(this.traits.includes('surge'))pulse(g,12);
    if(this.traits.includes('ice'))for(const d of g.drones)if(!d.heavy&&dist(g.player,d)<4){
      d.frozen=Math.max(d.frozen??0,1.25);d.aim=undefined;
    }
  }
  save(g:WestGate){
    if(this.reserve&&g.player.hp===0){
      this.reserve=false;heal(g,24);g.immune=2;g.cue('aid',g.player);
    }
  }
  cover(p:Point){return this.covers.find(b=>b.hp>0&&dist(p,b)<=coverRadius)}
  private fracture(g:WestGate,b:Barricade){
    if(!b.hp||g.time-b.hit<.4)return;
    b.hp--;b.hit=g.time;
    if(!b.hp){
      b.broken=g.time;g.cue('burst',b);
      if(this.traits.includes('salvage')){heal(g,10);pulse(g,25)}
    }else g.cue('guard',b);
  }
  impact(g:WestGate,blast:Point,radius:number){
    const p=g.player,inside=dist(p,blast)<radius;
    const shield=inside?this.cover(p):undefined;
    for(const b of this.covers)if(b===shield||dist(b,blast)<radius+.45)this.fracture(g,b);
    if(shield){this.protectedAt=g.time;g.immune=Math.max(g.immune,.4)}
    return inside&&!shield;
  }
  call(g:WestGate){
    if(g.time<this.ready||g.status!=='active'||g.choices.length)return false;
    const echo=this.legend==='echo'||this.legend==='eclipse';
    this.until=g.time+(echo?20:14);
    this.ready=g.time+(this.traits.includes('link')?32:42);
    this.ally.x=clamp(g.player.x+1.7,12);this.ally.z=clamp(g.player.z+1,10);
    this.nextShot=g.time;
    g.cue('dispatch',this.ally);focus(g,echo?35:20);
    return true;
  }
  private strike(g:WestGate,d:Flyer,damage:number){
    if(d.hp<=0||d.heavy&&g.shields)return;
    d.hp-=damage*(g.shift?2:1);d.hit=.25;g.cue('beam',d,this.ally);
  }
  joint(g:WestGate){
    if(this.until<=g.time)return;
    this.jointAt=g.time;this.jointCount++;g.cue('pulse',this.ally);
    for(const d of g.drones)this.strike(g,d,this.squadmate==='yoon_sungho'?32:18);
    switch(this.squadmate){
      case 'player':pulse(g,100);break;
      case 'kang_taesik':heal(g,22);break;
      case 'lee_jaehoon':g.counter.accelerate(g.time+6);break;
      case 'lim_junho':g.dash=0;g.immune=Math.max(g.immune,3);break;
      case 'safety_monitor':g.weak=Math.max(g.weak,7);g.guard=1;break;
    }
  }
  onPulse(g:WestGate){
    const nova=this.legend==='nova'||this.legend==='eclipse';
    if(nova)for(const d of g.drones)if(dist(d,g.player)<=9)this.strikeFromPulse(g,d);
    for(const f of this.flanks)if(f.live&&dist(g.player,f)<6){
      f.live=false;g.cue('break',f);g.weak=Math.max(g.weak,2);
    }
  }
  private strikeFromPulse(g:WestGate,d:Flyer){
    if(d.hp<=0||d.heavy&&g.shields)return;
    d.hp-=g.shift?18:8;d.hit=.2;g.cue('beam',d,g.player);
  }
  private follow(g:WestGate,dt:number){
    const a=this.ally,p=g.player;
    const dx=clamp(p.x+(p.x>0?-1.75:1.75),11.6)-a.x,dz=clamp(p.z+1.1,9.6)-a.z;
    const len=Math.hypot(dx,dz),step=Math.min(1,dt*9/(len||1));
    a.x+=dx*step;a.z+=dz*step;a.moving=len>.18;
    let target:Flyer|undefined,range=10;
    for(const d of g.drones)if(d.hp>0&&!(d.heavy&&g.shields)&&dist(a,d)<range){target=d;range=dist(a,d)}
    if(target){
      a.yaw=Math.atan2(target.x-a.x,target.z-a.z);
      if(g.time>=this.nextShot){this.strike(g,target,3);this.nextShot=g.time+.6}
    }else a.yaw=p.yaw;
  }
  private enrage(g:WestGate,b:Flyer){
    this.rage=true;this.nextSalvo=g.time+.7;
    b.cooldown=Math.min(b.cooldown,1.15);
    this.flanks=[-1,1].map(side=>({x:side*8.5,z:b.z>0?-6:6,live:true}));
    g.cue('reinforce',b);
  }
  tick(g:WestGate,dt:number){
    if(this.until>g.time)this.follow(g,dt);
    const b=g.boss;
    if(this.last!==b){this.last=b;this.flanks=[];this.rage=false}
    if(!b||b.hp<=0||g.shift&&!g.shift.final)return;
    if(!this.rage&&b.hp<=g.bossCapacity*.25&&!g.shields)this.enrage(g,b);
    if(!this.rage)return;
    if(g.halted){this.nextSalvo+=dt;return}
    if(this.traits.includes('hunter'))g.weak=Math.max(g.weak,.15);
    b.cooldown-=dt*.28;
    if(g.time<this.nextSalvo||g.strikes.length>maxWarnings-3||!this.flanks.some(f=>f.live))return;
    this.nextSalvo=g.time+(g.intense?4.2:5.3);this.salvoAt=g.time;
    const p=g.player;
    for(const source of [b,...this.flanks.filter(f=>f.live)]){
      const side=source===b?0:Math.sign(source.x);
      const mark={x:clamp(p.x+side*2.8,12),z:clamp(p.z+side*(g.intense?1.6:0),10)};
      const duration=(g.intense?1.35:1.75)+Math.abs(side)*.25;
      g.strikes.push({...mark,delay:duration,duration,radius:1.8,source:'boss'});
      g.cue('alarm',mark,source);
    }
  }
  defeated(){this.rage=false;this.flanks=[];this.last=undefined}
}

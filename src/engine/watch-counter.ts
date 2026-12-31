import {technique} from './watch-career';
import type {Point,WestGate} from './watch-remaster';

// Each circuit connects a combat event to an output. No new inventory or currency.
export const triggers=['evade','pulse','skill','hit','hunt','close'] as const;
export const outputs=['heal','charge','focus','cool','rapid'] as const;
type Trigger=typeof triggers[number];
type Output=typeof outputs[number];
export type Chip={trigger:Trigger;output:Output;tier:number};
export const chipId=(c:Chip)=>c.trigger+'-'+c.output;
export const pairs=triggers.flatMap((a,i)=>triggers.slice(i+1).map(b=>a+'-'+b));
export const catalog=triggers.flatMap(t=>outputs.map(o=>t+'-'+o));
export function collection(raw?:unknown){
  return [...catalog,...pairs].filter(key=>Array.isArray(raw)&&raw.includes(key));
}
export function link(a:Chip,b:Chip){
  if(a.output!==b.output||a.trigger===b.trigger)return;
  return [a.trigger,b.trigger].sort((x,y)=>triggers.indexOf(x)-triggers.indexOf(y)).join('-');
}
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
const rate=[1,1.25,1.5,2] as const;
const values={heal:4,charge:12,focus:8,cool:.6,rapid:1.5};
export function amount(c:Chip,linked:boolean){
  const unit=c.output==='heal'?1:100;
  return Math.round(values[c.output]*rate[c.tier]!*(linked?1.5:1)*unit)/unit;
}
export type Front=Point&{angle:number;gap:number;radius:number;speed:number;resolved:boolean};
export function inGap(r:Front,p:Point){
  const dx=p.x-r.x,dz=p.z-r.z;
  return dx*Math.cos(r.angle)+dz*Math.sin(r.angle)>Math.hypot(dx,dz)*Math.cos(r.gap);
}
export class Counter {
  readonly chips:Chip[]=[];
  private next:Partial<Record<Trigger,number>>={};
  private kills=0;
  private shotUntil=0;
  private last=-Infinity;
  private spent=false;
  private nextRing=0;
  private cycle=0;
  ring?:Front;
  count=0;
  chain=0;
  peak=0;
  points=0;
  constructor(private seed:number){}
  offers(g:WestGate):Chip[]{
    const n=this.chips.length;
    if(!g.choices.length||n>=3||g.shift&&!(g.shift.special||[0,4,8].includes(g.shift.level)))return [];
    let state=(this.seed+Math.imul(101+n,2654435761))>>>0;
    function draw(k:number){
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      return Math.floor(state/4294967296*k);
    }
    const pool=triggers.filter(t=>!this.chips.some(c=>c.trigger===t));
    const result:Chip[]=[];
    const match=draw(3);
    for(let i=0;i<3;i++){
      const trigger=pool.splice(draw(pool.length),1)[0]!;
      const output=i===match&&n?this.chips[draw(n)]!.output:outputs[draw(outputs.length)]!;
      const roll=draw(100)+n*8;
      result.push({trigger,output,tier:roll<50?0:roll<80?1:roll<97?2:3});
    }
    return result;
  }
  get unlocked(){
    return [...this.chips.map(chipId),...this.chips.flatMap((a,i)=>this.chips.slice(i+1).flatMap(b=>link(a,b)??[]))];
  }
  linked(c:Chip){return this.chips.some(other=>!!link(other,c))}
  fire(g:WestGate,trigger:Trigger){
    const c=this.chips.find(k=>k.trigger===trigger);
    if(!c||g.time<(this.next[trigger]??0)||!g.player.hp)return;
    if(trigger==='hunt'&&++this.kills%5)return;
    this.next[trigger]=g.time+(trigger==='close'?6:trigger==='hit'?5:0);
    const value=amount(c,this.linked(c));
    switch(c.output){
      case 'heal':g.player.hp=Math.min(g.maxHP,g.player.hp+Math.round(value));break;
      case 'focus':g.skill=Math.min(100,g.skill+value);break;
      case 'charge':g.charge=Math.min(100,g.charge+value);break;
      case 'cool':
        // Don't truncate an in-progress dash. Settle the rebate after movement.
        this.rebate+=value;break;
      case 'rapid':this.accelerate(g.time+value);break;
    }
    this.proc=c;this.procUntil=g.time+1;
  }
  proc?:Chip;
  procUntil=0;
  private rebate=0;
  accelerate(until:number){this.shotUntil=Math.max(this.shotUntil,until)}
  speed(time:number){return time<this.shotUntil?1.5:1}
  get armored(){return !!this.ring&&!this.ring.resolved}
  get window(){return .32}
  danger(g:WestGate){
    const p=g.player,r=this.ring;
    let left=Infinity;
    if(r&&!r.resolved&&!inGap(r,p))left=(distance(p,r)-r.radius)/r.speed;
    for(const s of g.strikes)if(distance(p,s)<s.radius)left=Math.min(left,s.delay);
    return left;
  }
  evade(g:WestGate){
    const left=this.danger(g);
    if(left<0||left>this.window||g.time-this.last<.5)return;
    this.last=g.time;this.spent=false;
    this.count++;this.chain=Math.min(3,this.chain+1);this.peak=Math.max(this.chain,this.peak);
    this.points+=60*this.chain;
    g.immune=Math.max(.55,g.immune);
    g.skill=Math.min(100,g.skill+12);
    g.charge=100;
    g.cue('perfect',g.player);
    this.fire(g,'evade');
    technique(g,'guard');
    const r=this.ring;
    if(r&&!r.resolved&&!inGap(r,g.player)&&distance(g.player,r)-r.radius<=this.window*r.speed)r.resolved=true;
  }
  hit(g:WestGate){this.chain=0;this.last=-Infinity;this.fire(g,'hit')}
  remaining(t:number){return this.spent?0:Math.max(0,this.last+2.5-t)}
  reflect(g:WestGate){
    if(!this.remaining(g.time))return;
    this.spent=true;
    const boss=g.boss;
    const target=g.shields?g.drones.find(d=>d.relayGuard&&d.hp>0):boss??
      g.drones.filter(d=>d.hp>0).sort((a,b)=>distance(a,g.player)-distance(b,g.player))[0];
    if(target){
      target.hp-=(target.heavy&&g.shift?45:9)*this.chain;
      target.hit=.3;g.cue('return',target,g.player);g.tactics.reflect(g);
      if(target.heavy)g.weak=Math.max(g.weak,1.8);
    }
  }
  tick(g:WestGate,dt:number){
    const p=g.player,b=g.boss;
    if(this.rebate&&g.dash<=g.dodgePeriod-.16){
      g.dash=Math.max(0,g.dash-this.rebate);this.rebate=0;
    }
    if(g.time>=(this.next.close??0)&&this.chips.length&&g.drones.some(d=>d.hp>0&&distance(p,d)<2.6))this.fire(g,'close');
    if(!b||b.hp<=0||g.difficulty==='story'){this.reset();return}
    if(g.halted){if(this.nextRing)this.nextRing+=dt;return}
    if(!this.nextRing)this.nextRing=g.time+.55;
    if(g.time>=this.nextRing&&!this.ring){
      const side=(this.seed+this.cycle++)%2?1:-1;
      this.ring={x:b.x,z:b.z,angle:Math.atan2(p.z-b.z,p.x-b.x)+side*(g.intense?1.3:1),
        gap:g.intense?.49:.68,radius:-6,speed:g.difficulty==='extreme'?8:g.intense?7:6,resolved:false};
      this.nextRing=g.time+(g.secondPhase?5.4:7.6)+(g.broken?1.2:0);
      g.cue('wave',b);
    }
    const r=this.ring;
    if(!r)return;
    r.radius+=dt*r.speed;
    if(!r.resolved&&r.radius>=distance(p,r)){
      r.resolved=true;
      if(inGap(r,p))g.weak=Math.max(g.weak,1.3);
      else g.harm(g.secondPhase?22:16);
    }
    if(r.radius>32)this.ring=undefined;
  }
  reset(){this.ring=undefined;this.nextRing=0}
}

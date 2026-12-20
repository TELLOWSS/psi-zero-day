import {distance,type Flyer,type WestGate,type Point} from './watch-remaster';
import {maxEscorts} from './watch-encounters';

export const modules=['boost','scanner','capacitor'] as const;
export type Module=typeof modules[number];
export type Special='jammer'|'splitter'|'sniper'|'shard';
type Shot={from:Point;to:Point;time:number};
type Rocket=Shot&{target:Flyer;side:number};
type Timed=Point&{until:number};
const point=({x,z}:Point)=>({x,z});
const types=['sniper','splitter','jammer'] as const;
function segment(p:Point,a:Point,b:Point){
  const x=b.x-a.x,z=b.z-a.z;
  const u=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1)));
  return Math.hypot(p.x-a.x-u*x,p.z-a.z-u*z);
}
export class Arsenal{
  module?:Module;
  rails:(Shot&{charged:boolean})[]=[];
  get charged(){return this.module==='boost'&&this.still>.25}
  private rate(){return this.upgraded?1.35:1}
  untilShot(now:number){
    const remaining=Math.max(0,this.ready)/this.rate();
    const fast=Math.max(0,this.hotUntil-now);
    return remaining-Math.min(fast,remaining/2);
  }
  railSignal(now:number){
    if(this.module!=='boost')return;
    if(this.rails.some(r=>r.charged))return 'charged';
    if(this.ready>0&&this.untilShot(now)<=.55)return this.charged?'charged':'brace';
  }
  rockets:Rocket[]=[];
  mines:Timed[]=[];
  bursts:(Point&{time:number;size:number;color:number})[]=[];
  cores:Timed[]=[];
  recovered=0;hits=0;neutralized=0;
  hotUntil=0;
  surgeUntil=0;
  // Recovered cores disrupt reinforcements once when the final commander's armour opens.
  counter(g:WestGate){
    if(!this.upgraded)return;
    this.surgeUntil=g.time+2;
    for(const d of g.drones)if(!d.heavy){d.frozen=2;d.aim=undefined}
    g.player.hp=Math.min(g.maxHP,g.player.hp+18);
    g.cue('research',g.player);
  }
  jammed=false;
  private nextElite=19;
  private eliteIndex=0;
  private serial=100000;
  private ready=0;
  private lastDash=0;
  private still=0;
  constructor(private seed:number){}
  spent=0;
  get available(){return this.recovered-this.spent}
  get upgraded(){return this.available>=3}
  // Each squad leader has its own attack. Consecutive leaders have different roles.
  promote(g:WestGate,d:Flyer){
    if(g.time<this.nextElite||g.boss||g.drones.some(f=>f.special&&f.special!=='shard'))return;
    d.special=types[(this.seed+this.eliteIndex++)%3]!;
    d.role='scout';d.hp=(g.time<140?26:53)*(g.intense?1.2:1);
    d.cooldown=.52;
    this.nextElite=g.time+(g.intense?14:19);
  }
  advance(g:WestGate,d:Flyer,dt:number,r:number){
    const p=g.player,dx=(p.x-d.x)/r,dz=(p.z-d.z)/r;
    if(d.special==='sniper'){
      if(d.aim){
        d.windup=(d.windup??0)-dt;
        if(d.windup<=0){
          if(segment(p,d,d.aim)<.85)g.harm(16);
          g.cue('strike',d.aim);d.aim=undefined;d.cooldown=2.6;
        }
        return;
      }
      if(r<13&&d.cooldown<=0){
        d.aim={x:d.x+dx*21,z:d.z+dz*21};d.windup=1.36;g.cue('alarm',d);return;
      }
      if(r<8)return;
    }
    if(d.special==='jammer'&&r<6)return;
    const speed=d.special==='shard'?5.65:d.special==='splitter'?2.55:3.2;
    if(r>.8){d.x+=dx*dt*speed;d.z+=dz*dt*speed}
    if(r<1.15&&d.cooldown<=0){g.harm(d.special==='shard'?7:13);d.cooldown=1.2}
  }
  defeat(g:WestGate,d:Flyer){
    if(!d.special||d.special==='shard')return;
    this.neutralized++;
    this.cores.push({...point(d),until:g.time+7});
    if(d.special!=='splitter')return;
    for(let i=0;i<3;i++){
      if(g.drones.filter(f=>!f.heavy&&f.hp>0).length>=maxEscorts)break;
      g.drones.push({x:d.x+Math.sin(i*2.094),z:d.z+Math.cos(i*2.094),id:++this.serial,heavy:false,
        role:'scout',special:'shard',hit:0,hp:4,cooldown:.55});
    }
  }
  finish(){
    this.cores=[];this.mines=[];this.rockets=[];this.rails=[];this.bursts=[];this.jammed=false;
  }
  private hit(g:WestGate,d:Flyer,power:number){
    if(d.hp<=0||d.heavy&&g.shields)return;
    d.hp-=power*(d.heavy?(g.weak?1.2:.48):1);d.hit=.18;this.hits++;
  }
  private explode(g:WestGate,o:Point,size:number,power:number,color:number){
    this.bursts.push({...point(o),time:g.time,size,color});
    for(const d of g.drones)if(distance(d,o)<size)this.hit(g,d,power);
    g.cue('burst',o);
  }
  tick(g:WestGate,dt:number){
    const t=g.time,p=g.player,kit=this.module;
    this.jammed=g.drones.some(d=>d.hp>0&&d.special==='jammer'&&!d.frozen&&distance(d,p)<7);
    this.cores=this.cores.filter(c=>{
      if(t>=c.until)return false;
      if(distance(c,p)>1.65)return true;
      this.recovered++;this.hotUntil=t+9;this.ready=0;g.charge=Math.min(100,g.charge+25);g.cue('research',p);return false;
    });
    if(!kit)return;
    this.rails=this.rails.filter(b=>t-b.time<.32);
    this.bursts=this.bursts.filter(b=>t-b.time<.55);
    this.rockets=this.rockets.filter(m=>{
      if(m.target.hp>0)m.to=point(m.target);
      if(t-m.time<.54)return true;
      const arc=g.shift?.legend==='split'&&m.target.hit>0;
      this.explode(g,m.to,arc?3.4:2.2,arc?11:6,arc?0x46faff:0xff9121);return false;
    });
    this.mines=this.mines.filter(m=>{
      if(t>m.until)return false;
      if(!g.drones.some(d=>d.hp>0&&distance(d,m)<2.15))return true;
      this.explode(g,m,4.25,16,0x28ffc2);
      for(const d of g.drones)if(!d.heavy&&distance(d,m)<4.25){d.frozen=1.2;d.aim=undefined}
      return false;
    });
    const dash=g.dash>this.lastDash;
    this.lastDash=g.dash;
    this.still=p.moving?0:this.still+dt;
    this.ready-=dt*(t<this.hotUntil?2:1)*this.rate();
    if(kit==='scanner'){
      if((dash||this.ready<=0)&&this.mines.length<4){
        this.mines.push({...point(p),until:t+6});this.ready=3.5;
      }
      return;
    }
    if(this.ready>0)return;
    const live=g.drones.filter(d=>d.hp>0&&!(d.heavy&&g.shields));
    if(!live.length)return;
    if(kit==='boost'){
      const target=live.reduce((a,b)=>distance(a,p)<distance(b,p)?a:b);
      const r=distance(p,target)||1;
      const to={x:p.x+(target.x-p.x)*22/r,z:p.z+(target.z-p.z)*22/r};
      this.rails.push({from:point(p),to,time:t,charged:this.charged});
      for(const d of live)if(segment(d,p,to)<1.05)this.hit(g,d,this.charged?24:12);
      this.ready=2.3;g.cue('rail',p);
    }else{
      live.sort((a,b)=>b.hp-a.hp);
      for(let i=0;i<3;i++){
        const target=live[i%live.length]!;
        this.rockets.push({from:point(p),to:point(target),target,side:i-1,time:t});
      }
      this.ready=3.25;g.cue('salvo',p);
    }
  }
}

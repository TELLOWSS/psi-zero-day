import {onModule} from './watch-career';
import type {Mission} from './watch-route';
import type {Flyer,Point,WestGate} from './watch-remaster';
import type {Pattern} from './watch-encounters';

// Local incident coordinates, cumulative capture time, interception quota
// and the attack used on the first transformed salvo of each commander.
export const directives={
  harbor:     {x:-5,z:4,hold:2,quota:3,move:'pincer'},
  tunnel:     {x:3,z:-6,hold:2.5,quota:2,move:'rail'},
  tower:      {x:6,z:2,hold:1.5,quota:4,move:'spiral'},
  plant:      {x:-4,z:-5,hold:3,quota:2,move:'gas'},
  demolition: {x:7,z:-3,hold:2,quota:3,move:'cascade'},
  offshore:   {x:-6,z:1,hold:2.5,quota:3,move:'broadside'},
  rail:       {x:-3,z:6,hold:1.5,quota:4,move:'trail'},
  solar:      {x:5,z:-5,hold:2.5,quota:3,move:'fan'},
  wind:       {x:7,z:3,hold:2,quota:4,move:'sweep'},
  cryo:       {x:4,z:5,hold:3,quota:2,move:'ring'},
  forge:      {x:-7,z:-2,hold:2,quota:3,move:'cross'},
  dam:        {x:-5,z:-6,hold:2.5,quota:3,move:'fork'}
} as const satisfies Record<Mission,Point&{hold:number;quota:number;move:Pattern}>;

export type Assignment='secure'|'intercept';
type Squad={left:Flyer;right:Flyer;center:Point;axis:Point;at:number};
const range=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
export const secureRadius=2.1;
export const comboWindow=4;
export class Tactics{
  private leader?:Flyer;
  private salvo=0;
  phaseAt=-Infinity;
  nextTeam=14;
  squad?:Squad;
  readonly duration:number;
  private opening:number;
  private round=0;
  private mirror:number;
  private startKills=0;
  readonly spec:typeof directives[Mission];
  point:Point;
  order?:Assignment;
  state:'waiting'|'offer'|'active'|'done'|'expired'|'passed'='waiting';
  until=0;
  hold=0;
  completed=0;
  accepted=0;
  returns=0;
  combo=0;
  peak=0;
  lastKill=-Infinity;
  lastReturn=-Infinity;
  activated=-Infinity;
  uses=0;
  constructor(mission:Mission,seed:number,long:boolean){
    this.spec=directives[mission];
    this.duration=long?38:24;
    this.mirror=seed%2?1:-1;
    this.point={x:this.spec.x*this.mirror,z:this.spec.z};
    this.opening=(long?19:7)+seed%5;
  }
  get quota(){return this.spec.quota+this.round*2}
  progress(g:WestGate){
    return this.order==='secure'?this.hold/this.spec.hold:Math.min(1,(g.kills-this.startKills)/this.quota);
  }
  respond(g:WestGate,choice:Assignment|'pass'){
    if(this.state!=='offer'||g.time>=this.until||g.status!=='active'||g.objective==='exit')return false;
    if(choice==='pass'){this.state='passed';return true}
    this.accepted++;this.order=choice;this.state='active';
    this.hold=0;this.startKills=g.kills;this.until=g.time+this.duration;
    return true;
  }
  private activate(g:WestGate){
    this.activated=g.time;this.uses++;
    switch(g.operator){
      case 'player':g.skill=Math.min(100,g.skill+24);break;
      case 'kang_taesik':g.player.hp=Math.min(g.maxHP,g.player.hp+18);break;
      case 'yoon_sungho':
        for(const d of g.drones)if(!d.heavy&&range(d,g.player)<=6)d.frozen=Math.max(2,d.frozen??0);
        break;
      case 'lee_jaehoon':g.charge=100;break;
      case 'lim_junho':g.immune=Math.max(g.immune,1.8);break;
      case 'safety_monitor':
        for(const s of g.strikes){s.delay+=.8;s.duration+=.8}
        g.weak=Math.max(g.weak,3);break;
    }
    onModule(g);
  }
  reflect(g:WestGate){
    this.returns++;this.lastReturn=g.time;
    if(this.completed&&g.time-this.activated>=g.moduleCooldown)this.activate(g);
  }
  kill(t:number){
    this.combo=t-this.lastKill<=comboWindow?this.combo+1:1;
    this.peak=Math.max(this.peak,this.combo);this.lastKill=t;
  }
  private incident(g:WestGate,dt:number){
    const t=g.time;
    if(g.objective==='exit'){
      if(this.state==='offer'||this.state==='active')this.state='expired';
      return;
    }
    if(!this.round&&g.shift&&t>=174&&g.shift.miniDone&&this.state!=='active'&&this.state!=='offer'){
      this.round=1;this.opening=t;this.state='waiting';this.order=undefined;
      this.point={x:-this.mirror*this.spec.x,z:-this.spec.z};
    }
    if(this.state==='waiting'&&t>=this.opening&&g.limit-t>27&&!g.boss){
      this.state='offer';this.until=t+18;
    }
    if((this.state==='active'||this.state==='offer')&&t>=this.until)this.state='expired';
    if(this.state!=='active'||!g.player.hp)return;
    if(this.order==='secure'&&range(g.player,this.point)<=secureRadius)this.hold+=dt;
    if(this.progress(g)<1)return;
    this.state='done';this.completed++;
    if(this.order==='secure')g.guard=1;
    else g.skill=Math.min(100,g.skill+30);
    this.activate(g);
  }
  phase(g:WestGate){
    const b=g.boss;
    if(!b||b.hp<=0||!g.secondPhase||this.leader===b)return;
    this.leader=b;this.phaseAt=g.time;this.salvo=0;
  }
  pattern(g:WestGate,base:Pattern):Pattern{
    this.phase(g);
    if(!g.secondPhase||g.difficulty==='story')return base;
    // Alternate a district signature with the commander’s existing rotation.
    if(this.salvo++%2===0)return this.spec.move;
    return base!==this.spec.move?base:(this.spec.move==='ring'?'fan':'ring');
  }
  tick(g:WestGate,dt:number){
    if(g.time-this.lastKill>comboWindow)this.combo=0;
    this.phase(g);this.incident(g,dt);
  }
  coordinate(g:WestGate,dt:number,mark:(point:Point)=>void){
    if(g.difficulty==='story'||g.boss||g.objective==='exit'){this.squad=undefined;return}
    if(g.halted){if(this.squad)this.squad.at+=dt;return}
    if(!this.squad&&g.time>=this.nextTeam){
      // Reserve coordinated attacks for gaps in the existing pressure cycle.
      if(g.shift&&this.state!=='active'&&!this.completed)return;
      if(g.drones.length>8||g.strikes.length||g.shift?.raider||g.shift?.mark||g.machinery?.front)return;
      this.nextTeam=g.time+1;
      const eligible=g.drones.filter(d=>this.available(d,g)&&range(d,g.player)>2.8&&range(d,g.player)<11);
      if(eligible.length<2)return;
      const left=eligible[0]!,right=eligible[1]!;
      const dx=left.x-g.player.x,dz=left.z-g.player.z,len=Math.hypot(dx,dz);
      const axis={x:-dz/len,z:dx/len};
      this.squad={left,right,center:{x:g.player.x,z:g.player.z},axis,at:g.time+1.65};
      this.nextTeam=g.time+(g.intense?12:17);
    }
    const s=this.squad;
    if(!s)return;
    if(!this.available(s.left,g)||!this.available(s.right,g)){this.squad=undefined;return}
    if(g.time>=s.at){
      // Two locked salvos leave a lane between them. Destroying or freezing
      // either wing before launch cancels the pair.
      for(const side of [-1,1])mark({x:s.center.x+side*s.axis.x*2.4,z:s.center.z+side*s.axis.z*2.4});
      this.squad=undefined;
    }
  }
  private available(d:Flyer,g:WestGate){
    return d.hp>0&&!d.heavy&&!d.relayGuard&&!d.special&&!d.aim&&!(d.frozen&&d.frozen>0)&&
      d!==g.shift?.raider&&(d.role==='scout'||d.role==='armor'||!d.role)&&g.drones.includes(d);
  }
  flank(d:Flyer,dt:number){
    const s=this.squad;
    if(!s||d!==s.left&&d!==s.right)return false;
    const side=d===s.left?1:-1;
    const dx=s.center.x+side*4.25*s.axis.x-d.x,dz=s.center.z+side*4.25*s.axis.z-d.z;
    const speed=Math.min(1,dt*3.65/Math.max(.01,Math.hypot(dx,dz)));
    d.x=Math.max(-12,Math.min(12,d.x+dx*speed));
    d.z=Math.max(-10,Math.min(10,d.z+dz*speed));
    return true;
  }
}

export function distinction(g:WestGate){
  if(g.status!=='clear')return;
  if(g.tactics.returns>=2)return 'counter';
  if(g.tactics.completed)return 'response';
  if(!g.hits)return 'clean';
  if(g.counter.peak>=2)return 'evade';
  if(g.tactics.peak>=5)return 'combo';
  if(g.rescue==='safe'&&g.switched)return 'rescue';
}

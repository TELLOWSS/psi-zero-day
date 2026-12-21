import {distance,type Point,type WestGate} from './watch-remaster';

export type SortieKind='supply'|'courier'|'circuit';
export type Prize='salvo'|'guard'|'core'|'blackout';
export type Sortie={kind:SortieKind;start:number;until:number;points:Point[];step:number;hold:number;direction:number};
export const pickupRadius=1.55;
export const supplyHold=.3;
export const reserveGoal=5;
export function courierPosition(u:number,direction:number){
  return {x:(20*u-10)*direction,z:Math.sin(u*Math.PI*2)*4*direction};
}
const slots=[
  [23,40,'supply'],[63,79,'courier'],[89,108,'circuit'],[119,144,'supply'],
  [155,177,'courier'],[190,207,'circuit'],[222,241,'supply']
] as const;
const cap=(x:number,r:number)=>Math.min(r,Math.max(-r,x));

// Fixed windows leave the north gate rushes and boss transitions clear.
// Local layout variation never consumes the spawn or upgrade RNG.
export class Sorties{
  private slot=0;
  active?:Sortie;
  prize?:Prize;
  noticeUntil=0;
  private responseUntil=0;
  private nextResponse=0;
  private responses=0;
  private spent=false;
  get reserve(){return this.completed>=reserveGoal&&!this.spent}
  block(){
    if(!this.reserve)return false;
    this.spent=true;return true;
  }
  salvos=0;
  points=0;
  started=0;
  readonly tally={salvo:0,guard:0,core:0,blackout:0};
  get completed(){return this.tally.salvo+this.tally.guard+this.tally.core+this.tally.blackout}
  get current(){return this.active?.points[this.active.step]}
  constructor(private seed:number){}

  private open(g:WestGate,kind:SortieKind,end:number){
    const p=g.player,start=g.time;
    const direction=(this.seed+Math.floor(this.slot/2))%2?1:-1;
    let points:Point[];
    if(kind==='supply'){
      const x=cap(p.x,5.6),z=cap(p.z+(p.z>0?-4:4),7);
      points=[{x:x-4.1,z},{x:x+4.1,z}];
    }else if(kind==='courier'){
      points=[{x:-10*direction,z:0}];
    }else{
      const side=p.x>0?-1:1;
      points=[{x:side*3,z:direction*4.6},{x:side*7,z:-direction*3.5},{x:-side*4.5,z:-direction*1.8}];
    }
    this.active={kind,start,until:Math.min(end,start+(kind==='circuit'?16:12)),step:0,hold:0,points,direction};
    this.started++;
    g.cue('dispatch',points[0]!);
  }

  private award(g:WestGate,prize:Prize){
    const s=g.shift!,p=g.player;
    this.responseUntil=Math.min(this.active!.until,g.time+9);
    this.nextResponse=g.time+.5;this.responses=0;
    this.active=undefined;this.tally[prize]++;
    this.prize=prize;this.noticeUntil=g.time+2.4;
    this.points+=prize==='blackout'?600:prize==='core'?250:150;
    switch(prize){
      case 'salvo':
        this.salvos++;g.charge=100;break;
      case 'guard':
        p.hp=Math.min(g.maxHP,p.hp+25);g.guard=1;break;
      case 'core':
        s.arsenal.recovered++;s.arsenal.hotUntil=Math.max(s.arsenal.hotUntil,g.time+9);break;
      case 'blackout':
        for(const d of g.drones)if(!d.heavy){d.frozen=Math.max(d.frozen??0,3);d.aim=undefined}
        s.surge=Math.max(s.surge,7);g.skill=100;
        g.cue('pulse',p);break;
    }
    g.cue('secured',p);
  }

  // One stored air strike per real pulse. Invulnerable bosses stay protected.
  fire(g:WestGate){
    if(!this.salvos)return;
    const targets=g.drones.filter(d=>d.hp>0&&(!d.heavy||!g.shields))
      .sort((a,b)=>Number(b.heavy)-Number(a.heavy)||distance(a,g.player)-distance(b,g.player)).slice(0,6);
    if(!targets.length)return;
    this.salvos--;g.cue('salvo',g.player);
    for(const d of targets){
      d.hp-=d.heavy?52:20;d.hit=.23;
      g.cue('airstrike',d);
    }
  }

  // Only respond during a lull inside the original slot.
  respond(g:WestGate){
    if(g.time>=this.responseUntil||this.responses>=3||g.time<this.nextResponse||
      g.drones.length||g.strikes.length||g.halted||g.intense||g.difficulty==='story'||
      g.shift!.mark||g.rescue==='escort'||g.operation.pad||g.operation.action)return false;
    this.nextResponse=g.time+1.9;
    this.responses++;
    return true;
  }
  tick(g:WestGate,dt:number){
    const t=g.time,s=g.shift!,p=g.player;
    if(g.boss||s.final||s.won||s.raider||g.rescue==='escort'){
      this.active=undefined;this.responseUntil=0;return;
    }
    while(this.slot<slots.length&&slots[this.slot]![1]<=t)this.slot++;
    const slot=slots[this.slot];
    const node=g.expedition?.active;
    const required=node&&t>=node.opens;
    if(this.active&&(t>=this.active.until||required))this.active=undefined;
    const end=Math.min(slot?.[1]??0,node?.opens??Infinity,g.operation.nextAt);
    if(!this.active&&slot&&t>=slot[0]&&end-t>=8&&!required&&!s.mark&&!g.operation.pad&&!g.operation.action){
      this.slot++;
      this.open(g,slot[2],end);
    }
    const event=this.active;
    if(!event)return;
    const target=event.points[event.step]!;
    if(event.kind==='supply'){
      const index=event.points.findIndex(point=>distance(p,point)<=pickupRadius);
      event.hold=index<0||p.moving||g.dash>g.dodgePeriod-.16?0:event.hold+dt;
      if(event.hold>=supplyHold)this.award(g,index===0?'salvo':'guard');
    }else if(event.kind==='courier'){
      const u=(t-event.start)/(event.until-event.start);
      Object.assign(target,courierPosition(u,event.direction));
      if(distance(p,target)<=pickupRadius&&g.dash>g.dodgePeriod-.16)this.award(g,'core');
    }else if(distance(p,target)<=pickupRadius){
      if(++event.step===event.points.length)this.award(g,'blackout');
      else g.cue('node',target);
    }
  }
}

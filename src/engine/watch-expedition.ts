import type {Mission} from './watch-route';
import type {WestGate} from './watch-remaster';
import type {Site} from './watch-campaign';

export type ExpeditionSite=Exclude<Site,'harbor'>;
export type ExpeditionAction='hold'|'dash'|'pulse'|'window'|'visit';
type Point={x:number;z:number};
export type Milestone=Point&{readonly action:ExpeditionAction;readonly seconds?:number;readonly radius:number;readonly opens:number};
const node=(x:number,z:number,action:ExpeditionAction,opens:number,seconds?:number):Milestone=>({x,z,action,opens,seconds,radius:1.9});

/** Fictional gameplay objectives; no control of the actual environment or storage. */
export const expeditionRoutes:Readonly<Record<ExpeditionSite,readonly Milestone[]>>={
  tunnel:[node(-7,1,'hold',8,1.4),node(5,-3,'hold',41,1.4)],
  tower:[node(-5,2,'window',12,1.1),node(6,-3,'window',47,1.1)],
  plant:[node(6,2,'pulse',8),node(-5,-3,'pulse',51)],
  demolition:[node(-6,0,'dash',12),node(6,-4,'dash',56)],
  offshore:[node(-8,4,'visit',6),node(0,0,'window',34,.8),node(7,-5,'visit',63)],
};

const cycle=8,openFor=4.6;
export const expeditionGateOpen=(time:number)=>time%cycle<openFor;
export function milestoneState(node:Milestone,p:Point,time:number){
  const distance=Math.hypot(node.x-p.x,node.z-p.z);
  const opensIn=Math.max(0,node.opens-time);
  const wait=node.action==='window'&&!expeditionGateOpen(time)?cycle-time%cycle:0;
  return {distance,inside:distance<=node.radius+1e-8,opensIn,wait};
}
type Tick={position:Point;moving:boolean;dash:boolean;pulse:boolean;time:number;dt:number};
export class ExpeditionRoute{
  index=0;
  progress=0;
  supportUsedAt?:number;
  constructor(readonly site:ExpeditionSite){}
  get steps(){return expeditionRoutes[this.site]}
  get active(){return this.steps[this.index]}
  get complete(){return this.index===this.steps.length}
  tick({position,moving,dash,pulse,time,dt}:Tick){
    const active=this.active;
    if(!active)return false;
    const {inside,opensIn,wait}=milestoneState(active,position,time);
    if(!inside||opensIn||wait){
      this.progress=0;return false;
    }
    let confirmed=false;
    switch(active.action){
      case 'visit':confirmed=true;break;
      case 'dash':confirmed=dash;break;
      case 'pulse':confirmed=pulse;break;
      case 'hold':
      case 'window': {
        if(moving||dash){this.progress=0;return false}
        this.progress+=Math.max(0,Math.min(dt,.15));
        confirmed=this.progress+1e-6>=(active.seconds??0);
      }
    }
    if(!confirmed)return false;
    this.index++;
    this.progress=0;
    return true;
  }
}

/** Preserve the original harbor journal key and keep other 5-minute journals isolated. */
export function shiftJournalKey(campaignKey:string,site:Mission){
  return campaignKey+'.lastShift.v1'+(site==='harbor'?'':'.'+site)
}

/** One automatic reserve per completed operation; deliberately does not alter score or save shape. */
export function applyExpeditionSupport(g:WestGate,evadeStarted:boolean){
  const route=g.expedition;
  if(!route?.complete||route.supportUsedAt!==undefined||g.status!=='active')return false;
  const p=g.player;
  switch(route.site){
    case 'tunnel':
      if(!g.boss||g.charge>40)return false;
      g.charge=100;break;
    case 'tower':
      if(!g.boss||!evadeStarted)return false;
      g.immune=Math.max(g.immune,1.2);break;
    case 'plant':
      if(p.hp>g.maxHP*.6||p.hp<=0)return false;
      p.hp=Math.min(g.maxHP,p.hp+24);break;
    case 'demolition':
      if(!g.boss||g.shields||g.weak>=1)return false;
      g.weak=Math.max(g.weak,2.8);break;
    case 'offshore': {
      if(g.rescue!=='escort'||g.guard>0)return false;
      const m=g.shift?.mark;
      const exposed=!!m&&g.time>=m.lock&&m.impact-g.time<1.1&&Math.hypot(p.x-m.x,p.z-m.z)<4.7||
        g.strikes.some(s=>s.delay<1.1&&Math.hypot(p.x-s.x,p.z-s.z)<s.radius);
      if(!exposed)return false;
      g.guard=1;break;
    }
  }
  route.supportUsedAt=g.time;
  g.cue('support',p);
  return true;
}

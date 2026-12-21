import {Sorties} from './watch-sortie';
import {Arsenal,modules} from './watch-arsenal';
import {gear,type Gear} from './watch-campaign';
import {distance,gate,type Point,type WestGate,type Flyer} from './watch-remaster';
import {maxEscorts,type Role} from './watch-encounters';
import type {ExpeditionSite} from './watch-expedition';

const expeditionThreats:Readonly<Record<ExpeditionSite,readonly Role[]>>={
  tunnel:['scout','lancer','scout','mortar'],
  tower:['lancer','lancer','scout','mortar'],
  plant:['armor','mortar','lancer','armor'],
  demolition:['mortar','armor','mortar','scout'],
  offshore:['scout','lancer','mortar','lancer'],
};

export const shiftLimit=345, lieutenantAt=145, finalAt=265;
export const weapons=['split','shield','boots'] as const;
export type Weapon=typeof weapons[number];
export const combinations=weapons.flatMap(k=>modules.map(m=>k+'-'+m));
export type Journal={builds?:string[];best:number;wins:Weapon[];chain:number};
export function journal(raw?:unknown):Journal{
  const r=raw as Partial<Journal>|null;
  const count=(n=0)=>Number.isSafeInteger(n)&&n>=0?n:0;
  const builds=combinations.filter(id=>Array.isArray(r?.builds)&&r.builds.includes(id));
  return {...(builds.length?{builds}:{}),best:count(r?.best),chain:count(r?.chain),wins:weapons.filter(k=>Array.isArray(r?.wins)&&r.wins.includes(k))};
}
export function saveShift(old:Journal,g:WestGate){
  const run=g.shift;
  if(!run||g.status!=='clear')return old;
  const next=journal(old);
  next.best=Math.max(old.best,g.score);next.chain=Math.max(old.chain,run.peak);
  if(run.legend&&!next.wins.includes(run.legend))next.wins.push(run.legend);
  if(run.buildId&&!next.builds?.includes(run.buildId))next.builds=[...(next.builds??[]),run.buildId];
  return next;
}
type Drop=Point&{value:number;born:number};
type Arc={a:Point;b:Point;start:number;kind:Weapon};
type Field=Point&{time:number;radius:number};
const xy=({x,z}:Point)=>({x,z});
const roles:Role[][]=[
  ['scout','scout','lancer','scout','scout','armor'],
  ['mortar','scout','lancer','armor','scout','scout'],
  ['armor','lancer','scout','mortar','scout','lancer'],
  ['mortar','lancer','armor','lancer','scout','armor']
];
const requirements=[3,7,12,17,23,30,36,42,49,53,60,70];
const raids=[52,108,178,210,242],siege=[48,83,116,175,207,242];
export const callRadius=1.55,escortRadius=2.1;
export class Shift{
  readonly limit=shiftLimit;
  readonly callPoint={x:0,z:8.6};
  callProgress=0;
  repaired=false;
  get canRepair(){return !this.repaired&&this.hull>0&&this.hull<3&&this.arsenal.available>=2&&!this.won}
  repair(g:WestGate){
    if(!this.canRepair||g.status!=='active'||g.choices.length)return;
    this.repaired=true;this.hull++;this.arsenal.spent+=2;
    this.callProgress=0;g.cue('power',gate);g.cue('guard',gate);
  }
  get intact(){return this.hull===3&&!this.repaired}
  get early(){return this.arsenal.spent>=(this.repaired?5:3)}
  canCall(g:WestGate){
    return !!this.legend&&!this.final&&g.time>=185&&g.time<finalAt&&g.switched&&g.rescue==='safe'
      &&!this.raider&&this.arsenal.upgraded;
  }
  readonly arsenal:Arsenal;
  readonly sorties:Sorties;
  get moduleDraft(){return !!this.main&&!this.arsenal.module&&!this.special}
  get buildId(){return this.legend&&this.arsenal.module?this.legend+'-'+this.arsenal.module:undefined}
  readonly ranks:Record<Gear,number>={split:0,shield:0,boots:0,scanner:0,boost:0,capacitor:0};
  level=0;xp=0;chain=0;peak=0;lastKill=-10;
  drops:Drop[]=[];arcs:Arc[]=[];fields:Field[]=[];
  blades:Point[]=[];
  mark?:Point&{lock:number;impact:number};
  special=false;legend?:Weapon;legendAt=0;legendKills=0;
  mini=false;miniDone=false;final=false;won=false;
  bossMax=0;deflected=0;surge=0;counterUntil=0;
  hull=3;stops=0;raider?:Flyer;raiderMax=0;
  main?:Weapon;
  secondary?:Weapon;
  focus=0;
  private raid=0;
  private sprintAt=Infinity;
  sprintCountdown(now:number){return this.raider?this.sprintAt-now:Infinity}
  private lastBlast=0;
  private next=1;
  private flank:Flyer[]=[];
  private flankAt=0;
  private quiet=0;
  private squad=0;
  private shot=0;
  private nextMark=30;
  private nextSave=0;
  private trail=0;
  private tickBlade=0;
  private nextGuard=0;
  private nextAlly=0;
  private lastDash=0;
  private random:number;
  private attacker=50000;
  private armAt=0;
  private get maxLevel(){return requirements.length}
  constructor(private seed:number,readonly start?:Weapon){
    this.sorties=new Sorties(seed);this.arsenal=new Arsenal(seed);this.random=seed>>>0;
    if(start){this.main=start;this.ranks[start]=1}
  }
  stat(k:Gear,n:number,g:WestGate){
    return String({split:n,shield:n+1,boots:((2.6-n*.3)*(g.operator==='lim_junho'?2/2.6:1)).toFixed(1),boost:(2.75+n*.58).toFixed(2),
      scanner:(2.65+n*1.18).toFixed(2),capacitor:4+n*2}[k]);
  }
  get need(){return requirements[this.level]??0}
  get goalMet(){return this.level>=this.maxLevel}
  get rush(){return this.surge>0}
  get burstRadius(){return this.legend==='boots'?3.9:2.6}
  get speed(){return 5.95+.24*this.ranks.boots}
  get dashPeriod(){return this.legend==='boots'?.8:2.6-this.ranks.boots*.3}
  get healRange(){return 2.65+this.ranks.scanner*1.18}

  private roll(){
    this.random=(Math.imul(this.random,1664525)+1013904223)>>>0;
    return this.random/4294967296;
  }
  private draft(g:WestGate){
    if(this.special||!this.main){g.choices=[...weapons];return}
    if(this.moduleDraft){g.choices=[...modules];return}
    const deck=gear.filter(k=>this.ranks[k]<4&&(k===this.main||!weapons.some(w=>w===k)));
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(this.roll()*(i+1));[deck[i],deck[j]]=[deck[j]!,deck[i]!];
    }
    // A player can always continue at least one chosen weapon.
    const held=deck.find(k=>k===this.main);
    if(held&&!deck.slice(0,3).includes(held))deck[0]=held;
    g.choices=deck.slice(0,3);
  }
  choose(g:WestGate,id:Gear){
    if(!g.choices.includes(id)||g.status!=='active')return false;
    if(this.special){
      const key=weapons.find(w=>w===id);if(!key)return false;
      if(this.main===key)this.focus=this.ranks[key]*5;
      else if(this.main){
        this.secondary=this.main;
        this.ranks[this.main]=Math.min(2,this.ranks[this.main]);
      }
      this.main=this.legend=key;this.ranks[key]=4;this.legendAt=g.time;this.special=false;
      this.surge=7;this.armAt=g.time+6;
    }else{
      if(this.ranks[id]>=4||this.goalMet)return false;
      if(this.moduleDraft)this.arsenal.module=modules.find(k=>k===id);
      this.main??=weapons.find(k=>k===id);
      this.xp-=this.need;this.level++;this.ranks[id]++;
    }
    g.player.hp=Math.min(g.maxHP,g.player.hp+(id==='scanner'?24:6));
    g.immune=Math.max(g.immune,.85);g.choices=[];
    return true;
  }
  private scatter(g:WestGate){
    const elapsed=g.time,stage=elapsed<40?0:elapsed<90?1:elapsed<180?2:3;
    const pool=g.expedition&&stage>0?expeditionThreats[g.expedition.site]:roles[stage]!;
    const hard=g.intense,elite=g.difficulty==='extreme';
    const n=2+stage+(hard?1:0)+(this.miniDone&&!g.boss?2:0);
    const limit=g.difficulty==='story'?15:g.intense?maxEscorts:20;
    const count=Math.min(n,limit-g.drones.filter(d=>!d.heavy).length);
    // If the previous squad was cleared, send the rear half on the offbeat.
    // No extra spawns, XP or rolls. Keep the original burst when under pressure.
    const split=!g.intense&&!g.drones.length&&!g.boss&&!this.raider&&count>=2&&this.quiet>.1;
    const interval=(g.boss?3.1:stage===0?2.4:stage===3?1.64:2.14)*g.rules.interval;
    this.flankAt=elapsed+interval*.5;
    const side=this.squad++%3;
    const base=this.roll()*Math.PI*2;
    for(let j=0;j<count;j++){
      const angle=base+(side===0?j*.31:side===1?j*2*Math.PI/n:Math.PI*(j%2)+j*.16);
      let x=11.5*Math.cos(angle),z=9.3*Math.sin(angle);
      if(distance(g.player,{x,z})<5){x=-x;z=-z}
      const role:Role=elapsed<12?'scout':g.machinery&&j===0?g.machinery.spec.unit:pool[(j+this.squad+this.seed)%pool.length]!;
      const hp=(role==='armor'?9:role==='lancer'?4:5)+stage+(elite?2:0)+(this.miniDone?4:0);
      const d={x,z,id:++this.attacker,role,heavy:false,hp,cooldown:1.15+this.roll()*.7,hit:0};
      if(split&&j>=Math.ceil(count/2))this.flank.push(d);
      else{this.arsenal.promote(g,d);g.drones.push(d)}
    }
    this.next=elapsed+interval;
  }
  private deployFlank(g:WestGate){
    if(!this.flank.length||g.time<this.flankAt)return;
    if(!g.boss&&!this.won){
      for(const d of this.flank){
        if(g.drones.length>=(g.difficulty==='story'?15:20))break;
        // Arrive on the far approach so the next target has time to telegraph.
        if(g.player.x*d.x+g.player.z*d.z>0){d.x=-d.x;d.z=-d.z}
        g.drones.push(d);
      }
    }
    this.flank=[];
  }
  private commander(g:WestGate,final:boolean){
    const p=g.player;
    this.mini=true;this.final=final;
    this.bossMax=Math.round((final?(g.difficulty==='hard'?1580:1750):430)*g.rules.boss);
    g.drones.push({id:++this.attacker,heavy:true,hp:this.bossMax,x:p.x<0?4:-4,z:p.z<0?4:-4,cooldown:2.2,hit:0});
    g.part=final?10:5;g.broken=false;g.partSide=p.x<0?-1:1;
    this.nextMark=g.time+2;this.mark=undefined;g.strikes=[];g.weak=0;
    g.cue('arrival',g.boss!);
  }
  private arc(g:WestGate,a:Point,d:Flyer,damage:number,kind:Weapon|'shot'){
    const boss=d.heavy;
    if(d.hp<=0||boss&&g.shields)return;
    const mult=boss?(g.weak>0?1.35:g.broken?.74:.42):1;
    d.hp-=damage*mult*(kind===this.legend?1+this.focus/100:1);d.hit=.13;
    if(kind!=='shot'&&this.arcs.length<48)this.arcs.push({a:xy(a),b:xy(d),kind,start:g.time});
  }
  private weaponsTick(g:WestGate,dt:number){
    const p=g.player,t=g.time,r=this.ranks;
    this.arcs=this.arcs.filter(a=>t-a.start<.21);
    this.fields=this.fields.filter(f=>t-f.time<.48);
    const live=g.drones.filter(d=>d.hp>0&&(!d.heavy||!g.shields));
    const rapid=g.skillTime>0&&g.operator==='lee_jaehoon';
    const boosted=this.rush||rapid;
    this.shot-=dt*g.counter.speed(t)*(boosted?1.66:1)*(g.operator==='lee_jaehoon'?1.18:1);
    if(this.shot<=0&&live.length){
      const near=live.filter(d=>distance(d,p)<(this.arsenal.jammed?5.4:9+r.scanner*.8)).sort((a,b)=>distance(a,p)-distance(b,p));
      if(near.length){
        if(this.raider&&distance(p,this.raider)<5)near.sort((a,b)=>Number(b===this.raider)-Number(a===this.raider));
        this.shot=.31-r.boost*.024;
        const hit=near[0]!;
        g.cue('beam',hit,p);
        const dmg=2.75+r.boost*.58+(g.operator==='yoon_sungho'&&distance(hit,p)<5?1:0);
        for(const d of near.slice(0,rapid?5:1)){
          this.arc(g,p,d,dmg,'shot');
          if(d.heavy&&!g.broken&&(p.x-d.x)*g.partSide>1&&--g.part<=0){
            g.broken=true;g.weak=3;g.cue('break',d);
          }
        }
        if(r.split){
          const visited=new Set([hit]);let prev=hit;
          const jumps=this.legend==='split'?9:r.split;
          for(let i=0;i<jumps;i++){
            let best:Flyer|undefined,range=this.legend==='split'?9:5;
            for(const d of live)if(!visited.has(d)&&d.hp>0&&distance(prev,d)<range){best=d;range=distance(prev,d)}
            if(!best)break;
            this.arc(g,prev,best,dmg*(this.legend==='split'?1.55:.88),'split');
            visited.add(best);prev=best;
          }
          if(this.legend==='split'&&g.boss&&visited.has(g.boss))this.arc(g,prev,g.boss,4,'split');
        }
      }
    }
    this.blades=[];
    if(r.shield){
      const count=this.legend==='shield'?8:r.shield+1;
      for(let i=0;i<count;i++){
        const a=i*Math.PI*2/count+t*(3+.33*r.shield);
        const radius=this.legend==='shield'&&i%2?4.65:2.7;
        this.blades.push({x:p.x+radius*Math.cos(a),z:p.z+radius*Math.sin(a)});
      }
      if(t>=this.tickBlade){
        this.tickBlade=t+.16;
        for(const d of live){
          const blade=this.blades.find(b=>distance(b,d)<(d.heavy?2:1.3));
          if(!blade)continue;
          this.arc(g,blade,d,this.legend==='shield'?7:2+.6*r.shield,'shield');
          if(this.legend==='shield'&&d.heavy&&!g.shields&&!g.guard&&t>=this.nextGuard){
            this.nextGuard=t+17;g.guard=1;g.cue('guard',p);
          }
        }
      }
    }
    if(r.boots&&g.dash>this.lastDash){
      this.trail=t+.24;this.lastBlast=0;
    }
    this.lastDash=g.dash;
    if(this.trail>t&&t>=this.lastBlast){
      this.lastBlast=t+.09;
      this.fields.push({...xy(p),time:t,radius:this.burstRadius});
      for(const d of live)if(distance(d,p)<this.burstRadius+(d.heavy?1.5:0)){
        this.arc(g,p,d,4+r.boots*1.5,'boots');
        if(!d.heavy){d.frozen=.6;d.aim=undefined}
      }
    }
    if(g.rescue==='safe'&&t>=this.nextAlly&&live.length){
      this.nextAlly=t+(g.operator==='player'?2:3);
      const target=live.find(d=>d.role==='mortar')??live[0]!;
      this.arc(g,gate,target,10,'shield');
    }
  }
  private signal(g:WestGate){
    const t=g.time,p=g.player;
    if(!this.mark&&t>=this.nextMark){
      this.mark={...xy(p),lock:t+1.75,impact:t+3.12+(g.operator==='safety_monitor'?.65:0)};
      g.cue('alarm',p);
    }
    const m=this.mark;if(!m)return;
    if(t<m.lock){m.x=p.x;m.z=p.z}
    if(t<m.impact)return;
    this.mark=undefined;this.nextMark=t+(g.boss?5:g.intense?7:13);
    this.fields.push({...xy(m),time:t,radius:4.7});
    g.cue('strike',m);
    if(distance(m,p)<4.7)g.harm(18);
    let caught=0;
    for(const d of g.drones)if(distance(m,d)<(d.heavy?5.5:4.7)&&!(d.heavy&&g.shields)){
      if(d.heavy){
        d.hp-=this.final?125:62;g.weak=3.2;this.deflected++;
        if(distance(m,p)>=4.7){
          p.hp=Math.min(g.maxHP,p.hp+18);this.counterUntil=t+1.6;
          if(this.legend==='boots')g.charge=100;
          if(this.legend==='split'&&this.arsenal.upgraded)g.guard=1;
          g.cue('aid',p);
        }
      }
      else d.hp=0;
      d.hit=.3;caught++;
    }
    if(caught>=3){this.surge=Math.max(this.surge,4);g.cue('power',p)}
  }
  private collect(g:WestGate,dt:number){
    const p=g.player;
    for(let i=this.drops.length-1;i>=0;i--){
      const item=this.drops[i]!,d=distance(item,p);
      if(d<this.healRange||g.time-item.born>9||this.rush){
        if(d<.7){
          if(!this.goalMet)this.xp+=item.value;
          g.skill=Math.min(100,g.skill+.5);
          this.drops.splice(i,1);
        }else{
          const f=Math.min(1,dt*15/d);item.x+=(p.x-item.x)*f;item.z+=(p.z-item.z)*f;
        }
      }
    }
  }
  private defend(g:WestGate){
    const at=(g.intense?siege:raids)[this.raid];
    if(at===undefined||g.time<at||this.raider||g.boss||g.drones.length>=maxEscorts||this.final)return;
    this.raid++;
    this.sprintAt=g.machinery&&g.intense&&this.raid%2===0?g.time+2.6:Infinity;
    const x=(this.roll()<.5?-1:1)*10;
    this.raiderMax=Math.round((this.miniDone?104:47)*g.rules.boss);
    this.raider={x,z:g.machinery?6+2*(this.raid%2):8,hp:this.raiderMax,id:++this.attacker,heavy:false,role:'armor',hit:0,cooldown:0};
    g.drones.push(this.raider);g.cue('crisis',this.raider);
  }
  advanceRaider(g:WestGate,d:Flyer,dt:number){
    const r=distance(d,gate);
    if(r<1){
      this.hull--;this.raider=undefined;g.cue('strike',gate);
      if(!this.hull)g.player.hp=0;
      // Remove an escaped carrier without awarding a kill or XP.
      d.hp=0;return;
    }
    const stride=dt*(g.time>=this.sprintAt?5.6:g.intense?2.52:1.96)/r;
    d.x+=(gate.x-d.x)*stride;d.z+=(gate.z-d.z)*stride;
  }
  tick(g:WestGate,dt:number){
    const p=g.player,t=g.time;
    g.wave=t<40?0:t<90?1:t<180?2:3;
    this.surge=Math.max(0,this.surge-dt);
    if(t-this.lastKill>3.2)this.chain=0;
    if(g.rescue==='escort'&&distance(p,gate)<=escortRadius){
      g.rescue='safe';g.cue('rescue',gate);g.guard=1;this.surge=5;
      p.hp=Math.min(g.maxHP,p.hp+32);
    }
    this.defend(g);
    if(this.won&&g.switched&&g.rescue==='safe'){
      this.mark=undefined;this.arsenal.finish();g.drones=[];this.arcs=[];this.fields=[];this.blades=[];return;
    }
    if(this.canCall(g)&&distance(p,this.callPoint)<=callRadius&&!p.moving&&g.dash<=g.dodgePeriod-.16){
      this.callProgress+=dt/1.5;
      if(this.callProgress>=1){
        this.arsenal.spent+=3;this.callProgress=0;
        this.commander(g,true);
      }
    }else this.callProgress=0;
    if(!this.mini&&t>=lieutenantAt)this.commander(g,false);
    if(this.miniDone&&!this.final&&t>=Math.max(finalAt,this.armAt))this.commander(g,true);
    if(g.switched&&t>=this.nextSave&&p.hp<g.maxHP){
      p.hp=Math.min(p.hp+6,g.maxHP);this.nextSave=t+8;
    }
    if(!g.halted)this.deployFlank(g);
    this.quiet=(!g.drones.length&&!g.halted&&!this.flank.length&&!this.won)?this.quiet+dt:0;
    if(!g.halted&&t>=this.next&&!this.won){this.scatter(g);this.quiet=0}
    this.sorties.tick(g,dt);
    if(!this.flank.length&&this.quiet>.22&&this.sorties.respond(g)){
      const bearing=Math.atan2(-p.z,-p.x);
      for(const side of [-1,1]){
        const angle=bearing+side*.91;
        const d:Flyer={x:11.5*Math.cos(angle),z:9.3*Math.sin(angle),id:++this.attacker,
          role:'armor',heavy:false,hp:this.miniDone?25:14,hit:0,cooldown:1.5};
        g.drones.push(d);g.cue('reinforce',d);
      }
    }
    this.arsenal.tick(g,dt);
    this.weaponsTick(g,dt);
    if(!this.won)this.signal(g);
    this.collect(g,dt);
    if(!this.goalMet&&this.xp>=this.need&&!g.choices.length)this.draft(g);
  }
  defeated(g:WestGate,d:Flyer){
    if(!d.heavy){
      this.arsenal.defeat(g,d);
      if(this.raider===d){
        this.raider=undefined;this.stops++;this.surge=5;g.player.hp=Math.min(g.maxHP,g.player.hp+(g.intense?20:12));g.charge=100;g.cue('power',d);
      }
      this.lastKill=g.time;this.chain++;this.peak=Math.max(this.peak,this.chain);
      if(this.legend)this.legendKills++;
      if(this.chain%12===0){this.surge=Math.max(this.surge,4);g.cue('power',g.player)}
      if(!this.goalMet&&this.drops.length<72)this.drops.push({...xy(d),value:d.role==='armor'?2:1,born:g.time});
    }else if(this.final){
      this.won=true;this.mark=undefined;g.immune=Math.max(3,g.immune);
    }else{
      this.miniDone=true;this.special=true;this.draft(g);
      g.player.hp=Math.min(g.maxHP,g.player.hp+35);
    }
  }
}

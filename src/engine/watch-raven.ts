import {WestGate,dock,type Command,type Flyer} from './watch-remaster';
import {terrain,type Mission} from './watch-route';

export type RavenMode='rush'|'survival'|'duel';
export type RavenSave={xp:number;survival:number;rush:number;duel?:number};
export const levelCap=30;
export const threshold=(level:number)=>5*(level-1)*(level+6);
const safe=(v:unknown,max:number)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?Math.min(v,max):0;
export function readRaven(data?:Partial<RavenSave>|null):RavenSave{
  const duel=safe(data?.duel,99999);
  return {...(duel?{duel}:{}),xp:safe(data?.xp,threshold(levelCap)),survival:safe(data?.survival,99999),rush:safe(data?.rush,12)};
}
export function ravenLevel(xp:number){
  let level=1;
  while(level<levelCap&&xp>=threshold(level+1))level++;
  return level;
}
export const bladePower=(lv:number)=>5+(lv-1)*.45;
export const range=2.65;
export const forms=[1,10,20,30] as const;
export const ravenForm=(lv:number)=>forms.filter(n=>lv>=n).length-1;
export const duelLimit=120;
export const awakeDuration=8;
const drawWindow=.95,chainWindow=.94;

const drawReach=7;
export function ravenProgress(xp:number){
  const level=ravenLevel(xp),max=level===levelCap;
  const goal=threshold(level+1)-threshold(level);
  return {level,max,goal,value:max?goal:xp-threshold(level),remaining:max?0:threshold(level+1)-xp};
}
export type BladeMode='semi'|'manual'|'auto';
const rushReach=6.4;
export const rushCooldown=4.5;
export interface SwordInput {
  mode?:BladeMode; rush?:boolean;
  tap?:boolean; held?:boolean; charging?:boolean; release?:boolean;
  aim?:number;
}
export const fullCharge=.58;
type Swing={rush?:1|2;at:number;heavy:boolean;charge:number;perfect:boolean};
export class Blade {
  private pending?:Swing;
  private queuedUntil=-Infinity;
  private queuedPerfect=false;
  private chargingAt?:number;
  private charged?:{power:number;aim?:number;expires:number};
  // One explicit approach per tap. Do not retarget a withdrawn attack.
  private seeking?:{id:number;until:number};
  private chain=false;
  focus?:Flyer;
  hits=0;
  lastHit=-Infinity;
  counterAt=-Infinity;
  counterUntil=-Infinity;
  reserveAt=-Infinity;
  private lastDash=-Infinity;
  get closing(){return !!this.seeking}
  opportunity(t:number){
    return Math.max(0,(this.counterUntil-t)/1.22,(this.followUntil-t)/drawWindow);
  }
  reserve(t:number){return t>=this.reserveAt}
  canEvade(g:WestGate){return !g.dash||this.reserve(g.time)&&g.time-this.lastDash>=.33}
  action(g:WestGate){
    const near=this.focus;
    if(!near||near.hp<=0)return;
    const r=Math.hypot(g.player.x-near.x,g.player.z-near.z);
    if(this.counterUntil>g.time&&r<=10)return 'counter';
    if(this.followUntil>g.time&&r<=drawReach)return 'follow';
  }
  private lock(g:WestGate){
    const p=g.player;
    let radius=Infinity,nearest:Flyer|undefined;
    for(const d of g.drones){
      if(d.hp<=0)continue;
      const r=Math.hypot(d.x-p.x,d.z-p.z);
      if(r<radius){radius=r;nearest=d}
    }
    const old=this.focus;
    if(old&&old.hp>0&&old!==nearest&&g.drones.includes(old)&&Math.hypot(old.x-p.x,old.z-p.z)<Math.min(range,radius+.56))return;
    this.focus=nearest;
  }
  // Movement, evasion charges and target selection run at simulation rate.
  steer(g:WestGate,dt:number,sword:SwordInput|undefined,edge:boolean,evade:boolean){
    this.lock(g);
    const p=g.player,t=g.time,d=this.focus;
    if(t-this.lastHit>2.15)this.hits=0;
    if(evade){
      if(g.dash)this.reserveAt=t+4.2;
      this.lastDash=t;
    }
    if(!sword||!d||p.moving||evade||g.dash>g.dodgePeriod-.16||sword.charging||sword.release||sword.mode==='manual'||!sword.mode){
      this.seeking=undefined;return;
    }
    const x=d.x-p.x,z=d.z-p.z,r=Math.hypot(x,z);
    if(r<=range+(d.heavy?.66:-.15)){
      if(this.seeking?.id===d.id){this.queuedUntil=t+.22;this.queuedPerfect=false}
      this.seeking=undefined;return;
    }
    const pursue=(edge&&sword.tap||sword.held)&&!this.action(g)&&t>=this.next;
    if(sword.mode==='auto'||pursue)
      this.seeking={id:d.id,until:t+Math.max(1.65,r/7.45+.4)};
    if(!this.seeking||this.seeking.id!==d.id||this.seeking.until<t){this.seeking=undefined;return}
    const step=Math.min(r-1.9,dt*7.45);
    p.x+=x*step/r;p.z+=z*step/r;p.yaw=Math.atan2(x,z);p.moving=true;
  }
  private approach=0;
  private advanced=0;
  rushAt=-Infinity;
  rushRemaining(t:number){return Math.max(0,this.rushAt+rushCooldown-t)}
  intent=0;
  heavyAt=-Infinity;
  contact=-Infinity;
  impact={x:0,z:0,boss:false,heading:0,attack:0,returning:false,damage:0,heavy:false,perfect:false,blocked:false};
  get winding(){return this.chargingAt!==undefined}
  power(t:number){return this.chargingAt===undefined?0:Math.min(1,(t-this.chargingAt)/fullCharge)}
  get queued(){return this.queuedUntil>0}
  connected(t:number){
    if(this.followUntil>t)return 5;
    if(t-this.cut>chainWindow)return 0;
    return Math.max(0,this.combo-Number(this.contact<this.cut));
  }
  timing(t:number){return this.combo>0&&this.combo<5&&this.contact>=this.cut&&t>=this.cut+.55*(this.next-this.cut)&&t<=this.next+.085}
  clearInput(){
    this.seeking=undefined;this.chain=false;
    this.chargingAt=undefined;this.charged=undefined;this.queuedUntil=-Infinity;this.queuedPerfect=false;
  }
  combo=0;
  strokeIndex=0;
  facing=0;
  cut=-Infinity;
  flash=-Infinity;
  storm=-Infinity;
  next=0;
  followUntil=-Infinity;
  crescent=-Infinity;
  spirit=0;
  awakenedAt=-Infinity;
  parry=-Infinity;
  phase=1;
  shield=false;
  private spawned=false;
  private volley=0;
  private flight?:{start:number;x:number;z:number;dx:number;dz:number};
  get airborne(){return !!this.flight}
  // Reposition diagonally after firing. Already marked zones stay in place.
  fly(g:WestGate,d:Flyer){
    const f=this.flight;
    if(!f)return false;
    const t=Math.min(1,(g.time-f.start)/.86),u=t*t*(3-2*t);
    d.x=f.x+f.dx*u;d.z=f.z+f.dz*u;
    if(t>=1)this.flight=undefined;
    return true;
  }
  private relocate(g:WestGate,d:Flyer){
    const side=this.volley%4===0?-1:1;
    const x=g.player.x>0?-7:7,z=g.player.z>0?-5:5;
    const dx=x-d.x,dz=z-d.z;
    // Keep the boss reachable from the opposite edge without crossing the walls.
    const scale=Math.min(1,10/Math.max(.01,Math.hypot(dx,dz)));
    this.flight={start:g.time,x:d.x,z:d.z,dx:dx*scale,dz:(Math.abs(dz)<1?side*5:dz)*scale};
  }
  constructor(readonly level:number,readonly duel=false){}
  get limit(){return this.duel?duelLimit:undefined}
  get form(){return ravenForm(this.level)}
  awake(t:number){return Math.max(0,this.awakenedAt+awakeDuration-t)}
  awaken(g:WestGate){
    if(this.spirit<100||this.awake(g.time)||g.status!=='active')return false;
    this.awakenedAt=g.time;this.spirit=0;g.charge=100;
    g.immune=Math.max(g.immune,.65);g.cue('power',g.player);
    return true;
  }
  private gain(t:number,n:number){
    if(!this.awake(t))this.spirit=Math.min(100,this.spirit+n);
  }
  // Nyx alternates locked cross-cuts, expanding rings and a staggered pincer.
  // A broken seal cannot reform until the next health threshold.
  attack(g:WestGate,d:Flyer){
    const i=this.volley++%3;
    if(this.volley%2===0||this.phase===3)this.relocate(g,d);
    const windup=1.35-.13*this.phase;
    g.attackName=(['cross','ring','pincer'] as const)[i];
    g.alertUntil=g.time+windup;
    d.cooldown=3.9-.4*this.phase;
    const mark=(x:number,z:number,lag=0)=>{
      const duration=windup+lag;
      g.strikes.push({x:g.player.x+x,z:g.player.z+z,radius:1.85,source:'boss',duration,delay:duration});
    };
    g.cue('alarm',g.player);mark(0,0);
    if(i===2){
      for(const s of [-1,1])for(let j=1;j<=3;j++)mark(s*2.5*j,s*1.75*j,.15*(3-j));
    }else{
      const count=i===1?8:4;
      for(let j=0;j<count;j++){
        const a=j*2*Math.PI/count+(this.phase===3?.785:0);
        mark(4*Math.cos(a),4*Math.sin(a),i===1?.38:.14*j);
      }
    }
  }
  getReadiness(g:WestGate){
    let nearest=Infinity;
    for(const d of g.drones)if(d.hp>0)nearest=Math.min(nearest,Math.hypot(d.x-g.player.x,d.z-g.player.z));
    const target=Number.isFinite(nearest);
    return {target,rush:nearest<=rushReach&&!this.rushRemaining(g.time),draw:(g.charge>=100||this.followUntil>g.time)&&nearest<=drawReach,skill:g.skill>=100&&target};
  }
  tick(g:WestGate,dash:boolean,skill:boolean,draw:boolean,sword?:SwordInput,edge=true){
    const t=g.time,p=g.player;
    if(this.duel&&!this.spawned&&g.boss){
      this.spawned=true;
      g.boss.hp=g.trial!.capacity=2360+155*this.level;
      g.boss.cooldown=1.3;
    }
    if(dash&&g.strikes.some(s=>s.delay<=.32&&Math.hypot(s.x-p.x,s.z-p.z)<=s.radius+.4)){
      this.parry=t;this.counterUntil=t+1.22;this.gain(t,26);g.charge=100;
      if(this.shield){this.shield=false;g.weak=2.4;g.cue('break',p)}
    }
    const targets=g.drones.filter(d=>d.hp>0).map(d=>({d,r:Math.hypot(d.x-p.x,d.z-p.z)})).sort((a,b)=>a.r-b.r);
    const closest=targets.find(e=>e.d===this.focus)??targets[0];
    const ultimate=skill&&g.skill>=100&&!!closest;
    const quick=edge&&sword?.tap&&!dash?this.action(g):undefined;
    const counter=!ultimate&&quick==='counter';
    const link=this.followUntil>t&&!counter;
    const lunge=counter||!ultimate&&(draw||quick==='follow')&&(g.charge>=100||link)&&!!closest&&closest.r<=drawReach;
    const follow=lunge&&link,active=this.awake(t)>0;
    const speed=Math.max(.21,.36-this.level*.004);
    const cross=dash&&!!closest&&closest.r<4.6;
    const targetAim=closest?Math.atan2(closest.d.x-p.x,closest.d.z-p.z):p.yaw;
    let swing:Swing|undefined;
    if(edge&&sword?.rush&&!dash&&!ultimate&&!lunge&&closest&&closest.r<=rushReach&&!this.rushRemaining(t)){
      // Two distinct contact windows. Close the distance over the first
      // windup, then allow the player to steer or dodge out of the return cut.
      this.clearInput();
      this.rushAt=this.cut=t;this.next=t+.48;this.facing=targetAim;
      this.advanced=0;this.approach=Math.max(0,closest.r-1.32);this.combo=0;
      this.pending={rush:1,at:t+.1,heavy:false,charge:0,perfect:false};
      this.chain=sword.mode==='semi';
      g.immune=Math.max(.17,g.immune);g.cue('dash',p);
      return;
    }
    if(dash||ultimate||lunge){
      this.clearInput();
      if(this.pending){this.pending=undefined;this.cut=-Infinity;this.next=t;this.combo=0}
      if(!cross&&!ultimate&&!lunge)return;
    }else if(sword||this.pending){
      // One input edge per frame, even when the engine substeps. Hold repeats
      // without a timing bonus. Charge can start during the recovery of a cut.
      if(edge&&sword){
        this.intent=sword.aim??targetAim;
        if(sword.charging&&!this.winding){
          this.chain=false;this.chargingAt=t;this.queuedUntil=-Infinity;
        }
        if(sword.release){
          this.charged={power:this.power(t),aim:sword.aim,expires:Math.max(t,this.next)+.21};
          this.chargingAt=undefined;
        }else if(!sword.charging)this.chargingAt=undefined;
        if(sword.tap&&!this.winding&&!this.seeking){
          this.queuedUntil=t+.2;this.queuedPerfect=this.timing(t);
        }
      }
      if(this.queuedUntil<t)this.queuedUntil=-Infinity;
      if(this.charged&&this.charged.expires<t)this.charged=undefined;
      if(this.pending){
        if(this.pending.rush===1){
          const offset=this.approach*Math.min(1,(t-this.rushAt)*10);
          const step=offset-this.advanced;
          this.advanced=offset;
          p.x=Math.max(-dock.x,Math.min(dock.x,p.x+Math.sin(this.facing)*step));
          p.z=Math.max(-dock.z,Math.min(dock.z,p.z+Math.cos(this.facing)*step));
        }
        if(t<this.pending.at)return;
        swing=this.pending;
        this.pending=swing.rush===1?{...swing,at:this.rushAt+.32,rush:2}:undefined;
      }else{
        if(!sword||t<this.next||this.winding||this.seeking)return;
        const heavy=this.charged;
        const inReach=closest&&closest.r<=range+(closest.d.heavy?1.1:0);
        if(!inReach||sword.mode!=='semi')this.chain=false;
        if(!heavy&&!this.queued&&!sword.held&&!this.chain&&!(inReach&&sword.mode==='auto'))return;
        this.combo=heavy?0:t-this.cut>chainWindow?1:this.combo%5+1;
        this.strokeIndex=this.combo;
        this.facing=heavy?.aim??targetAim;
        this.cut=t;
        if(heavy)this.heavyAt=t;
        const duration=heavy?.54:speed;
        this.next=t+duration;
        this.pending={at:t+duration*(heavy?.45:.36),heavy:!!heavy,charge:heavy?.power??0,perfect:!heavy&&this.queued&&this.queuedPerfect};
        this.clearInput();
        this.chain=!heavy&&sword.mode==='semi'&&this.combo<5;
        return;
      }
    }else if(!closest||t<this.next||closest.r>range+(closest.d.heavy?1.1:0))return;
    if(!closest){if(swing)this.combo=0;this.chain=false;return}
    const aim=swing&&swing.rush!==2?this.facing:targetAim;
    this.facing=aim;
    if(ultimate){
      this.storm=t;g.skill=0;g.strikes=[];g.immune=Math.max(g.immune,1.2);
      g.cue('skill',p);
    }else if(lunge){
      this.flash=t;
      if(counter){
        this.counterAt=t;this.counterUntil=this.followUntil=-Infinity;
        // Stop residual dash travel so the counter lands at the target.
        g.dash=Math.min(g.dash,g.dodgePeriod-.17);
        this.chain=sword?.mode==='semi';
      }else g.charge=0;
      g.immune=Math.max(g.immune,.54);g.cue('dash',p);
      const dist=Math.max(0,closest.r-1.25);
      p.x+=Math.sin(aim)*dist;p.z+=Math.cos(aim)*dist;
    }
    if(!swing)this.combo=counter||follow?0:t-this.cut>chainWindow?1:this.combo%5+1;
    if(follow){this.crescent=t;this.followUntil=-Infinity}
    if(!swing){this.strokeIndex=this.combo;this.cut=t;this.next=t+(ultimate?.85:lunge?.42:speed)}
    const finisher=this.combo===5;
    const power=swing?.charge??0,heavy=!!swing?.heavy,perfect=!!swing?.perfect;
    let landed=false;
    const reach=cross?4.6:range+(heavy?.6+power*.88:0);
    for(const {d,r} of targets){
      const offset=Math.atan2(d.x-p.x,d.z-p.z)-aim;
      if(!ultimate){
        if(lunge){if(d!==closest.d&&Math.hypot(d.x-p.x,d.z-p.z)>(follow?4.8:range))continue}
        else if(r>reach+(d.heavy&&!cross?1.1:0)||(!finisher&&!cross&&Math.cos(offset)<(heavy?-.14:.2)))continue;
      }
      const base=bladePower(this.level);
      const damage=counter?base*6.25:swing?.rush?base*(swing.rush===1?1.7:2.8):ultimate?34+this.level*1.65:follow?base*(4.6+this.form*.4):lunge?base*3.4:heavy?base*(1.55+4.1*power):base*(cross||finisher?2:1)*(perfect?1.55:1);
      if(this.shield&&(counter||follow||active&&ultimate||heavy&&power>=1)){
        this.shield=false;g.weak=2.4;g.cue('break',d);
      }
      if(counter||heavy&&power>=1||sword&&follow){
        d.frozen=Math.max(d.frozen??0,counter?.58:.32);
        if(heavy&&power>=1)this.rushAt=-Infinity;
      }
      const blocked=this.shield,hp=d.hp;
      d.hp-=damage*(g.weak&&d.heavy?1.25:1)*(active?1.65:1)*(this.shield?.12:1);
      if(this.duel&&this.phase<3&&d.hp<=g.bossCapacity*(3-this.phase)/3){
        d.hp=g.bossCapacity*(3-this.phase)/3;
        this.phase++;this.shield=true;g.weak=0;g.cue('guard',d);
      }
      if(!landed){
        this.contact=this.lastHit=t;this.hits++;
        // Snapshot the first point of contact before knockback or retargeting.
        const attack=counter?11:ultimate?8:follow?7:lunge?6:swing?.rush?10:heavy?9:this.strokeIndex;
        this.impact={x:d.x,z:d.z,boss:!!d.heavy,heading:aim+offset,attack,returning:swing?.rush===2,
          damage:Math.max(1,Math.round(hp-Math.max(0,d.hp))),heavy:counter||heavy||finisher||ultimate||follow||swing?.rush===2,perfect:perfect||counter,blocked};
      }
      landed=true;
      if(!d.heavy&&heavy){
        d.x=Math.max(-dock.x,Math.min(dock.x,d.x+Math.sin(aim)*(1+power)));
        d.z=Math.max(-dock.z,Math.min(dock.z,d.z+Math.cos(aim)*(1+power)));
        d.frozen=Math.max(d.frozen??0,.16+power*.27);
      }
      d.hit=.17;
      if(ultimate||finisher||lunge)g.cue('burst',d);
      if(!this.duel&&d.heavy&&!g.broken&&--g.part<=0){g.broken=true;g.weak=2.4;g.cue('break',d)}
    }
    if(!landed){
      this.combo=0;
      // A fleeing target can slip out during the first pass. Let the
      // return cut connect without starting a separate auto attack.
      if(swing?.rush!==1)this.chain=false;
      return;
    }
    if(finisher&&!ultimate)this.followUntil=t+drawWindow;
    this.gain(t,follow?22:finisher?16:ultimate?10:perfect?11:heavy?8+Math.floor(power*7):5);
    if(!ultimate)g.skill=Math.min(100,g.skill+6+(finisher?9:0));
    if(!lunge)g.charge=Math.min(100,g.charge+6);
  }
}

// Each run snapshots its starting level. XP and personal records vest on
// confirmed kills and wave clears, including runs ended from the pause menu.
export class RavenRun {
  readonly game:WestGate;
  readonly blade:Blade;
  private paid=0;
  private completed=0;
  gained=0;
  get progress(){return ravenProgress(this.save.xp)}
  get secondsLeft(){return this.mode!=='survival'?Math.max(0,Math.ceil(this.game.limit-this.game.time)):undefined}
  constructor(readonly mode:RavenMode,site:Mission,seed:number,public save:RavenSave){
    const level=ravenLevel(save.xp);
    this.blade=new Blade(level,mode==='duel');
    this.game=new WestGate(terrain(site),seed,{},undefined,undefined,false,undefined,site,undefined,
      {format:mode==='duel'?'rush':mode,contract:'calm'},this.blade);
  }
  step(dt:number,input:Command&{awaken?:boolean}){
    const g=this.game;
    if(input.awaken&&dt>0)this.blade.awaken(g);
    g.step(dt,input);
    const trial=g.trial!;
    // Supply breaks become automatic recovery for this melee-only range.
    if(g.choices.length){g.choices=[];g.player.hp=Math.min(g.maxHP,g.player.hp+8)}
    const reward=8*g.kills+(this.blade.duel?157:42)*trial.bossWins+15*trial.completed;
    if(reward===this.paid&&trial.completed===this.completed)return false;
    const earned=Math.min(threshold(levelCap)-this.save.xp,reward-this.paid);
    this.save={...this.save,xp:this.save.xp+earned,[this.mode]:this.mode==='duel'?Math.min(99999,(this.save.duel??0)+trial.completed):Math.max(this.save[this.mode],trial.completed)};
    this.paid=reward;this.gained+=earned;this.completed=trial.completed;
    return true;
  }
}

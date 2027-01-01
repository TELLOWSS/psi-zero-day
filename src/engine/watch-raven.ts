import {WestGate,type Command} from './watch-remaster';
import {terrain,type Mission} from './watch-route';

export type RavenMode='rush'|'survival';
export type RavenSave={xp:number;survival:number;rush:number};
export const levelCap=30;
export const threshold=(level:number)=>5*(level-1)*(level+6);
const safe=(v:unknown,max:number)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?Math.min(v,max):0;
export function readRaven(data?:Partial<RavenSave>|null):RavenSave{
  return {xp:safe(data?.xp,threshold(levelCap)),survival:safe(data?.survival,99999),rush:safe(data?.rush,12)};
}
export function ravenLevel(xp:number){
  let level=1;
  while(level<levelCap&&xp>=threshold(level+1))level++;
  return level;
}
export const bladePower=(lv:number)=>5+(lv-1)*.45;
export const range=2.65;
const drawReach=7;
export function ravenProgress(xp:number){
  const level=ravenLevel(xp),max=level===levelCap;
  const goal=threshold(level+1)-threshold(level);
  return {level,max,goal,value:max?goal:xp-threshold(level),remaining:max?0:threshold(level+1)-xp};
}
export class Blade {
  combo=0;
  facing=0;
  cut=-Infinity;
  flash=-Infinity;
  storm=-Infinity;
  next=0;
  constructor(readonly level:number){}
  getReadiness(g:WestGate){
    let nearest=Infinity;
    for(const d of g.drones)if(d.hp>0)nearest=Math.min(nearest,Math.hypot(d.x-g.player.x,d.z-g.player.z));
    const target=Number.isFinite(nearest);
    return {target,draw:g.charge>=100&&nearest<=drawReach,skill:g.skill>=100&&target};
  }
  tick(g:WestGate,dash:boolean,skill:boolean,draw:boolean){
    const t=g.time,p=g.player;
    const targets=g.drones.filter(d=>d.hp>0).map(d=>({d,r:Math.hypot(d.x-p.x,d.z-p.z)})).sort((a,b)=>a.r-b.r);
    const closest=targets[0];
    if(!closest)return;
    const ultimate=skill&&g.skill>=100;
    const lunge=!ultimate&&draw&&g.charge>=100&&closest.r<=drawReach;
    const speed=Math.max(.21,.36-this.level*.004);
    const cross=dash&&closest.r<4.6;
    if(!ultimate&&!lunge&&!cross&&(t<this.next||closest.r>range+(closest.d.heavy?1.1:0)))return;
    const aim=Math.atan2(closest.d.x-p.x,closest.d.z-p.z);
    this.facing=aim;
    if(ultimate){
      this.storm=t;g.skill=0;g.strikes=[];g.immune=Math.max(g.immune,1.2);
      g.cue('skill',p);
    }else if(lunge){
      this.flash=t;g.charge=0;
      g.immune=Math.max(g.immune,.54);g.cue('dash',p);
      const dist=Math.max(0,closest.r-1.25);
      p.x+=Math.sin(aim)*dist;p.z+=Math.cos(aim)*dist;
    }
    this.combo=t-this.cut>.94?1:this.combo%5+1;
    this.cut=t;this.next=t+(ultimate?.85:lunge?.42:speed);
    const finisher=this.combo===5;
    for(const {d,r} of targets){
      const offset=Math.atan2(d.x-p.x,d.z-p.z)-aim;
      if(!ultimate){
        if(lunge){if(d!==closest.d&&Math.hypot(d.x-p.x,d.z-p.z)>range)continue}
        else if(r>(cross?4.6:range+(d.heavy?1.1:0))||(!finisher&&!cross&&Math.cos(offset)<.2))continue;
      }
      const base=bladePower(this.level);
      const damage=ultimate?34+this.level*1.65:lunge?base*3.4:base*(cross||finisher?2:1);
      d.hp-=damage*(g.weak&&d.heavy?1.25:1);d.hit=.17;
      if(ultimate||finisher||lunge)g.cue('burst',d);
      if(d.heavy&&!g.broken&&--g.part<=0){g.broken=true;g.weak=2.4;g.cue('break',d)}
    }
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
  get secondsLeft(){return this.mode==='rush'?Math.max(0,Math.ceil(this.game.limit-this.game.time)):undefined}
  constructor(readonly mode:RavenMode,site:Mission,seed:number,public save:RavenSave){
    const level=ravenLevel(save.xp);
    this.blade=new Blade(level);
    this.game=new WestGate(terrain(site),seed,{},undefined,undefined,false,undefined,site,undefined,
      {format:mode,contract:'calm'},this.blade);
  }
  step(dt:number,input:Command){
    const g=this.game;
    g.step(dt,input);
    const trial=g.trial!;
    // Supply breaks become automatic recovery for this melee-only range.
    if(g.choices.length){g.choices=[];g.player.hp=Math.min(g.maxHP,g.player.hp+8)}
    const reward=8*g.kills+42*trial.bossWins+15*trial.completed;
    if(reward===this.paid&&trial.completed===this.completed)return false;
    const earned=Math.min(threshold(levelCap)-this.save.xp,reward-this.paid);
    this.save={...this.save,xp:this.save.xp+earned,[this.mode]:Math.max(this.save[this.mode],trial.completed)};
    this.paid=reward;this.gained+=earned;this.completed=trial.completed;
    return true;
  }
}

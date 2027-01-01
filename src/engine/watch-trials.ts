import {directives} from './watch-tactics';
import {draft,difficulties,type Difficulty} from './watch-campaign';
import {bossPattern,capacity,maxWarnings,type Pattern,type Role} from './watch-encounters';
import {districts,isOuter,missionNo,missions,terrain,type Mission} from './watch-route';
import type {Point,WestGate} from './watch-remaster';

export const formats=['survival','rush','secret'] as const;
export const contracts=['calm','gale','thunder','whiteout'] as const;
export type Format=typeof formats[number];
export type Contract=typeof contracts[number];
export type Dispatch={format:Format;contract:Contract;week?:number};
export const contractGoal=5;
export const shadowRoutes={
  harbor:['hold','dash','pulse'],tunnel:['pulse','hold','hold'],tower:['dash','dash','hold'],
  plant:['hold','pulse','hold'],demolition:['dash','pulse','dash'],offshore:['pulse','dash','hold'],
  rail:['dash','hold','dash'],solar:['pulse','pulse','hold'],wind:['hold','dash','dash'],
  cryo:['hold','hold','pulse'],forge:['pulse','hold','dash'],dam:['dash','hold','pulse']
} as const;
const roles:Role[]=['scout','lancer','scout','armor','mortar','lancer','armor'];
export const sealRadius=1.85;
export const sealTime=1.1;
export const rushLength=missions.length;
const clamp=(v:number,n:number)=>Math.max(-n,Math.min(n,v));

export class Trial{
  readonly format:Format;
  readonly contract:Contract;
  readonly limit:number;
  round=0;
  completed=0;
  bossWins=0;
  commander:Mission;
  capacity=0;
  private serial=0;
  private fighting=false;
  private remaining=0;
  private spawnAt=0;
  private pending=0;
  private volley=0;
  private strikeAt=5;
  private patrolAt=0;
  private sealIndex=0;
  private readonly route:Point[]=[];
  hold=0;
  gust=0;
  flashAt=-Infinity;
  record=false;
  constructor(readonly config:Dispatch,private home:Mission,private seed:number){
    this.format=config.format;this.contract=config.contract;this.commander=home;
    this.limit=this.format==='survival'?Infinity:this.format==='rush'?540:150;
    const a=(missionNo(home)-1)*Math.PI/6+(seed%2?0:Math.PI);
    for(let i=0;i<3;i++){
      const r=a+i*2*Math.PI/3;
      this.route.push({x:Math.cos(r)*7.5,z:Math.sin(r)*6.4});
    }
  }
  get seal(){
    const point=this.route[this.sealIndex],action=shadowRoutes[this.home][this.sealIndex];
    return this.format==='secret'&&point&&action?{...point,action,index:this.sealIndex}:undefined;
  }
  get until(){return this.pending}
  get multiplier(){return this.contracted?1.3:1}
  get reserves(){return this.remaining}
  get canExtract(){return this.format==='survival'&&this.completed>0}
  get contracted(){return this.contract!=='calm'}
  get fulfilled(){return this.format==='survival'?this.completed>=contractGoal:
    this.format==='rush'?this.bossWins===rushLength:this.bossWins===1}
  get paid(){return this.fulfilled&&this.contracted}
  get progress(){return this.format==='secret'?this.sealIndex+this.bossWins:this.completed}
  extract(g:WestGate){
    if(g.trial!==this||g.status!=='active'||!this.canExtract||g.choices.length)return false;
    g.status='clear';g.cue('clear',g.player);return true;
  }
  score(g:WestGate){
    return Math.round((this.progress*350+this.bossWins*850+g.kills*35+g.counter.points+
      (this.fulfilled&&this.format!=='survival'?Math.max(0,Math.ceil(this.limit-g.time))*5:0))*
      g.rules.reward*this.multiplier);
  }
  attack(g:WestGate):Pattern{
    const id=this.commander,n=this.volley++;
    const base=isOuter(id)?districts[id].moves[n%3]!:bossPattern(terrain(id),g.difficulty,n,this.seed,g.secondPhase);
    if(this.format==='secret'&&n%2===0)return directives[missions[(missionNo(id)+4)%missions.length]!].move;
    return n===0||g.secondPhase&&n%2===1?directives[id].move:base;
  }
  private escort(g:WestGate){
    const i=++this.serial,p=g.player;
    const angle=(this.seed%41)*.37+i*2.4;
    let x=Math.cos(angle)*10.8,z=Math.sin(angle)*9;
    if(Math.hypot(x-p.x,z-p.z)<5){x=-x;z=-z}
    const role=this.round<=1&&i<3?'scout':roles[(i+missionNo(this.home)+this.round)%roles.length]!;
    const hp=(role==='armor'?9:role==='lancer'?4:5)+Math.floor(this.round/3)+(this.contracted?2:0);
    g.drones.push({id:-i,x,z,hit:0,heavy:false,hp,role,cooldown:1.15});
  }
  private commanderIn(g:WestGate){
    const secret=this.format==='secret';
    this.commander=missions[(missionNo(this.home)-1+this.bossWins)%missions.length]!;
    const base=secret?196:this.format==='rush'?74+this.bossWins*11:86+this.round*6;
    this.capacity=Math.round(base*g.rules.boss*(this.contracted?1.17:1));
    this.volley=0;
    const b={id:-(++this.serial),x:g.player.x>0?-4:4,z:g.player.z>0?-4:4,heavy:true,
      hp:this.capacity,cooldown:1.6,hit:0};
    g.broken=false;g.partSide=this.serial%2?1:-1;g.part=4+this.bossWins%6;
    g.strikes=[];g.counter.reset();g.weak=0;g.attackName=undefined;
    g.drones.push(b);g.cue('arrival',b);
  }
  private weather(g:WestGate,dt:number){
    if(!this.contracted)return;
    const p=g.player;
    if(this.contract==='gale'){
      const cycle=g.time%9;
      this.gust=cycle<4?(Math.floor(g.time/9)%2?-1:1):0;
      if(!g.halted&&g.dash<g.dodgePeriod-.16&&!(g.operator==='kang_taesik'&&g.skillTime>0))
        p.x=clamp(p.x+this.gust*dt*1.85,12);
    }
    if(this.contract==='thunder'&&g.time>=this.strikeAt&&!g.halted&&g.strikes.length<maxWarnings){
      const duration=1.65;
      this.strikeAt=g.time+6.5;this.flashAt=g.time+duration;
      g.strikes.push({x:p.x,z:p.z,source:'site',radius:2.25,delay:duration,duration});
      g.cue('alarm',p);
    }
  }
  advance(g:WestGate,dt:number,pulse:boolean){
    this.weather(g,dt);
    if(g.halted){
      if(this.spawnAt>g.time-dt)this.spawnAt+=dt;
      if(this.pending>g.time-dt)this.pending+=dt;
      if(this.patrolAt>g.time-dt)this.patrolAt+=dt;
    }
    const seal=this.seal;
    if(seal){
      if(!g.halted&&g.time>=this.patrolAt&&g.drones.length<5){
        this.escort(g);this.patrolAt=g.time+2.65;
      }
      const inside=Math.hypot(g.player.x-seal.x,g.player.z-seal.z)<=sealRadius;
      this.hold=inside?this.hold+dt:0;
      if(inside&&(seal.action==='dash'?g.dash>g.dodgePeriod-.16:seal.action==='pulse'?pulse:this.hold>=sealTime)){
        g.cue('node',seal);this.sealIndex++;this.hold=0;g.charge=100;g.dash=0;
        g.immune=Math.max(g.immune,1.15);this.supply(g);
        if(!this.seal){g.drones=[];g.strikes=[];this.pending=g.time+1.3}
      }
      return;
    }
    if(g.time<this.pending||g.halted)return;
    if(!this.fighting){
      this.round++;this.fighting=true;
      const heavy=this.format!=='survival'||this.round%5===0;
      if(heavy)this.commanderIn(g);
      this.remaining=!heavy?4+Math.floor(this.round*1.5)+(g.intense?2:0):0;
      this.spawnAt=g.time;
    }
    if(this.remaining&&g.time>=this.spawnAt){
      const count=Math.min(this.remaining,capacity[g.difficulty]-g.drones.length,2+Math.floor(this.round/4));
      for(let i=0;i<count;i++){this.escort(g);this.remaining--}
      this.spawnAt=g.time+Math.max(.48,1.55-this.round*.08);
    }
  }
  private supply(g:WestGate){
    if(g.loot.length>=3||g.choices.length)return;
    g.wave=g.loot.length+1;g.choices=draft(this.seed+g.wave*113,g.loot);
  }
  resolve(g:WestGate){
    if(!this.fighting||this.remaining||g.drones.length||!g.player.hp)return;
    this.fighting=false;this.completed++;
    const heavy=this.format!=='survival'||this.round%5===0;
    if(heavy)this.bossWins++;
    if(this.format!=='survival'&&this.fulfilled){
      g.status='clear';g.cue('clear',g.player);return;
    }
    this.pending=g.time+2.2;
    g.strikes=[];g.tactics.squad=undefined;
    g.player.hp=Math.min(g.maxHP,g.player.hp+(heavy?15:4));
    g.charge=Math.min(100,g.charge+25);
    this.supply(g);
  }
}

export const medals=['first','combo','evade','five','fifteen','rush','shadow','collector','storm','veteran'] as const;
export type Medal=typeof medals[number];
export type RecordLine={progress:number;score:number};
export type Service={earned:Medal[];title?:Medal;secrets:Mission[];records:Record<string,RecordLine>};
export const recordId=(site:Mission,d:Difficulty,run:Dispatch)=>[site,d,run.format,run.contract].join('/');
export function readService(raw?:Partial<Service>):Service{
  const earned=medals.filter(k=>Array.isArray(raw?.earned)&&raw.earned.includes(k));
  const secrets=missions.filter(k=>Array.isArray(raw?.secrets)&&raw.secrets.includes(k));
  const records:Service['records']={};
  for(const [key,r] of Object.entries(raw?.records??{})){
    const [id,d,format,contract]=key.split('/');
    if(key.split('/').length===4&&missions.some(m=>m===id)&&difficulties.some(v=>v===d)&&
      formats.some(f=>f===format)&&contracts.some(k=>k===contract)&&r&&Number.isSafeInteger(r.score)&&r.score>=0&&
      Number.isSafeInteger(r.progress)&&r.progress>=0)records[key]={score:r.score,progress:r.progress};
  }
  return {earned,secrets,title:earned.find(k=>k===raw?.title),records};
}
export function decorate(s:Service,g:WestGate){
  const a=g.trial,clear=g.status==='clear';
  if(a){
    const key=recordId(g.mission,g.difficulty,a.config),old=s.records[key];
    if(a.progress&&(!old||old.progress<a.progress||old.progress===a.progress&&old.score<g.score)){
      s.records[key]={progress:a.progress,score:g.score};a.record=true;
    }
    if(clear&&a.format==='secret'&&!s.secrets.includes(g.mission))s.secrets.push(g.mission);
  }
  const goals:Record<Medal,boolean>={
    first:clear&&!a,combo:g.tactics.peak>=10,evade:g.counter.peak>=3,
    five:a?.format==='survival'&&a.completed>=5,fifteen:a?.format==='survival'&&a.completed>=15,
    rush:a?.format==='rush'&&clear,shadow:!!s.secrets.length,collector:s.secrets.length===missions.length,
    storm:!!a?.paid,veteran:!!a?.paid&&g.intense
  };
  const gained=medals.filter(k=>goals[k]&&!s.earned.includes(k));
  s.earned.push(...gained);
  return gained;
}

/** Black Tide. One simulation clock, including telegraphs, projectiles and rescue runs. */
export type Vec={x:number;z:number};
const at=(x:number,z:number):Vec=>({x,z});
export const distance=(a:Vec,b:Vec)=>Math.hypot(a.x-b.x,a.z-b.z);
export const batteries=['rail','arc','frost','mortar'] as const;
export type Battery=typeof batteries[number];
export const specs={
  rail:{cost:85,reach:5.6,period:.74,attack:26},
  arc:{cost:75,reach:4.45,period:.65,attack:13},
  frost:{cost:60,reach:4.6,period:1.1,attack:8},
  mortar:{cost:100,reach:6.2,period:1.8,attack:38}
};
export type Enemy='scout'|'swarm'|'armor'|'veil'|'carrier'|'titan';
const threats={
  scout:[50,1.86,1],swarm:[28,2.65,1],armor:[148,1.3,3],
  veil:[62,2.22,2],carrier:[115,1.49,2],titan:[1150,.91,12]
} as const;
export const mods=['scope','dynamo','salvage','harden','storm','capacitor','burst','engine','breaker','ice','crew','repair'] as const;
export type Mod=typeof mods[number];
export const sectors=['pier','rig','ice','kiln','eye','abyss'] as const;
export type Sector=typeof sectors[number];
export const levels=['patrol','tactical','siege'] as const;
export type Level=typeof levels[number];
export type Branch='power'|'tempo';
export type Turret={type:Battery;rank:number;branch?:Branch;cool:number;jam:number;yaw:number;spent:number;fire:number;priority:boolean};
export type Pad=Vec&{gun?:Turret};
export type Hostile=Vec&{id:number;kind:Enemy;path:number;d:number;hp:number;max:number;slow:number;stun:number;flash:number;yaw:number;exposed:number;guarded:boolean};
type Arrival={kind:Enemy;time:number;path:number};
export type Event=Vec&{kind:Battery|'stop'|'jam'|'spark'|'lost'|'break'|'wave'|'sail'|'grid'|'arrive'|'alert'|'build'|'win'|'loss'|'blast';t:number;from?:Vec};
export type Phase='plan'|'live'|'pick'|'win'|'loss';
const waveCount=4;
export const home=at(11,0);
const profile:Record<Sector,number[][]>={
  pier:[[4,4,4,3.3],[4,4,4,3.3]],
  rig:[[5.7,3.4,3.4,5.7],[3.4,5.7,3.4,3.4]],
  ice:[[3.5,5.8,5.8,3.3],[5.8,3.4,3.4,5.8]],
  kiln:[[5.7,3.4,5.7,3.4],[3.4,5.7,3.4,5.7]],
  eye:[[3.4,3.4,5.8,5.8],[5.8,5.8,3.4,3.4]],
  abyss:[[5.8,5.8,3.4,5.8],[3.4,3.4,5.8,3.4]]
};
function layout(id:Sector){
  const pads:Pad[]=[];
  const paths=profile[id].map((row,k)=>{
    const s=k?1:-1;
    const nodes=row.map((height,i)=>{
      const x=-8+i*5;
      pads.push(at(x,s*(height>5?3.44:i===1||i===3?1.56:height+2.14)));
      return at(x,s*height);
    });
    return [at(-12.2,nodes[0]!.z),...nodes,home];
  });
  const lengths=paths.map(path=>path.reduce((n,p,i)=>n+(i?distance(p,path[i-1]!):0),0));
  return {paths,pads,lengths};
}
export function along(path:Vec[],d:number){
  for(let i=1;i<path.length;i++){
    const a=path[i-1]!,b=path[i]!,len=distance(a,b);
    if(d<=len)return {x:a.x+(b.x-a.x)*d/len,z:a.z+(b.z-a.z)*d/len,yaw:Math.atan2(b.x-a.x,b.z-a.z)};
    d-=len;
  }
  return {...home,yaw:0};
}
const names:Enemy[][]=[
  ['scout','swarm','armor','scout'],['swarm','swarm','scout','carrier'],
  ['armor','scout','armor','swarm'],['veil','swarm','veil','scout'],
  ['carrier','armor','scout','swarm'],['veil','carrier','armor','swarm']
];
function schedule(stage:number,wave:number,level:Level){
  const queue:Arrival[]=[];
  const n=11+wave*3+stage+(level==='siege'?3:0);
  for(let i=0;i<n;i++){
    const pack=Math.floor(i/4),side=(pack+stage+wave)%2;
    const list=names[stage]!;
    let kind:Enemy=list[(pack+(i%3===2?1:0))%4]!;
    if(stage===0&&wave===0)kind=i<4?'scout':'swarm';
    else if(wave>=1&&i%7===2)kind='armor';
    else if(wave>=2&&i%6===0)kind='veil';
    if(wave===3&&i%9===1)kind='carrier';
    queue.push({kind,path:i%4===3?1-side:side,time:i*(14/n)+pack*.55});
  }
  if(wave===3)queue.push({kind:'titan',time:3.1,path:stage%2});
  return queue.sort((a,b)=>a.time-b.time);
}
export class Breakwater {
  readonly map;
  readonly stage;
  readonly waves=waveCount;
  phase:Phase='plan';
  hull=12;funds=240;charge=70;time=0;elapsed=0;wave=0;kills=0;early=0;rescued=0;
  focus=-1;
  enemies:Hostile[]=[];
  events:Event[]=[];
  modules:Mod[]=[];
  options:Mod[]=[];
  warning?:{pad:number;end:number};
  private jamAt=0;
  private backup=false;
  private serial=0;
  private sailingAt=-1;
  private queue:Arrival[];
  private readonly seed:number;
  constructor(readonly sector:Sector='pier',readonly level:Level='tactical',seed=1){
    this.stage=sectors.indexOf(sector);this.map=layout(sector);this.seed=seed;
    this.funds+=level==='patrol'?75:level==='siege'?40:0;
    this.queue=schedule(this.stage,0,this.level);
  }
  get pads(){return this.map.pads}
  get boat(){return this.sailingAt<0?0:Math.min(1,(this.time-this.sailingAt)/(this.has('engine')?4.5:7))}
  get sailing(){return this.sailingAt>=0&&this.boat<1}
  get canSail(){return this.phase==='live'&&this.sailingAt<0}
  get departureCountdown(){return this.canSail?Math.max(0,(this.elapsed<=7?7:13)-this.elapsed):0}
  get bonus(){return this.elapsed<=7?45:this.elapsed<13?20:0}
  get remaining(){return this.queue.length+this.enemies.length}
  get boss(){return this.enemies.find(d=>d.kind==='titan')}
  get completed(){return this.phase==='win'?this.waves:this.wave}
  get stars(){return this.phase==='win'?1+Number(this.hull>=9)+Number(this.early>=3):0}
  get score(){return Math.round((this.level==='siege'?1.6:this.level==='patrol'?.7:1)*(this.kills*35+this.early*350+this.rescued*500+(this.phase==='win'?this.hull*100:0)))}
  get plan(){return [0,1].map(path=>this.queue.filter(e=>e.path===path).map(e=>e.kind))}
  has(k:Mod){return this.modules.includes(k)}
  get ready(){return this.phase==='plan'&&this.pads.some(p=>p.gun)}
  private emit(kind:Event['kind'],p:Vec,from?:Vec){
    if(this.events.length>=96)this.events.shift();
    this.events.push({kind,x:p.x,z:p.z,t:this.time,from:from&&at(from.x,from.z)});
  }
  private get mutable(){return this.phase==='plan'||this.phase==='live'}
  install(i:number,type:Battery){
    const p=this.pads[i],price=specs[type].cost;
    if(!this.mutable||!p||p.gun||this.funds<price)return false;
    p.gun={type,rank:1,cool:0,jam:0,yaw:-Math.PI/2,spent:price,fire:-1,priority:false};
    this.funds-=price;if(this.focus<0)this.focus=i;
    this.emit('build',p);return true;
  }
  price(g:Turret){return g.rank===1?65:100}
  upgrade(i:number,branch?:Branch){
    const p=this.pads[i],g=p?.gun;
    if(!this.mutable||!p||!g||g.rank>=3||this.funds<this.price(g)||g.rank===2&&!branch)return false;
    const price=this.price(g);this.funds-=price;g.spent+=price;
    if(++g.rank===3)g.branch=branch;
    this.emit('build',p);return true;
  }
  refund(g:Turret){return Math.floor(g.spent*(this.phase==='plan'?1:.65))}
  sell(i:number){
    const p=this.pads[i];
    if(!this.mutable||!p?.gun)return false;
    this.funds+=this.refund(p.gun);p.gun=undefined;
    if(this.focus===i)this.focus=this.pads.findIndex(k=>k.gun);
    if(this.warning?.pad===i)this.warning=undefined;
    return true;
  }
  power(i:number){
    const p=this.pads[i];
    if(!this.mutable||!p?.gun)return false;
    this.focus=i;this.emit('grid',p);return true;
  }
  priority(i:number){
    const g=this.pads[i]?.gun;if(!this.mutable||!g)return false;
    g.priority=!g.priority;return true;
  }
  powered(i:number){return i===this.focus&&!this.sailing}
  radius(g:Turret){return specs[g.type].reach+(g.rank-1)*.44+(this.has('scope')?1:0)}
  start(){
    if(!this.ready)return false;
    this.phase='live';this.elapsed=0;this.sailingAt=-1;
    this.jamAt=this.wave===3?5:8;
    this.emit('wave',home);return true;
  }
  sail(){
    if(!this.canSail)return false;
    this.sailingAt=this.time;
    if(this.bonus===45)this.early++;
    this.funds+=this.bonus;
    this.emit('sail',home);return true;
  }
  stop(){
    if(this.phase!=='live'||this.charge<100)return false;
    this.charge=0;this.warning=undefined;
    for(const d of this.enemies){
      d.stun=d.kind==='titan'?1.2:this.has('capacitor')?3.6:2.4;d.exposed=4;
      this.damage(d,this.has('burst')?48:16);
    }
    this.emit('stop',at(0,0));return true;
  }
  pick(id:Mod){
    if(this.phase!=='pick'||!this.options.includes(id))return false;
    this.modules.push(id);
    if(id==='repair')this.hull=Math.min(12,this.hull+4);
    if(id==='crew')this.funds+=100;
    this.options=[];this.phase='plan';return true;
  }
  private complete(){
    this.rescued++;this.sailingAt=-1;this.warning=undefined;
    for(const p of this.pads)if(p.gun){p.gun.jam=0;p.gun.cool=0}
    if(this.wave===this.waves-1){this.phase='win';this.emit('win',home);return}
    this.wave++;this.funds+=105;this.charge=Math.min(100,this.charge+20);
    this.queue=schedule(this.stage,this.wave,this.level);
    const deck=mods.filter(k=>!this.has(k)&&!(k==='repair'&&this.hull===12));
    let s=(this.seed+this.wave*1543)>>>0;
    while(this.options.length<3){
      s=(Math.imul(1664525,s)+1013904223)>>>0;
      this.options.push(deck.splice(Math.floor(s/4294967296*deck.length),1)[0]!);
    }
    this.phase='pick';this.emit('arrive',home);
  }
  private spawn(e:Arrival){
    const hp=Math.round(threats[e.kind][0]*(1+this.stage*.066+this.wave*.2)*
      (this.level==='patrol'?.76:this.level==='siege'?1.33:1));
    this.enemies.push({...along(this.map.paths[e.path]!,0),id:++this.serial,kind:e.kind,path:e.path,
      d:0,hp,max:hp,slow:0,stun:0,flash:0,exposed:0,guarded:false});
  }
  private damage(d:Hostile,amount:number){
    if(d.hp<=0)return;
    d.hp-=amount;d.flash=.12;
    if(d.hp<=0){
      this.kills++;this.funds+=this.has('salvage')?7:5;
      this.charge=Math.min(100,this.charge+3);
      this.emit(d.kind==='titan'?'break':'blast',d);
    }
  }
  private shoot(p:Pad,g:Turret,i:number,dt:number){
    g.jam=Math.max(0,g.jam-dt);
    if(g.jam)return;
    const boosted=this.powered(i);
    g.cool-=dt*(boosted?(this.has('dynamo')?2.4:1.86):1);
    if(g.cool>0)return;
    const range=this.radius(g),spec=specs[g.type];
    const near=this.enemies.filter(d=>d.hp>0&&distance(p,d)<=range);
    const left=(d:Hostile)=>this.map.lengths[d.path]!-d.d;
    near.sort((a,b)=>g.priority?b.hp-a.hp:left(a)-left(b));
    const target=near[0];if(!target)return;
    g.cool=spec.period*(g.branch==='tempo'?.51:1);
    g.fire=this.time;g.yaw=Math.atan2(target.x-p.x,target.z-p.z);
    const base=spec.attack*(g.rank===1?1:1.58)*(g.branch==='power'?2.04:1);
    let prev:Vec=p;
    const targets=g.type==='arc'?near.slice(0,this.has('storm')?5:3):g.type==='rail'?[target]:
      this.enemies.filter(d=>d.hp>0&&distance(d,target)<(g.type==='frost'?2.35:2));
    if(g.type==='mortar'||g.type==='frost')this.emit(g.type,target,p);
    for(const d of targets){
      if(g.type==='rail'||g.type==='arc')this.emit(g.type,d,prev);
      if(g.type==='arc')prev=d;
      if(g.type==='frost'){d.slow=(this.has('ice')?3.1:1.8)+(this.sector==='ice'?1:0);d.exposed=3}
      const veil=d.kind==='veil'&&!d.exposed&&!boosted;
      const armor=d.kind==='armor'&&g.type!=='rail'&&!this.has('breaker');
      this.damage(d,base*(armor?.48:1)*(veil?.32:1)*(d.guarded?.63:1));
    }
  }
  private sabotage(){
    if(this.wave===0&&this.stage<2||this.level==='patrol'&&this.wave<3)return;
    if(this.warning){
      if(this.warning.end>this.time)return;
      const idx=this.warning.pad,p=this.pads[idx]!;
      if(p.gun){
        if(this.powered(idx)){this.charge=Math.min(100,this.charge+20);this.emit('spark',p)}
        else {p.gun.jam=5;this.emit('jam',p)}
      }
      this.warning=undefined;
    }
    if(this.elapsed<this.jamAt||!this.enemies.length)return;
    const ids=this.pads.map((p,i)=>p.gun&&i!==this.focus?i:-1).filter(i=>i>=0);
    this.jamAt=this.elapsed+(this.wave===3?6.5:10)*(this.sector==='kiln'?.7:1);
    if(!ids.length)return;
    const pad=ids[(this.serial+this.wave)%ids.length]!;
    this.warning={pad,end:this.time+(this.level==='siege'?2.3:3.2)};
    this.emit('alert',this.pads[pad]!);
  }
  step(seconds:number){
    let left=Math.min(seconds,.6);
    while(left>0&&this.phase==='live'){
      const dt=Math.min(1/60,left);this.tick(dt);left-=dt;
    }
  }
  private tick(dt:number){
    this.time+=dt;this.elapsed+=dt;
    this.events=this.events.filter(e=>this.time-e.t<1);
    this.charge=Math.min(100,this.charge+dt*(this.has('capacitor')?4:2.5));
    if(this.canSail&&this.elapsed>=13)this.sail();
    while(this.queue[0]&&this.queue[0].time<=this.elapsed)this.spawn(this.queue.shift()!);
    this.sabotage();
    for(const d of this.enemies){
      d.guarded=d.kind!=='carrier'&&this.enemies.some(b=>b.hp>0&&b.kind==='carrier'&&distance(d,b)<(this.sector==='eye'?4.5:3));
      d.flash=Math.max(0,d.flash-dt);d.stun=Math.max(0,d.stun-dt);d.slow=Math.max(0,d.slow-dt);d.exposed=Math.max(0,d.exposed-dt);
    }
    this.pads.forEach((p,i)=>{if(p.gun)this.shoot(p,p.gun,i,dt)});
    for(const d of this.enemies){
      if(d.hp<=0||d.stun)continue;
      const rush=d.kind==='titan'&&d.hp<d.max*.45;
      if(rush&&this.sector==='abyss'&&!this.backup){
        this.backup=true;
        for(const path of [0,1])this.spawn({kind:'veil',path,time:this.elapsed});
      }
      const fast=this.sector==='rig'&&d.kind==='swarm'&&d.d<6;
      d.d+=dt*threats[d.kind][1]*(fast?1.4:1)*(rush?1.45:1)*(d.slow?d.kind==='titan'?.8:.49:1);
      Object.assign(d,along(this.map.paths[d.path]!,d.d));
      if(d.d>=this.map.lengths[d.path]!){
        const loss=threats[d.kind][2];
        this.hull=Math.max(0,this.hull-(this.has('harden')&&loss<12?Math.max(1,loss-1):loss));
        d.hp=0;this.emit('lost',home);
      }
    }
    this.enemies=this.enemies.filter(d=>d.hp>0);
    if(this.hull<=0){this.phase='loss';this.emit('loss',home)}
    else if(!this.remaining&&this.boat>=1)this.complete();
  }
}
export type Logbook=Record<string,{best:number;stars:number}>;
export function readGuardLog(value:unknown):Logbook{
  const log:Logbook={};
  for(const level of levels)for(const sector of sectors){
    const k=level+'-'+sector,r=(value as Logbook|null)?.[k];
    if(r&&Number.isSafeInteger(r.stars)&&r.stars>=1&&r.stars<=3&&Number.isSafeInteger(r.best)&&r.best>0)log[k]={best:r.best,stars:r.stars};
  }
  return log;
}
export function recordGuard(log:Logbook,g:Breakwater){
  if(g.phase!=='win')return log;
  const k=g.level+'-'+g.sector,old=log[k];
  return {...log,[k]:{stars:Math.max(old?.stars??0,g.stars),best:Math.max(old?.best??0,g.score)}};
}

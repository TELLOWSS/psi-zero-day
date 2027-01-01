import type {Blade,SwordInput} from './watch-raven';
import {Strategy} from './watch-strategy';
import {Trial,type Dispatch} from './watch-trials';
import {awaken,bonuses,technique,type Pilot,type Payout} from './watch-career';
import {Tactics} from './watch-tactics';
import {Counter} from './watch-counter';
import {Machinery,districtRelays,isOuter,type Mission} from './watch-route';
import {ExpeditionRoute,applyExpeditionSupport} from './watch-expedition';
import {FieldAction} from './watch-field';
import type {Special} from './watch-arsenal';
import type {Shift} from './watch-shift';
import {advanceZone,incident,inside,type Zone,readLegacy,rank,finaleOpen,type Legacy} from './watch-legacy';
import {bossPattern,capacity,maxWarnings,sortie,type Pattern,type Role} from './watch-encounters';
import {challenge,defaultLoadout,finalEvolution,type Loadout,draft,evolution,mastery,patterns,sites,type Gear,type Site,type Records} from './watch-campaign';
/** All distances in metres, time in seconds. The original campaign owns no part of this run. */
export interface Point {x:number; z:number}
export interface Command extends Point {sword?:SwordInput;dash:boolean; pulse:boolean;skill?:boolean;repair?:boolean;call?:boolean}
export interface Flyer extends Point {id:number; heavy:boolean; hp:number; cooldown:number; hit:number;
  special?:Special;relayGuard?:boolean; role?:Role; aim?:Point; windup?:number; frozen?:number
}
interface Strike extends Point {delay:number; radius:number; duration:number; source?:'mortar'|'boss'|'site'}
export interface Cue extends Point {
  kind:'reinforce'|'dispatch'|'node'|'secured'|'airstrike'|'wave'|'perfect'|'return'|'rail'|'salvo'|'beam'|'burst'|'hit'|'dash'|'pulse'|'aid'|'power'|'alarm'|'strike'|'clear'|'rescue'|'switch'|'crisis'|'guard'|'link'|'trace'|'support'|'skill'|'incident'|'break'|'arrival'|'finish'|'research';
  time:number; from?:Point;
}
export const gate={x:0,z:-9};
export const stations=[
  [{x:-5,z:1},{x:5,z:1}],
  [{x:7,z:-6},{x:-7,z:-6}],
  [{x:-6,z:6},{x:6,z:6}]
] as const;
export const dock={x:12,z:10};
export const distance=(a:Point,b:Point)=>Math.hypot(b.x-a.x,b.z-a.z);
export const contactRadius=1.65;
export const holdTime=1.2, radius=1.7, dashPeriod=2.6, bossHp=90;
export const totalTime=120;
const bound=(v:number,limit:number)=>Math.max(-limit,Math.min(limit,v));
const position=(p:Point)=>({x:p.x,z:p.z});

export class WestGate {
  readonly site:Site;
  readonly trial?:Trial;
  readonly strategy:Strategy;
  readonly tactics:Tactics;
  payout?:Payout;
  readonly moduleCooldown:number;
  readonly counter:Counter;
  readonly operation:FieldAction;
  readonly machinery?:Machinery;
  readonly expedition?:ExpeditionRoute;
  readonly index:number;
  readonly maxHP:number;
  readonly heavyHP:number;
  readonly route:Point[];
  readonly worker={x:-8,z:0};
  readonly panel={x:8,z:0};
  rescue:'waiting'|'escort'|'safe'='waiting';
  switched=false;
  loot:Gear[]=[];
  choices:Gear[]=[];
  guard=0;
  weak=0;
  hazard=0;
  leak:Point={x:0,z:0};
  private pattern=0;
  private sortieIndex=0;
  private reinforced=false;
  attackName?:Pattern;
  alertUntil=0;
  get intense(){return this.difficulty==='extreme'||this.difficulty==='hard'}
  private eventIn=6;
  private readonly seed:number;
  readonly operator:Loadout['operator'];
  readonly difficulty:Loadout['difficulty'];
  get rules(){return challenge[this.difficulty]}
  get limit(){return this.blade?.limit??this.trial?.limit??this.shift?.limit??totalTime}
  get bossCapacity(){return this.trial?.capacity||this.shift?.bossMax||this.heavyHP}
  get dodgePeriod(){
    if(this.shift)return Math.max(.65,this.shift.dashPeriod*(this.operator==='lim_junho'?2/dashPeriod:1));
    return this.operator==='lim_junho'?2:dashPeriod}
  get relayTime(){return this.operator==='safety_monitor'?.9:holdTime}
  get final(){return finalEvolution(this.loot)}
  readonly book:Legacy;
  readonly finale:boolean;
  readonly beacon:Point;
  found=false;
  skill=25;
  skillTime=0;
  usedSkill=false;
  hits=0;
  assisted=false;
  helpTime=0;
  zone?:Zone;
  crises=0;
  private incidentIndex=0;
  private crisisAt=3;
  private backup=0;
  broken=false;
  part=0;
  partSide=1;
  get partTarget(){
    const d=this.boss;
    return d&&!this.broken?{x:d.x+this.partSide*2.45,z:d.z}:undefined;
  }
  get research(){return this.final?rank(this.book,this.final):0}
  get support(){return this.book.support}
  get trace(){return !this.trial&&!this.machinery&&!this.shift&&!this.found&&this.wave>=1&&!this.book.signals.includes(this.site)&&this.objective!=='exit'}
  get lockdown(){return this.finale&&(this.crises<6||!!this.zone)}
  get scrambled(){return this.zone?.site==='tunnel'&&inside(this.zone,this.player)&&!this.loot.includes('scanner')}
  get halted(){return this.operator==='player'&&this.skillTime>0}
  private useSkill(){
    if(this.skill<100||this.skillTime>0)return;
    this.skill=0;this.counter.fire(this,'skill');this.usedSkill=true;this.skillTime=4;
    this.cue('skill',this.player);
    switch(this.operator){
      case 'player':
        this.skillTime=3;this.strikes=[];
        for(const d of this.drones){d.frozen=3;d.aim=undefined}
        break;
      case 'kang_taesik':this.immune=4;break;
      case 'yoon_sungho':
        this.immune=Math.max(this.immune,1.1);
        for(const d of this.drones)if(distance(this.player,d)<7&&!(d.heavy&&this.shields)){
          d.hp-=d.heavy?24:16;d.hit=.3;this.cue('beam',d,this.player);
        }
        this.skillTime=1.1;break;
      case 'lim_junho':this.dash=0;break;
      case 'safety_monitor':this.skillTime=6;this.weak=6;
        for(const s of this.strikes){s.duration+=1;s.delay+=1}
        break;
      case 'lee_jaehoon':this.shot=0;break;
    }
    technique(this,'drive');awaken(this);this.strategy.joint(this);
  }
  private supportCheck(){
    if(!this.support||this.assisted)return;
    const p=this.player;
    switch(this.support){
      case 'harbor':
        if(!this.strikes.length&&!this.drones.some(d=>d.aim))return;
        for(const s of this.strikes){s.delay+=1.2;s.duration+=1.2}
        for(const d of this.drones)if(d.aim)d.windup=(d.windup??0)+1.2;
        break;
      case 'tunnel':
        if(this.machinery?.front&&!this.switched){this.machinery.front=undefined;this.machinery.next=this.time+12}
        else if(!this.zone||this.zone.age<.5)return;
        this.charge=100;this.hazard=0;this.zone=undefined;break;
      case 'tower':
        if(p.hp>this.maxHP*.65)return;
        this.guard=1;this.immune=Math.max(this.immune,2);break;
      case 'plant':
        if(!this.boss)return;
        this.weak=Math.max(3,this.weak);this.skill=Math.min(100,this.skill+30);break;
      case 'demolition':
        if(this.drones.length<5)return;
        this.strikes=[];this.zone=undefined;
        for(const d of this.drones)if(!d.heavy){d.frozen=2;d.aim=undefined}
        break;
      case 'offshore':
        if(p.hp>this.maxHP*.35||!p.hp)return;
        p.hp=Math.min(this.maxHP,p.hp+25);break;
    }
    this.helpTime=3;this.assisted=true;this.cue('support',p);
  }
  private field(dt:number){
    const p=this.player;
    if(this.trace&&distance(this.beacon,p)<1.45){
      this.found=true;this.skill=Math.min(100,this.skill+25);this.cue('trace',this.beacon);
    }
    if(this.finale&&this.crises<6&&this.time>=this.crisisAt){
      this.zone=incident(sites[this.crises]!,this.seed,this.crises,p);
      this.crises++;this.crisisAt=this.time+5;
      this.cue('incident',p);
      this.deploy();
    }
    this.supportCheck();
    const a=this.zone;
    if(!a)return;
    advanceZone(a,dt);
    if(a.age>=4){this.zone=undefined;return}
    if(!inside(a,p)||this.dash>this.dodgePeriod-.16||this.halted)return;
    const force=this.skillTime&&this.operator==='kang_taesik'?0:dt;
    if(a.site==='harbor')p.x=bound(p.x+force*3.5*a.dir,dock.x);
    if(a.site==='offshore'){p.z=bound(p.z+force*3*a.dir,dock.z);this.charge=Math.max(0,this.charge-dt*5)}
    if(a.site==='tower')p.x=bound(p.x-force*3*a.dir,dock.x);
    if(a.site==='plant')this.harm(7);
    if(a.site==='demolition')p.z=bound(p.z-force*4*a.dir,dock.z);
  }
  constructor(site:Site='harbor',seed=1,records:Records={},loadout:Loadout=defaultLoadout,book:Legacy=readLegacy(),finale=false,readonly shift?:Shift,readonly mission:Mission=site, readonly pilot:Pilot={xp:0,tier:0},dispatch?:Dispatch,readonly blade?:Blade){
    this.book=book;this.finale=finale&&finaleOpen(book,records);
    this.partSide=seed%2?1:-1;
    this.beacon={x:(seed%2?1:-1)*8,z:seed%3?7:-7};
    this.operator=loadout.operator;
    this.strategy=new Strategy(seed,this.operator,pilot.partner,pilot.legend,mission);
    this.difficulty=loadout.difficulty;
    this.site=site;this.index=sites.indexOf(site);
    this.tactics=new Tactics(mission,seed,!!shift);
    if(dispatch&&!shift&&!finale)this.trial=new Trial(dispatch,mission,seed);
    this.seed=seed;this.counter=new Counter(seed);this.operation=new FieldAction(site,seed);
    if(shift&&!isOuter(mission)&&site!=='harbor')this.expedition=new ExpeditionRoute(site);
    const start=mastery(records),boost=bonuses(pilot);
    this.moduleCooldown=boost.cooldown;
    if(pilot.set==='shield')this.guard=1;
    this.skill+=boost.focus;
    this.player.hp=this.maxHP=start.health+boost.hp+(blade?(blade.level-1)*3:0)+(this.operator==='kang_taesik'?30:0);
    this.charge=Math.min(100,start.charge+boost.pulse);
    if(this.trial?.seal||blade)this.charge=100;
    this.heavyHP=Math.round((bossHp+this.index*14)*this.rules.boss);
    this.spawn*=this.rules.interval;
    const mirror=this.index>0&&seed%2?-1:1;
    this.route=(isOuter(mission)?districtRelays[mission]:patterns[this.index]!).map(([x,z])=>({x:x*mirror,z}));
    this.worker.x=seed%2?-9:9;
    this.panel.x=-this.worker.x;
    if(isOuter(mission)&&!this.trial){
      this.machinery=new Machinery(mission,seed);
      this.machinery.setup(this);
    }
  }
  get stars(){return this.status==='clear'?1+Number(this.rescue==='safe')+Number(this.switched):0}
  get combo(){return evolution(this.loot)}
  get secondPhase(){return !!this.boss&&this.boss.hp<=this.bossCapacity/2}
  get showWorker(){return !this.trial&&(this.shift?this.expedition?this.expedition.complete:this.time>=6:this.wave>0)&&this.rescue!=='safe'&&this.objective!=='exit' }
  get showPanel(){return !this.trial&&!this.expedition&&(this.shift?this.time>=78:this.wave>=2)&&!this.switched&&this.objective!=='exit'}
  get hazardActive(){return !this.switched&&this.hazard>0}
  equip(item:Gear){
    if(!this.choices.includes(item)||this.status!=='active')return false;
    const index=this.choices.indexOf(item),chip=this.counter.offers(this)[index];
    if(this.shift&&!this.shift.choose(this,item))return false;
    this.strategy.select(this,index);
    if(chip)this.counter.chips.push(chip);
    if(this.shift)return true;
    this.loot.push(item);this.choices=[];
    if(item==='shield')this.guard=1;
    if(item==='capacitor')this.charge=100;
    return true;
  }
  status:'active'|'clear'|'timeout'|'down'='active';
  player={x:0,z:5,hp:100,yaw:Math.PI,moving:false};
  time=0;
  wave=0;
  channel=-1;
  progress=0;
  links:('aid'|'power')[]=[];
  power=0;
  quickLinks=0;
  quickStreak=0;
  linkBonus=0;
  echoReady=false;
  private clearedWave=-1;
  // One of the two channels is jammed on later elite relays. The other
  // remains live. A nearby charged pulse opens the contested one early.
  get jammedChannel(){
    if(!this.machinery||this.shift||!this.intense||this.wave<1||this.wave>=3||this.clearedWave===this.wave||this.objective!=='relay')return -1;
    const duration=this.difficulty==='extreme'?4.5:3;
    return this.time<this.nextWave+duration?(this.seed+this.index+this.wave)%2:-1;
  }
  get linkWindow(){return this.objective==='relay'?Math.max(0,this.nextWave+6-this.time):0}
  charge=50;
  dash=0;
  immune=0;
  kills=0;
  drones:Flyer[]=[];
  strikes:Strike[]=[];
  effects:Cue[]=[];
  private spawn=2;
  private serial=0;
  private shot=0;
  private direction={x:0,z:-1};
  private nextWave=0;
  private bombard=5;
  get boss(){return this.drones.find(d=>d.heavy)}
  get shields(){return this.drones.reduce((n,d)=>n+Number(!!d.relayGuard&&d.hp>0),0)}
  get objective(){
    if(this.trial)return this.boss?'boss':'sweep';
    if(this.shift)return this.boss?'boss':this.shift.won&&this.switched&&this.rescue==='safe'&&(!this.expedition||this.expedition.complete)?'exit':'sweep';
    if(this.wave<3)return this.time<this.nextWave?'sweep':'relay';
    return this.boss?'boss':this.lockdown?'sweep':'exit';
  }
  get targets():readonly Point[]{
    if(this.objective==='relay')return this.route.slice(this.wave*2,this.wave*2+2);
    return this.boss?[this.boss]:this.objective==='exit'?[gate]:[];
  }
  get score(){
    if(this.trial)return this.trial.score(this);
    if(this.shift)return Math.round(this.rules.reward*(this.counter.points+this.operation.bonus+this.kills*10+this.shift.sorties.points+this.shift.arsenal.recovered*350+this.shift.stops*500+this.shift.peak*5+this.shift.deflected*100+
      (this.status==='clear'?2000+Math.ceil(this.limit-this.time)*15+this.player.hp*4:0)));
    const objectives=this.linkBonus+this.wave*500+(this.rescue==='safe'?600:0)+(this.switched?400:0);
    const bonus=this.status==='clear'?Math.ceil(totalTime-this.time)*10+this.player.hp*5:0;
    return Math.round(this.rules.reward*(this.counter.points+this.operation.bonus+this.kills*100+objectives+bonus));
  }
  cue(kind:Cue['kind'],p:Point,from?:Point){
    this.effects.push({...position(p),kind,time:this.time,from:from&&position(from)});
  }
  private spawnBoss(){
    this.part=4+this.index;
    this.cue('arrival',{x:0,z:-3});
    this.drones.push({id:++this.serial,heavy:true,x:0,z:-3,hp:this.heavyHP,cooldown:1.6,hit:0});
  }
  private deploy(reinforce=false){
    const group=sortie(this.site,this.difficulty,this.wave,this.sortieIndex++,this.seed,reinforce);
    let available=capacity[this.difficulty]-this.drones.filter(d=>!d.heavy&&d.hp>0).length;
    for(const member of group){
      if(available--<=0)break;
      const {angle,role}=member;
      let x=Math.cos(angle)*11,z=Math.sin(angle)*9;
      if(distance(this.player,{x,z})<6){x=-x;z=-z}
      const hp=role==='armor'?10+this.wave:role==='lancer'?4+this.wave:5+this.wave;
      this.drones.push({id:++this.serial,heavy:false,role,x,z,hp,cooldown:1.1+(this.serial%4)*.21,hit:0});
    }
  }
  // Squads approach the live switch, leaving the way back open.
  private ambush(pad:Point){
    if(this.shift||this.difficulty==='story'||this.boss)return;
    const formations:Record<Site,Role[]>={
      harbor:['armor','mortar','lancer'],tunnel:['lancer','armor','lancer'],
      tower:['lancer','armor','lancer'],plant:['armor','scout','mortar'],
      demolition:['armor','armor','lancer'],offshore:['mortar','lancer','mortar']
    };
    const roles=formations[this.site];
    const count=Math.min(capacity[this.difficulty]-this.drones.length,this.intense?4:2);
    const base=Math.atan2(pad.z-this.player.z,pad.x-this.player.x);
    const reach=this.site==='tower'?4.4:this.site==='plant'?4.7:5.8;
    for(let i=0;i<count;i++){
      const angle=base+(i-(count-1)*.5)*.85;
      const x=bound(pad.x+reach*Math.cos(angle),11.5),z=bound(pad.z+reach*Math.sin(angle),9.5);
      if(distance(this.player,{x,z})<4.4)continue;
      const role=roles[i%roles.length]!;
      this.drones.push({x,z,role,heavy:false,hp:role==='armor'?(this.site==='tower'?18:12):8,hit:0,cooldown:1.45,id:++this.serial});
    }
  }
  private intercept(){
    if((this.shift&&!this.shift.final)||!this.intense||this.reinforced||!this.secondPhase)return;
    this.reinforced=true;
    const boss=this.boss!;
    this.deploy(true);
    if(this.difficulty==='extreme'){
      // A burst can reach the phase boundary but cannot skip the escort fight.
      boss.hp=this.bossCapacity/2;
      const outer=this.drones.filter(d=>!d.heavy&&d.hp>0)
        .sort((a,b)=>distance(b,this.player)-distance(a,this.player));
      for(const d of outer.slice(0,2)){
        d.relayGuard=true;d.special=undefined;d.aim=undefined;d.role='armor';d.hp=14;
      }
    }
    this.shift?.arsenal.counter(this);
    this.cue('crisis',this.player);
  }
  private warn(p:Point,radius:number,duration:number,source:Strike['source']='site'){
    if(this.strikes.length>=maxWarnings)return;
    if(this.operator==='safety_monitor'&&this.skillTime>0)duration+=1;
    this.strikes.push({...position(p),radius,duration,delay:duration,source});
    this.cue('alarm',p);
  }
  harm(amount:number){
    if(this.immune>0)return;
    if(this.guard||this.shift?.final&&this.shift.sorties.block()){
      this.guard=0;this.immune=1;this.cue('guard',this.player);return;
    }
    this.tactics.combo=0;
    this.hits++;this.player.hp=Math.max(0,this.player.hp-Math.round(amount*this.rules.damage));
    this.immune=.85;
    this.counter.hit(this);this.cue('hit',this.player);this.strategy.save(this);
  }
  private relay(dt:number){
    const p=this.player;
    const channel=this.targets.findIndex(t=>distance(t,p)<=radius);
    if(channel!==this.channel)this.progress=0;
    this.channel=channel;
    if(channel<0)return;
    if(channel===this.jammedChannel){this.progress=0;return}
    this.progress+=dt;
    if(this.progress+1e-6<this.relayTime)return;
    const reward=channel===0?'aid':'power';
    if(!channel){
      p.hp=Math.min(this.maxHP,p.hp+32);
      if(this.operator==='player')this.charge=Math.min(100,this.charge+20);
    }
    else {this.charge=100;this.power++}
    this.cue(reward,p);
    if(this.linkWindow>0){
      this.quickLinks++;
      this.linkBonus+=100*++this.quickStreak;
      if(this.quickStreak===3){this.echoReady=true;this.charge=100}
    }else this.quickStreak=0;
    this.links.push(reward);
    this.progress=0;this.channel=-1;
    this.wave++;this.skill=Math.min(100,this.skill+24);
    if(this.rescue==='escort'){
      this.rescue='safe';this.cue('rescue',p);
      p.hp=Math.min(this.maxHP,p.hp+20);
    }
    this.choices=draft(this.seed+this.wave*113,this.loot);
    this.immune=Math.max(1.5,this.immune);
    this.nextWave=this.time+9;
    if(this.wave===3){
      this.spawnBoss();
      this.strikes=[];
      this.hazard=0;
      this.eventIn=7;
    }
  }
  /** Substeps keep a slow frame from tunneling through a warning zone. */
  step(seconds:number,input:Command){
    const dt=Math.min(.15,seconds);
    const n=Math.ceil(dt*60);
    for(let i=0;i<n&&this.status==='active'&&!this.choices.length;i++)this.tick(dt/n,input,i===0);
  }
  private siteEvent(dt:number){
    const p=this.player;
    if(this.showWorker&&this.rescue==='waiting'&&distance(this.worker,p)<=contactRadius){
      this.rescue='escort';this.cue('link',p);
    }
    if(this.rescue==='escort'){
      const r=distance(p,this.worker);
      if(r>1){
        const a=Math.min(r-1,dt*7)/r;
        this.worker.x+=(p.x-this.worker.x)*a;this.worker.z+=(p.z-this.worker.z)*a;
      }
    }
    this.machinery?.tick(this);
    if(this.showPanel&&distance(this.panel,p)<=contactRadius){
      if(this.machinery&&!this.machinery.linked){this.machinery.link(this);return}
      if(this.machinery)this.machinery.front=undefined;
      this.switched=true;this.hazard=0;if(!this.finale)this.zone=undefined;this.cue('switch',p);
      this.charge=100;this.strikes=[];this.immune=Math.max(1.2,this.immune);
    }
    if(this.machinery||this.switched||this.objective==='exit'){this.hazard=0;return}
    this.hazard=Math.max(0,this.hazard-dt);
    this.eventIn-=dt;
    if(this.eventIn<=0){
      this.hazard=4;this.eventIn=9.5+(this.seed+this.incidentIndex)%3;
      if(!this.finale){
        this.zone=incident(this.site,this.seed,this.incidentIndex++,p);
        this.cue('incident',p);
      }this.leak=position(p);this.cue('crisis',p);
      if(this.site==='demolition')for(let i=0;i<4;i++)this.warn({x:p.x+(i-1.5)*3,z:p.z},1.95,1.3+i*.32);
      if(this.site==='offshore')for(let i=0;i<4;i++)this.warn({x:p.x,z:p.z+(i-1.5)*3},2.15,1.5+i*.25);
    }
    if(!this.hazardActive)return;
    if(this.site==='plant'&&!this.zone&&this.hazard<3&&distance(p,this.leak)<3.25)this.harm(7);
    if(this.site==='tower'&&!this.halted)p.x=bound(p.x+dt*(this.leak.x<0?1.42:-1.42),dock.x);
  }
  private pursue(d:Flyer,dt:number,r:number){
    if(d.heavy&&this.blade?.duel&&this.blade.fly(this,d))return;
    if(this.tactics.flank(d,dt))return;
    const p=this.player;
    if(d.role==='lancer'){
      if(d.aim){
        const dx=d.aim.x-d.x,dz=d.aim.z-d.z,remaining=Math.hypot(dx,dz);
        if(d.windup&&d.windup>0){d.windup-=dt;return}
        const stride=Math.min(remaining,dt*12);
        if(remaining>0){d.x+=stride*dx/remaining;d.z+=stride*dz/remaining}
        if(distance(d,p)<1.15)this.harm(12);
        if(remaining<=stride){d.aim=undefined;d.cooldown=1.85}
        return;
      }
      if(r<7.5&&d.cooldown<=0){
        d.aim={x:bound(p.x+2*(p.x-d.x)/r,dock.x),z:bound(p.z+2*(p.z-d.z)/r,dock.z)};
        d.windup=.86;this.cue('alarm',d);return;
      }
    }
    if(d.role==='mortar'&&r<=8){
      if(d.cooldown<=0){
        this.warn(p,1.7,1.4,'mortar');d.cooldown=3.8;
      }
      const side=d.id%2?1:-1;
      d.x=bound(d.x+side*(p.z-d.z)*dt/r,dock.x);
      d.z=bound(d.z-side*(p.x-d.x)*dt/r,dock.z);
      return;
    }
    const speed=d.heavy?2.15:d.role==='armor'?1.55:d.role==='lancer'?3.35:1.55+this.wave*.35;
    const step=speed*dt/r;
    if(r>(d.heavy?4:.85)){
      d.x+=(p.x-d.x)*step;d.z+=(p.z-d.z)*step;
    }
    if(d.heavy&&d.cooldown<=0)this.attack(d);
    else if(!d.heavy&&r<1.1&&d.cooldown<=0){
      d.cooldown=1.25;this.harm(d.role==='armor'?14:9);
    }
  }
  private attack(d:Flyer){
    if(this.blade?.duel){this.blade.attack(this,d);return}
    const phase=this.secondPhase,center=this.player;
    const base=this.machinery?.spec.moves[this.pattern%3]??bossPattern(this.site,this.difficulty,this.pattern,this.seed,phase);
    const original=this.shift?.final&&this.difficulty!=='story'&&this.pattern%(this.difficulty==='extreme'?2:this.intense?4:5)===1?
      (center.moving?'trail':'fan'):base;
    const move=this.trial?.attack(this)??this.tactics.pattern(this,original);
    this.attackName=move;
    const angle=this.index*Math.PI/6+this.pattern++*Math.PI/2;
    const duration=phase?1.05:1.29;
    this.alertUntil=this.time+duration;
    d.cooldown=(phase?2.9:3.7)*this.rules.interval+(this.broken?.45:0);
    if(this.finale&&!this.broken)this.deploy();
    const mark=(x:number,z:number,size:number,lag=0)=>
      this.warn({x:center.x+x,z:center.z+z},size,duration+lag,'boss');
    const count=phase?4:2;
    mark(0,0,phase?2.5:2.15);
    switch(move){
      case 'rail':case 'broadside':
        for(let i=1;i<=count;i++){
          const step=(i%2?1:-1)*Math.ceil(i/2)*3.45;
          mark(move==='rail'?0:step,move==='rail'?step:0,1.93,i*.16);
        }
        break;
      case 'cascade':
        for(let i=0;i<count;i++)mark(i%2?2:-2,(center.z<0?1:-1)*(i+1)*2,2.03,.3*i);
        break;
      case 'gas':
        this.leak=position(center);this.hazard=this.switched?0:3.8;
        for(let i=0;i<3;i++)mark(Math.cos(angle+i*2.094)*4.8,Math.sin(angle+i*2.094)*4.8,1.9,.4);
        break;
      case 'spiral':case 'cross':
        for(let i=0;i<count;i++){
          const a=angle+i*Math.PI*2/count+(move==='spiral'?.56*this.pattern:0);
          mark(Math.cos(a)*4,Math.sin(a)*4,1.65,move==='spiral'?i*.33:.25);
        }
        break;
      case 'pincer':
        for(const side of [-1,1])for(let i=0;i<3;i++)mark(side*(6-i*2),0,1.8,.2*i);
        break;
      case 'sweep':
        for(let i=-3;i<=3;i++)if(i)mark(i*2.4,(i%2)*1.2,1.85,(i+3)*.13);
        break;
      case 'ring':
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4+angle;
          mark(Math.cos(a)*5.6,Math.sin(a)*5.6,2,.52);
        }
        break;
      case 'fork':
        for(const side of [-1,1])for(let i=1;i<=3;i++)mark(side*i*2,(center.z<0?1:-1)*i*2,1.9,i*.2);
        break;
      case 'trail':
        for(let i=1;i<=3;i++)mark(this.direction.x*i*2.6,this.direction.z*i*2.6,2,i*.21);
        break;
      case 'fan':
        for(let i=-2;i<=2;i++){
          const a=Math.atan2(center.z-d.z,center.x-d.x)+i*.72;
          mark(Math.cos(a)*4,Math.sin(a)*4,1.85,Math.abs(i)*.18);
        }
        break;
    }
  }
  // The second salvo leads a moving runner. It never tracks after the warning.
  private crossfire(dt:number){
    if(this.halted||this.boss||this.objective==='exit'||this.shift&&this.difficulty==='story')return;
    if(this.shift&&(this.player.moving||this.shift.mark||this.shift.raider||this.expedition?.active||this.shift.callProgress)){
      this.bombard=5;return;
    }
    this.bombard-=dt;
    if(this.bombard>0)return;
    const p=this.player;
    this.bombard=this.shift?(this.intense?8.5:12):5.2-this.wave*.75;
    this.warn(p,2.15,1.35);
    if(this.difficulty==='story'||!this.wave&&!this.shift)return;
    const {x,z}=this.direction;
    const lead=p.moving?4:0;
    const side=p.moving?0:(p.x<0?1:-1)*3;
    this.warn({x:bound(p.x+x*lead+side,dock.x),z:bound(p.z+z*lead,dock.z)},2.05,1.72);
    if(this.intense&&this.wave>=2){
      const flank=(this.serial%2?1:-1)*3.8;
      this.warn({x:p.x+z*flank,z:p.z-x*flank},1.85,1.56);
    }
  }
  private standardCombat(dt:number,p:Point,protectedBoss?:Flyer){
    if(!this.trial){
      if(!this.halted)this.spawn-=dt;
      if(this.spawn<=0&&this.objective!=='exit'){
        this.spawn=(this.boss?4.4:2.6-this.wave*.31)*this.rules.interval;
        this.deploy();
      }
      this.crossfire(dt);
    }
    const rapid=this.skillTime>0&&this.operator==='lee_jaehoon';
    this.shot-=dt*(rapid?2:1)*this.counter.speed(this.time);
    const range=this.scrambled?5:this.loot.includes('scanner')?12:this.site==='tunnel'&&this.hazardActive?5.6:8.8;
    const near=this.drones.filter(d=>d!==protectedBoss&&d.hp>0&&distance(d,p)<range)
      .sort((a,b)=>distance(a,p)-distance(b,p));
    if(this.shot<=0&&near.length){
      this.shot=(.32-this.power*.035-(this.combo==='storm'?.085:0))*(this.operator==='lee_jaehoon'?.85:1);
      for(const d of near.slice(0,rapid?5:this.final==='storm'?3:this.loot.includes('split')?2:1)){
        this.cue('beam',d,p);
        // Reinforced shell opens for the counter after a strike.
        const damage=(this.loot.includes('boost')?3:2)+(this.operator==='yoon_sungho'&&distance(d,p)<=5?1:0);
        const multiplier=d.heavy?(this.weak?1.3:this.counter.armored?.3:this.difficulty==='extreme'?.45:.65):1;
        d.hp-=damage*multiplier;d.hit=.12;
        const target=d.heavy&&this.partTarget;
        if(target&&(p.x-d.x)*this.partSide>1.1&&--this.part<=0){
          this.broken=true;this.weak=Math.max(this.weak,2.4);
          this.skill=Math.min(100,this.skill+20);
          this.cue('break',target);
        }
      }
    }
    const tier=this.research;
    if(tier&&this.backup<=0&&near.length){
      this.backup=tier===2?2.4:3.6;
      for(const d of near.slice(0,tier===2?near.length:1)){
        if(d.hp<=0)continue;
        d.hp-=this.combo==='storm'?3:2;
        if(this.combo==='nova'&&!d.heavy){d.frozen=Math.max(d.frozen??0,.55);d.aim=undefined}
        this.cue('beam',d,p);
      }
      if(this.combo==='aegis')this.charge=Math.min(100,this.charge+7);
      this.cue('research',p);
    }
  }
  private tick(dt:number,input:Command,edges:boolean){
    const p=this.player;
    this.time+=dt;
    this.skillTime=Math.max(0,this.skillTime-dt);
    this.helpTime=Math.max(0,this.helpTime-dt);
    this.backup-=dt;
    this.skill=Math.min(100,this.skill+dt*1.4);
    if(edges&&input.call)this.strategy.call(this);
    if(!this.blade&&edges&&input.skill)this.useSkill();
    if(edges&&input.repair)this.shift?.repair(this);
    this.weak=Math.max(0,this.weak-dt);
    this.effects=this.effects.filter(e=>this.time-e.time<1);
    this.dash=Math.max(0,this.dash-dt*(this.pilot.set==='step'&&this.dash<=this.dodgePeriod-.16?1.2:1));
    if(this.operator==='lim_junho'&&this.skillTime>0&&this.dash<this.dodgePeriod-.55)this.dash=0;
    this.immune=Math.max(0,this.immune-dt);
    const len=Math.hypot(input.x,input.z);
    p.moving=len>.1;
    if(p.moving&&this.dash<=this.dodgePeriod-.16){
      this.direction={x:input.x/len,z:input.z/len};
      p.yaw=Math.atan2(this.direction.x,this.direction.z);
    }
    const protectedBoss=this.shields?this.boss:undefined;
    const evadeStarted=edges&&input.dash&&(this.blade&&input.sword?this.blade.canEvade(this):!this.dash);
    this.blade?.steer(this,dt,input.sword,edges,evadeStarted);
    if(evadeStarted&&input.sword&&!p.moving&&this.blade?.focus){
      const d=this.blade.focus,x=p.x-d.x,z=p.z-d.z,r=Math.hypot(x,z)||1;
      this.direction={x:(.55*x+.835*z)/r,z:(.55*z-.835*x)/r};
    }
    if(evadeStarted){
      this.counter.evade(this);this.strategy.onDash(this);
      this.dash=this.dodgePeriod;this.immune=Math.max(this.combo==='aegis'?.95:.35,this.immune);this.cue('dash',p);
      if(this.combo==='aegis')this.guard=1;
      if(this.operator==='lim_junho'&&this.skillTime>0){
        for(const d of this.drones)if(!d.heavy&&distance(d,p)<5){d.frozen=.8;d.aim=undefined}
      }
      if(this.final==='repulse'){
        for(const d of this.drones)if(d!==protectedBoss&&distance(d,p)<=6){
          d.hp-=9;d.hit=.25;this.cue('beam',d,p);
          if(!d.heavy){d.aim=undefined;d.frozen=.85}
        }
      }
      if(this.final==='aegis')this.charge=Math.min(100,this.charge+25);
    }
    const walk=(this.shift?.speed??(this.loot.includes('boots')?7.1:5.8))*(this.operator==='lim_junho'?1.15:1);
    const speed=this.dash>this.dodgePeriod-.16?19:p.moving&&!this.blade?.closing?walk:0;
    p.x=bound(p.x+this.direction.x*speed*dt,dock.x);
    p.z=bound(p.z+this.direction.z*speed*dt,dock.z);
    if(!this.trial){this.siteEvent(dt);this.field(dt)}
    if(this.objective==='relay')this.relay(dt);
    const cap=this.shift?.ranks.capacitor??0;
    this.charge=Math.min(100,this.charge+dt*(this.trial?.contract==='whiteout'?.6:1)*(this.loot.includes('capacitor')?7:4+cap*2));
    const pulse=!this.blade&&edges&&input.pulse&&this.charge>=100;
    if(pulse){
      this.cue('pulse',p);this.charge=0;
      this.shift?.sorties.fire(this);this.strategy.onPulse(this);
      this.counter.reflect(this);this.counter.fire(this,'pulse');
      this.machinery?.counter(this);
      const blocked=this.targets[this.jammedChannel];
      if(blocked&&distance(p,blocked)<=5){this.clearedWave=this.wave;this.cue('power',blocked)}
      this.immune=Math.max(1,this.immune);
      this.strikes=[];
      const form=this.final;
      if(form==='stasis'){this.guard=1;this.charge=20}
      if(form==='nova'&&this.boss&&!protectedBoss)this.weak=Math.max(this.weak,1.6);
      for(const d of this.drones)if(d!==protectedBoss&&(this.combo==='nova'||distance(p,d)<=8+cap)){
        d.hp-=form==='nova'?50:this.combo==='nova'?36:(d.heavy?22:14)+cap*6;d.hit=.25;
        d.aim=undefined;
        if(form==='stasis')d.frozen=2;
      }
      if(this.echoReady&&this.boss&&!protectedBoss){
        this.echoReady=false;
        this.boss.hp-=18;this.weak=Math.max(2,this.weak);
        this.cue('beam',this.boss,p);this.cue('burst',this.boss);
      }
      if(form==='salvo'){
        const targets=this.drones.filter(d=>d!==protectedBoss&&d.hp>0).sort((a,b)=>distance(a,p)-distance(b,p)).slice(0,4);
        for(const d of targets){d.hp-=10;d.hit=.25;this.cue('beam',d,p)}
      }
    }
    if(this.expedition?.tick({position:p,moving:p.moving,dash:this.dash>this.dodgePeriod-.16,pulse,time:this.time,dt})){
      this.cue('trace',p);
      if(this.expedition.complete){this.switched=true;this.cue('switch',p)}
    }
    this.trial?.advance(this,dt,pulse);
    if(this.shift){
      this.crossfire(dt);
      this.shift.tick(this,dt);
      applyExpeditionSupport(this,evadeStarted);
    }else if(this.blade)this.blade.tick(this,evadeStarted,!!(edges&&input.skill),edges&&input.pulse,input.sword,edges);
    else this.standardCombat(dt,p,protectedBoss);
    if(!this.trial){
      const waiting=!!this.operation.pad;
      this.operation.tick(this,dt);
      if(!waiting&&this.operation.pad)this.ambush(this.operation.pad);
      this.intercept();
    }
    this.strategy.tick(this,dt);
    this.counter.tick(this,dt);
    this.tactics.coordinate(this,dt,point=>this.warn(point,1.42,1.35,'mortar'));
    for(const d of this.drones){
      if(d.hp<=0){
        this.shift?.defeated(this,d);
        this.cue('burst',d);this.kills++;this.strategy.onKill(this);this.tactics.kill(this.time);this.counter.fire(this,'hunt');
        this.skill=Math.min(100,this.skill+(this.shift ? .7 : 1.5));
        this.charge=Math.min(100,this.charge+(this.shift?1.5:this.difficulty==='extreme'?3:this.difficulty==='hard'?5:9));
        if(d.heavy){this.strategy.defeated();this.counter.reset();this.cue('finish',d);this.strikes=[];this.attackName=undefined;this.weak=0}
        continue;
      }
      const r=distance(p,d)||.001;
      d.hit=Math.max(0,d.hit-dt);
      if(d.frozen&&d.frozen>0){d.frozen=Math.max(0,d.frozen-dt);continue}
      if(this.halted)continue;
      d.cooldown-=dt;
      if(this.shift?.raider===d)this.shift.advanceRaider(this,d,dt);
      else if(d.special&&this.shift)this.shift.arsenal.advance(this,d,dt,r);
      else this.pursue(d,dt,r);
    }
    this.drones=this.drones.filter(d=>d.hp>0);
    if(protectedBoss&&!this.shields){this.weak=Math.max(this.weak,1.6);this.charge=Math.min(100,this.charge+20)}
    for(const s of this.strikes){
      s.delay-=dt;
      if(s.delay<=0){
        this.cue('strike',s,s.source==='boss'?this.boss:undefined);
        if(this.boss&&s.source==='boss')this.weak=Math.max(.9,this.weak);
        if(this.strategy.impact(this,s,s.radius))this.harm(s.source==='mortar'?9:18);
      }
    }
    this.strikes=this.strikes.filter(s=>s.delay>0);
    this.tactics.tick(this,dt);
    if(!p.hp)this.status='down';
    else if(this.time>=this.limit)this.status='timeout';
    else if(this.trial){
      this.trial.resolve(this);
      if(this.blade?.duel&&this.trial.completed){
        this.status='clear';this.cue('clear',p);
      }
    }
    else if(this.objective==='exit'&&distance(p,gate)<=radius){
      // Resolve the escort after combat and only on a successful extraction.
      if(this.rescue==='escort')this.rescue='safe';
      this.status='clear';this.cue('clear',p);
    }
  }
}

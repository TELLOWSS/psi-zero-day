import {bossPattern,capacity,maxWarnings,sortie,type Pattern,type Role} from './watch-encounters';
import {challenge,defaultLoadout,finalEvolution,type Loadout,draft,evolution,mastery,patterns,sites,type Gear,type Site,type Records} from './watch-campaign';
/** All distances in metres, time in seconds. The original campaign owns no part of this run. */
export interface Point {x:number; z:number}
export interface Command extends Point {dash:boolean; pulse:boolean}
export interface Flyer extends Point {id:number; heavy:boolean; hp:number; cooldown:number; hit:number;
  relayGuard?:boolean; role?:Role; aim?:Point; windup?:number; frozen?:number
}
interface Strike extends Point {delay:number; radius:number; duration:number; source?:'mortar'|'boss'|'site'}
export interface Cue extends Point {
  kind:'beam'|'burst'|'hit'|'dash'|'pulse'|'aid'|'power'|'alarm'|'strike'|'clear'|'rescue'|'switch'|'crisis'|'guard'|'link';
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
export const holdTime=1.2, radius=1.7, dashPeriod=2.6, bossHp=90;
export const totalTime=120;
const bound=(v:number,limit:number)=>Math.max(-limit,Math.min(limit,v));
const position=(p:Point)=>({x:p.x,z:p.z});

export class WestGate {
  readonly site:Site;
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
  get dodgePeriod(){return this.operator==='lim_junho'?2:dashPeriod}
  get relayTime(){return this.operator==='safety_monitor'?.9:holdTime}
  get final(){return finalEvolution(this.loot)}
  constructor(site:Site='harbor',seed=1,records:Records={},loadout:Loadout=defaultLoadout){
    this.operator=loadout.operator;
    this.difficulty=loadout.difficulty;
    this.site=site;this.index=sites.indexOf(site);
    this.seed=seed;
    const start=mastery(records);
    this.player.hp=this.maxHP=start.health+(this.operator==='kang_taesik'?30:0);
    this.charge=start.charge;
    this.heavyHP=Math.round((bossHp+this.index*14)*this.rules.boss);
    this.spawn*=this.rules.interval;
    const mirror=this.index>0&&seed%2?-1:1;
    this.route=patterns[this.index]!.map(([x,z])=>({x:x*mirror,z}));
    this.worker.x=seed%2?-9:9;
    this.panel.x=-this.worker.x;
  }
  get stars(){return this.status==='clear'?1+Number(this.rescue==='safe')+Number(this.switched):0}
  get combo(){return evolution(this.loot)}
  get secondPhase(){return !!this.boss&&this.boss.hp<=this.heavyHP/2}
  get showWorker(){return this.wave>0&&this.rescue!=='safe'&&this.objective!=='exit' }
  get showPanel(){return this.wave>=2&&!this.switched&&this.objective!=='exit'}
  get hazardActive(){return !this.switched&&this.hazard>0}
  equip(item:Gear){
    if(!this.choices.includes(item)||this.status!=='active')return false;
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
    if(this.wave<3)return this.time<this.nextWave?'sweep':'relay';
    return this.boss?'boss':'exit';
  }
  get targets():readonly Point[]{
    if(this.objective==='relay')return this.route.slice(this.wave*2,this.wave*2+2);
    return this.boss?[this.boss]:this.objective==='exit'?[gate]:[];
  }
  get score(){
    const objectives=this.wave*500+(this.rescue==='safe'?600:0)+(this.switched?400:0);
    const bonus=this.status==='clear'?Math.ceil(totalTime-this.time)*10+this.player.hp*5:0;
    return Math.round(this.rules.reward*(this.kills*100+objectives+bonus));
  }
  private cue(kind:Cue['kind'],p:Point,from?:Point){
    this.effects.push({...position(p),kind,time:this.time,from:from&&position(from)});
  }
  private spawnBoss(){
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
  private intercept(){
    if(!this.intense||this.reinforced||!this.secondPhase)return;
    this.reinforced=true;
    const boss=this.boss!;
    this.deploy(true);
    if(this.difficulty==='extreme'){
      // A burst can reach the phase boundary but cannot skip the escort fight.
      boss.hp=this.heavyHP/2;
      const outer=this.drones.filter(d=>!d.heavy&&d.hp>0)
        .sort((a,b)=>distance(b,this.player)-distance(a,this.player));
      for(const d of outer.slice(0,2)){
        d.relayGuard=true;d.aim=undefined;d.role='armor';d.hp=14;
      }
    }
    this.cue('crisis',this.player);
  }
  private warn(p:Point,radius:number,duration:number,source:Strike['source']='site'){
    if(this.strikes.length>=maxWarnings)return;
    this.strikes.push({...position(p),radius,duration,delay:duration,source});
    this.cue('alarm',p);
  }
  private harm(amount:number){
    if(this.immune>0)return;
    if(this.guard){this.guard=0;this.immune=1;this.cue('guard',this.player);return}
    this.player.hp=Math.max(0,this.player.hp-Math.round(amount*this.rules.damage));
    this.immune=.85;
    this.cue('hit',this.player);
  }
  private relay(dt:number){
    const p=this.player;
    const channel=this.targets.findIndex(t=>distance(t,p)<=radius);
    if(channel!==this.channel)this.progress=0;
    this.channel=channel;
    if(channel<0)return;
    this.progress+=dt;
    if(this.progress+1e-6<this.relayTime)return;
    const reward=channel===0?'aid':'power';
    if(!channel){
      p.hp=Math.min(this.maxHP,p.hp+32);
      if(this.operator==='player')this.charge=Math.min(100,this.charge+20);
    }
    else {this.charge=100;this.power++}
    this.cue(reward,p);
    this.links.push(reward);
    this.progress=0;this.channel=-1;
    this.wave++;
    if(this.rescue==='escort'){
      this.rescue='safe';this.cue('rescue',p);
      p.hp=Math.min(this.maxHP,p.hp+20);
    }
    this.choices=draft(this.seed+this.wave*113,this.loot);
    this.immune=1.5;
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
    if(this.showWorker&&this.rescue==='waiting'&&distance(this.worker,p)<1.65){
      this.rescue='escort';this.cue('link',p);
    }
    if(this.rescue==='escort'){
      const r=distance(p,this.worker);
      if(r>1){
        const a=Math.min(r-1,dt*7)/r;
        this.worker.x+=(p.x-this.worker.x)*a;this.worker.z+=(p.z-this.worker.z)*a;
      }
    }
    if(this.showPanel&&distance(this.panel,p)<1.65){
      this.switched=true;this.hazard=0;this.cue('switch',p);
      this.charge=100;this.strikes=[];this.immune=1.2;
    }
    if(this.switched||this.objective==='exit'){this.hazard=0;return}
    this.hazard=Math.max(0,this.hazard-dt);
    this.eventIn-=dt;
    if(this.eventIn<=0){
      this.hazard=4;this.eventIn=10.5;this.leak=position(p);this.cue('crisis',p);
      if(this.site==='demolition')for(let i=0;i<4;i++)this.warn({x:p.x+(i-1.5)*3,z:p.z},1.95,1.3+i*.32);
      if(this.site==='offshore')for(let i=0;i<4;i++)this.warn({x:p.x,z:p.z+(i-1.5)*3},2.15,1.5+i*.25);
    }
    if(!this.hazardActive)return;
    if(this.site==='plant'&&this.hazard<3&&distance(p,this.leak)<3.25)this.harm(7);
    if(this.site==='tower')p.x=bound(p.x+dt*(this.leak.x<0?1.42:-1.42),dock.x);
  }
  private pursue(d:Flyer,dt:number,r:number){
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
    const phase=this.secondPhase,center=this.player;
    const move=bossPattern(this.site,this.difficulty,this.pattern,this.seed,phase);
    this.attackName=move;
    const angle=this.index*Math.PI/6+this.pattern++*Math.PI/2;
    const duration=phase?1.05:1.29;
    this.alertUntil=this.time+duration;
    d.cooldown=(phase?2.9:3.7)*this.rules.interval;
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
  private tick(dt:number,input:Command,edges:boolean){
    const p=this.player;
    this.time+=dt;
    this.weak=Math.max(0,this.weak-dt);
    this.effects=this.effects.filter(e=>this.time-e.time<1);
    this.dash=Math.max(0,this.dash-dt);
    this.immune=Math.max(0,this.immune-dt);
    const len=Math.hypot(input.x,input.z);
    p.moving=len>.1;
    if(p.moving&&this.dash<=this.dodgePeriod-.16){
      this.direction={x:input.x/len,z:input.z/len};
      p.yaw=Math.atan2(this.direction.x,this.direction.z);
    }
    const protectedBoss=this.shields?this.boss:undefined;
    if(edges&&input.dash&&!this.dash){
      this.dash=this.dodgePeriod;this.immune=Math.max(this.combo==='aegis'?.95:.35,this.immune);this.cue('dash',p);
      if(this.combo==='aegis')this.guard=1;
      if(this.final==='repulse'){
        for(const d of this.drones)if(d!==protectedBoss&&distance(d,p)<=6){
          d.hp-=9;d.hit=.25;this.cue('beam',d,p);
          if(!d.heavy){d.aim=undefined;d.frozen=.85}
        }
      }
      if(this.final==='aegis')this.charge=Math.min(100,this.charge+25);
    }
    const walk=(this.loot.includes('boots')?7.1:5.8)*(this.operator==='lim_junho'?1.15:1);
    const speed=this.dash>this.dodgePeriod-.16?19:p.moving?walk:0;
    p.x=bound(p.x+this.direction.x*speed*dt,dock.x);
    p.z=bound(p.z+this.direction.z*speed*dt,dock.z);
    this.siteEvent(dt);
    if(this.objective==='relay')this.relay(dt);
    this.charge=Math.min(100,this.charge+dt*(this.loot.includes('capacitor')?7:4));
    if(edges&&input.pulse&&this.charge>=100){
      this.cue('pulse',p);this.charge=0;
      this.immune=1;
      this.strikes=[];
      const form=this.final;
      if(form==='stasis'){this.guard=1;this.charge=20}
      if(form==='nova'&&this.boss&&!protectedBoss)this.weak=Math.max(this.weak,1.6);
      for(const d of this.drones)if(d!==protectedBoss&&(this.combo==='nova'||distance(p,d)<=8)){
        d.hp-=form==='nova'?50:this.combo==='nova'?36:d.heavy?22:14;d.hit=.25;
        d.aim=undefined;
        if(form==='stasis')d.frozen=2;
      }
      if(form==='salvo'){
        const targets=this.drones.filter(d=>d!==protectedBoss&&d.hp>0).sort((a,b)=>distance(a,p)-distance(b,p)).slice(0,4);
        for(const d of targets){d.hp-=10;d.hit=.25;this.cue('beam',d,p)}
      }
    }
    this.spawn-=dt;
    if(this.spawn<=0&&this.objective!=='exit'){
      this.spawn=(this.boss?4.4:2.6-this.wave*.31)*this.rules.interval;
      this.deploy();
    }
    this.bombard-=dt;
    if(this.bombard<=0&&this.wave<3){
      this.bombard=5.2-this.wave*.75;
      this.warn(p,2.15,1.35);
    }
    this.shot-=dt;
    const range=this.loot.includes('scanner')?12:this.site==='tunnel'&&this.hazardActive?5.6:8.8;
    const near=this.drones.filter(d=>d!==protectedBoss&&d.hp>0&&distance(d,p)<range)
      .sort((a,b)=>distance(a,p)-distance(b,p));
    if(this.shot<=0&&near.length){
      this.shot=(.32-this.power*.035-(this.combo==='storm'?.085:0))*(this.operator==='lee_jaehoon'?.85:1);
      for(const d of near.slice(0,this.final==='storm'?3:this.loot.includes('split')?2:1)){
        this.cue('beam',d,p);
        // Reinforced shell opens for the counter after a strike.
        const damage=(this.loot.includes('boost')?3:2)+(this.operator==='yoon_sungho'&&distance(d,p)<=5?1:0);
        const multiplier=d.heavy?(this.weak?1.3:this.difficulty==='extreme'?.45:.65):1;
        d.hp-=damage*multiplier;d.hit=.12;
      }
    }
    this.intercept();
    for(const d of this.drones){
      if(d.hp<=0){
        this.cue('burst',d);this.kills++;this.charge=Math.min(100,this.charge+(this.difficulty==='extreme'?3:this.difficulty==='hard'?5:9));
        if(d.heavy){this.strikes=[];this.attackName=undefined;this.weak=0}
        continue;
      }
      const r=distance(p,d)||.001;
      d.hit=Math.max(0,d.hit-dt);
      if(d.frozen&&d.frozen>0){d.frozen=Math.max(0,d.frozen-dt);continue}
      d.cooldown-=dt;
      this.pursue(d,dt,r);
    }
    this.drones=this.drones.filter(d=>d.hp>0);
    if(protectedBoss&&!this.shields){this.weak=1.6;this.charge=Math.min(100,this.charge+20)}
    for(const s of this.strikes){
      s.delay-=dt;
      if(s.delay<=0){
        this.cue('strike',s);
        if(this.boss&&s.source==='boss')this.weak=Math.max(.9,this.weak);
        if(distance(s,p)<s.radius)this.harm(s.source==='mortar'?9:18);
      }
    }
    this.strikes=this.strikes.filter(s=>s.delay>0);
    if(!p.hp)this.status='down';
    else if(this.time>=totalTime)this.status='timeout';
    else if(this.objective==='exit'&&distance(p,gate)<radius){
      // Resolve the escort after combat and only on a successful extraction.
      if(this.rescue==='escort')this.rescue='safe';
      this.status='clear';this.cue('clear',p);
    }
  }
}

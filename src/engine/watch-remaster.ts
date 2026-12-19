/** All distances in metres, time in seconds. The original campaign owns no part of this run. */
export interface Point {x:number; z:number}
export interface Command extends Point {dash:boolean; pulse:boolean}
export interface Flyer extends Point {id:number; heavy:boolean; hp:number; cooldown:number; hit:number}
interface Strike extends Point {delay:number; radius:number; duration:number}
export interface Cue extends Point {
  kind:'beam'|'burst'|'hit'|'dash'|'pulse'|'aid'|'power'|'alarm'|'strike'|'clear';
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
  get objective(){
    if(this.wave<3)return this.time<this.nextWave?'sweep':'relay';
    return this.boss?'boss':'exit';
  }
  get targets():readonly Point[]{
    if(this.objective==='relay')return stations[this.wave]!;
    return this.boss?[this.boss]:this.objective==='exit'?[gate]:[];
  }
  get score(){return this.kills*100+this.wave*500+(this.status==='clear'?Math.ceil(totalTime-this.time)*10+this.player.hp*5:0)}
  private cue(kind:Cue['kind'],p:Point,from?:Point){
    this.effects.push({...position(p),kind,time:this.time,from:from&&position(from)});
  }
  private spawnDrone(heavy=false){
    const id=++this.serial;
    const a=id*2.39996;
    const p=this.player;
    let x=Math.cos(a)*11,z=Math.sin(a)*9;
    if(distance(p,{x,z})<6){x=-x;z=-z}
    this.drones.push({id,heavy,x:heavy?0:x,z:heavy?-3:z,hp:heavy?bossHp:5+this.wave,cooldown:1.6,hit:0});
  }
  private warn(p:Point,radius:number,duration:number){
    this.strikes.push({...position(p),radius,duration,delay:duration});
    this.cue('alarm',p);
  }
  private harm(amount:number){
    if(this.immune>0)return;
    this.player.hp=Math.max(0,this.player.hp-amount);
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
    if(this.progress+1e-6<holdTime)return;
    const reward=channel===0?'aid':'power';
    if(!channel)p.hp=Math.min(100,p.hp+32);
    else {this.charge=100;this.power++}
    this.cue(reward,p);
    this.links.push(reward);
    this.progress=0;this.channel=-1;
    this.wave++;
    this.immune=1.5;
    this.nextWave=this.time+6;
    if(this.wave===3)this.spawnDrone(true);
  }
  /** Substeps keep a slow frame from tunneling through a warning zone. */
  step(seconds:number,input:Command){
    const dt=Math.min(.15,seconds);
    const n=Math.ceil(dt*60);
    for(let i=0;i<n&&this.status==='active';i++)this.tick(dt/n,input,i===0);
  }
  private tick(dt:number,input:Command,edges:boolean){
    const p=this.player;
    this.time+=dt;
    this.effects=this.effects.filter(e=>this.time-e.time<1);
    this.dash=Math.max(0,this.dash-dt);
    this.immune=Math.max(0,this.immune-dt);
    const len=Math.hypot(input.x,input.z);
    p.moving=len>.1;
    if(p.moving&&this.dash<=dashPeriod-.16){
      this.direction={x:input.x/len,z:input.z/len};
      p.yaw=Math.atan2(this.direction.x,this.direction.z);
    }
    if(edges&&input.dash&&!this.dash){
      this.dash=dashPeriod;this.immune=Math.max(.35,this.immune);this.cue('dash',p);
    }
    const speed=this.dash>dashPeriod-.16?19:p.moving?5.8:0;
    p.x=bound(p.x+this.direction.x*speed*dt,dock.x);
    p.z=bound(p.z+this.direction.z*speed*dt,dock.z);
    if(this.objective==='relay')this.relay(dt);
    this.charge=Math.min(100,this.charge+dt*4);
    if(edges&&input.pulse&&this.charge>=100){
      this.cue('pulse',p);this.charge=0;
      this.immune=1;
      this.strikes=[];
      for(const d of this.drones)if(distance(p,d)<=8){d.hp-=d.heavy?22:14;d.hit=.25}
    }
    this.spawn-=dt;
    if(this.spawn<=0&&this.objective!=='exit'){
      // Heavy drone occupies the firing window. Leave time to clear escorts, even on an all-aid route.
      this.spawn=this.boss?3.9:2.6-this.wave*.31;
      if(this.drones.length<10)this.spawnDrone();
    }
    this.bombard-=dt;
    if(this.bombard<=0&&this.wave<3){
      this.bombard=5.2-this.wave*.75;
      this.warn(p,2.15,1.35);
    }
    this.shot-=dt;
    const near=this.drones.filter(d=>d.hp>0&&distance(d,p)<8.8)
      .sort((a,b)=>distance(a,p)-distance(b,p))[0];
    if(this.shot<=0&&near){
      this.cue('beam',near,p);
      this.shot=.32-this.power*.035;
      near.hp-=2;near.hit=.12;
    }
    for(const d of this.drones){
      if(d.hp<=0){
        this.cue('burst',d);this.kills++;this.charge=Math.min(100,this.charge+9);
        if(d.heavy)this.strikes=[];
        continue;
      }
      const r=distance(p,d)||.001;
      d.hit=Math.max(0,d.hit-dt);
      d.cooldown-=dt;
      const step=(d.heavy?2.15:1.55+this.wave*.35)*dt/r;
      if(r>(d.heavy?4:.85)){
        d.x+=(p.x-d.x)*step;d.z+=(p.z-d.z)*step;
      }
      if(d.heavy&&d.cooldown<=0){
        d.cooldown=3.4;
        this.warn(p,2.4,1.1);
        for(const side of [-1,1])this.warn({x:p.x+side*4,z:p.z},1.85,1.1);
      }else if(r<1.1&&!d.heavy&&d.cooldown<=0){
        d.cooldown=1.25;this.harm(9);
      }
    }
    this.drones=this.drones.filter(d=>d.hp>0);
    for(const s of this.strikes){
      s.delay-=dt;
      if(s.delay<=0){
        this.cue('strike',s);
        if(distance(s,p)<s.radius)this.harm(18);
      }
    }
    this.strikes=this.strikes.filter(s=>s.delay>0);
    if(!p.hp)this.status='down';
    else if(this.time>=totalTime)this.status='timeout';
    else if(this.objective==='exit'&&distance(p,gate)<radius){
      this.status='clear';this.cue('clear',p);
    }
  }
}

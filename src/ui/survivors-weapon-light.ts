import type {EvolutionPerkId,Projectile,ProjectileKind,SurvivorsGameState} from '../domain/patrol-survivors';
import type {ProjectileFeedback} from '../domain/survivors-projectile-feedback';
import {equipmentTuning} from '../engine/survivors-equipment-tuning';

type Pen=CanvasRenderingContext2D;
const tau=Math.PI*2;
const evolution={
  satellite_broadcast:'satellite_wave',cryo_blizzard:'cryo_blast',tesla_dome:'tesla_bolt',
  emf_barricade:'emf_beam',hunter_swarm:'hunter_beam',hydraulic_ram:'hydraulic_wave',plasma_grid:'plasma_arc'
} as const satisfies Record<EvolutionPerkId,ProjectileKind>;
const hue={
  radio:'#ffb42e',satellite_wave:'#ffa42b',extinguisher:'#b2c6d2',cryo_blast:'#37ceff',
  drone_laser:'#00d9fc',hunter_beam:'#be65ff',cone_trap:'#ff9426',emf_beam:'#ff59b4',
  tesla_bolt:'#68ffac',grout_slug:'#dfc593',hydraulic_wave:'#00acff',
  emp_pulse:'#309dff',plasma_arc:'#934bff',shout_shockwave:'#ffcd54'
} as const;
const flares=new Map<string,HTMLCanvasElement>();
// Pre-baked elliptical light. Keep canvas work proportional to the footprint.
function flare(c:Pen,color:string,x:number,y:number,w:number,h:number){
  let sprite=flares.get(color);
  if(!sprite){
    sprite=document.createElement('canvas');sprite.height=sprite.width=96;
    const b=sprite.getContext('2d');if(!b)return;
    const grad=b.createRadialGradient(48,48,0,48,48,48);
    grad.addColorStop(0,'#fffbe0');grad.addColorStop(.09,color);grad.addColorStop(.28,color+'74');
    grad.addColorStop(.6,color+'22');grad.addColorStop(1,color+'00');
    b.fillStyle=grad;b.fillRect(0,0,96,96);flares.set(color,sprite);
  }
  c.drawImage(sprite,x-w,y-h,2*w,2*h);
}
function filament(c:Pen,color:string,width:number,weight:number){
  c.strokeStyle=color;c.globalAlpha=weight*.16;c.lineWidth=width*4;c.stroke();
  c.globalAlpha=weight*.76;c.lineWidth=width*1.6;c.stroke();
  c.strokeStyle='#fffce7';c.globalAlpha=weight;c.lineWidth=width*.58;c.stroke();
}
function shard(c:Pen,x:number,y:number,len:number,width:number,cos:number,sin:number){
  c.moveTo(x+cos*len,y+sin*len);c.lineTo(x-width*sin,y+width*cos);
  c.lineTo(x-cos*len*.45,y-sin*len*.45);c.lineTo(x+width*sin,y-width*cos);c.closePath();
}
export function discharge(c:Pen,e:ProjectileFeedback,u:number,power:number){
  if(e.worker||e.blocked||e.phase==='release'||e.kind==='shout_shockwave'||power<=0||u>=1)return;
  const launch=e.phase==='launch',color=hue[e.kind],fade=power*(1-u)**1.6;
  const dust=e.kind==='grout_slug'||e.kind==='extinguisher'||e.kind==='hydraulic_wave';
  const radial=e.kind==='plasma_arc'||e.kind==='emp_pulse'||e.kind==='emf_beam'||e.kind==='cone_trap'||e.kind==='tesla_bolt';
  c.save();c.rotate(e.angle);c.globalCompositeOperation=dust?'source-over':'lighter';
  c.globalAlpha=fade*(dust?.32:.68);
  const size=e.finishing?48:e.critical?39:launch?29:22;
  flare(c,color,launch&&!radial?8:0,0,size*1.38,size*.46);
  c.fillStyle=color;c.beginPath();
  for(let i=0;i<(e.finishing?14:8);i++){
    const a=radial||!launch?i*2.4+.33:(i%2?1:-1)*(.16+i*.085);
    const x=Math.cos(a),y=Math.sin(a),d=(.2+u*(2-u))*(.6+i%3*.28)*size;
    shard(c,d*x,d*y+u*u*9,(1-u)*(4+i%4*2.6),dust?1.9:.96,x,y);
  }
  c.globalAlpha=fade*.92;c.fill();c.restore();
}
// Only enhance real, visible projectiles. Primary flight art remains underneath.
export function weaponFlight(c:Pen,p:Readonly<Projectile>,player:{x:number;y:number},clock:number,power:number){
  const kind=p.kind;if(power<=0||kind==='shout_shockwave'||p.duration<=0)return;
  const col=hue[kind],r=p.radius,k=power*Math.min(1,p.duration/.18),phase=clock*tau;
  c.save();c.translate(p.x,p.y);c.globalCompositeOperation='lighter';c.lineCap='round';
  c.globalAlpha=k*.74;c.rotate(Math.atan2(p.vy,p.vx));
  if(kind==='satellite_wave'||kind==='radio'){
    const high=kind==='satellite_wave';
    flare(c,col,0,0,high?54:26,high?13:8);
    c.beginPath();
    for(let i=0;i<(high?3:1);i++){
      const dx=-i*11;
      c.moveTo(dx-r*.12,-r*.91);c.quadraticCurveTo(dx+r*1.15,0,dx-r*.12,r*.91);
    }
    filament(c,col,high?1.9:1.2,k*.78);
    if(high){c.beginPath();for(const s of [-1,1]){
      c.moveTo(-64,s*3);c.quadraticCurveTo(-35,s*2,-8,s*17);
    }filament(c,col,1.2,k*.7)}
  }else if(kind==='hunter_beam'||kind==='drone_laser'){
    const swarm=kind==='hunter_beam';
    flare(c,col,-13,0,swarm?67:38,9);
    c.beginPath();
    for(let s=swarm?-1:0;s<=Number(swarm);s++){
      c.moveTo(s?-57:-39,s*8);c.quadraticCurveTo(-18,s*(6+Math.sin(phase*2)*3),r*.68,0);
    }
    filament(c,col,swarm?1.85:1.15,k*.87);
  }else if(kind==='cryo_blast'||kind==='extinguisher'||kind==='grout_slug'){
    const cold=kind==='cryo_blast';
    if(!cold)c.globalCompositeOperation='source-over';
    c.fillStyle=col;c.beginPath();
    for(let i=0;i<6;i++){
      const a=i*2.4,u=(clock*2+i/6)%1;
      shard(c,-u*r*2,Math.sin(a)*r*u,cold?5+6*(1-u):3,1.8,Math.cos(a),Math.sin(a));
    }
    c.fill();if(cold)flare(c,col,1,0,27,15);
  }else if(kind==='hydraulic_wave'){
    c.beginPath();
    for(const s of [-1,1]){
      c.moveTo(-56,s*6);c.lineTo(-20,s*12);c.lineTo(-7,s*17);
      c.moveTo(-6,s*21);c.quadraticCurveTo(16,s*14,19,0);
    }
    filament(c,col,2.4,k*.91);c.globalAlpha=k*.55;flare(c,col,16,0,12,27);
  }else if(kind==='tesla_bolt'){
    // Tesla projectiles are stationary at real strike points.
    const dx=player.x-p.x,dy=player.y-p.y,d=Math.hypot(dx,dy);
    c.rotate(Math.atan2(dy,dx));c.beginPath();c.moveTo(0,0);
    for(let i=1;i<=11;i++){
      const u=i/11,x=d*u,y=Math.sin(u*Math.PI)*Math.sin(phase*1.5+17*i)*Math.min(12,d*.14);
      c.lineTo(x,y);
      if(i===4||i===8){c.lineTo(x-6,y+13);c.lineTo(x-15,y+16);c.moveTo(x,y)}
    }
    filament(c,col,2.6,k*.95);c.globalAlpha=k*.88;flare(c,col,0,0,36,27);
  }else if(kind==='emf_beam'||kind==='cone_trap'){
    const gate=kind==='emf_beam';
    c.rotate(gate?0:clock);c.beginPath();
    for(let i=0;i<6;i++){
      const a=i*tau/6,x=r*.88*Math.cos(a),y=r*.88*Math.sin(a);
      c.moveTo(x,y);
      if(gate){c.lineTo(x,y-14);c.lineTo(r*.88*Math.cos(a+tau/6),r*.88*Math.sin(a+tau/6)-14)}
      else c.arc(0,0,r*.88,a,a+.39);
    }
    filament(c,col,1.35,k*.77);
    if(gate){const a=clock*2.4;c.globalAlpha=k*.75;flare(c,col,r*Math.cos(a),r*Math.sin(a)-8,11,24)}
  }else if(kind==='plasma_arc'||kind==='emp_pulse'){
    const plasma=kind==='plasma_arc',n=plasma?72:32;
    c.rotate(clock*.82);c.beginPath();
    for(let i=0;i<=n;i++){
      const a=tau*i/n,dist=r*(plasma?.93+.045*Math.sin(i*2.3+phase):.96);
      if(i% (n/8)===0)c.moveTo(dist*Math.cos(a),dist*Math.sin(a));
      else c.lineTo(dist*Math.cos(a),dist*Math.sin(a));
    }
    filament(c,col,plasma?2.8:1.6,k*.82);
    if(plasma)for(let i=0;i<8;i++){
      const a=i*tau/8;c.globalAlpha=k*.76;flare(c,col,r*.93*Math.cos(a),r*.93*Math.sin(a),22,22);
    }
  }
  c.restore();
}
export function equipmentLight(c:Pen,state:SurvivorsGameState,power:number){
  if(power<=0)return;
  const {player,activePerks:a,evolutionBanner:banner,gameTime:t}=state;
  const dome=a.tesla_dome>0;
  if(dome||a.floodlight){
    const r=equipmentTuning(dome?'tesla_dome':'floodlight',dome?1:a.floodlight)!.radius;
    c.save();c.translate(player.x,player.y);c.scale(1,.58);c.globalCompositeOperation='lighter';
    c.rotate(t*(dome?1.4:.7));c.beginPath();
    for(let i=0;i<(dome?6:3);i++){
      c.rotate(tau/(dome?6:3));c.moveTo(r*.73,0);c.lineTo(r*.94,0);c.arc(0,0,r*.94,0,.3);
      c.globalAlpha=power*.62;flare(c,dome?hue.tesla_bolt:'#ffcf44',r*.94,0,14,26);
    }
    filament(c,dome?hue.tesla_bolt:'#ffcf44',2,power*.56);c.restore();
  }
  if(!banner?.equipmentId)return;
  const kind=evolution[banner.equipmentId as EvolutionPerkId],u=(3.5-banner.timer)/1.1;
  if(!kind||u<0||u>=1)return;
  const color=hue[kind],alpha=Math.sin(u*Math.PI)*power;
  c.save();c.translate(player.x,player.y);c.globalCompositeOperation='lighter';
  // Close a segmented iris, then vent sparks upwards as the equipment unlocks.
  const r=32+58*Math.abs(u-.43)**1.4*2;
  c.rotate(u*2.1);c.beginPath();
  for(let i=0;i<8;i++){
    c.rotate(tau/8);c.moveTo(r*.83,0);c.lineTo(r,0);c.arc(0,0,r,0,.52);c.lineTo(.95*r,.52*r);
  }
  filament(c,color,2.5,alpha*.88);c.rotate(-u*2.1);c.globalAlpha=alpha*.72;
  for(let i=0;i<14;i++){
    const angle=i*2.4+u*2,x=Math.cos(angle)*r,y=Math.sin(angle)*r*.62-u*u*(46+i%4*12);
    flare(c,color,x,y,5,12+8*u);
  }
  c.restore();
}

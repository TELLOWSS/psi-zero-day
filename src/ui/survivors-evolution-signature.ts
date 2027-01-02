import type {ProjectileKind} from '../domain/patrol-survivors';

type Pen=CanvasRenderingContext2D;
const TAU=Math.PI*2;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const glowCache=new Map<string,HTMLCanvasElement>();
function bloom(c:Pen,color:string,x:number,y:number,w:number,h:number,alpha:number){
  if(alpha<=0||typeof document==='undefined')return;
  let stamp=glowCache.get(color);
  if(!stamp){
    stamp=document.createElement('canvas');stamp.width=stamp.height=96;
    const g=stamp.getContext('2d');if(!g)return;
    const radial=g.createRadialGradient(48,48,0,48,48,48);
    radial.addColorStop(0,'#fffbed');radial.addColorStop(.08,'#fff5d8');
    radial.addColorStop(.2,color);radial.addColorStop(.42,color+'7d');radial.addColorStop(.71,color+'21');radial.addColorStop(1,color+'00');
    g.fillStyle=radial;g.fillRect(0,0,96,96);glowCache.set(color,stamp);
  }
  c.globalAlpha=clamp(alpha);c.drawImage(stamp,x-w,y-h,w*2,h*2);
}
export const EVOLUTION_SIGNATURES={
  satellite_wave:'orbital-crescent',
  cryo_blast:'crystal-fan',
  tesla_bolt:'forked-discharge',
  emf_beam:'hexagonal-containment',
  hunter_beam:'triad-lance',
  hydraulic_wave:'material-pressure-crest',
  plasma_arc:'segmented-plasma-lattice',
} as const satisfies Partial<Record<ProjectileKind,string>>;
type Evolved=keyof typeof EVOLUTION_SIGNATURES;
export function isEvolutionSignature(kind:ProjectileKind):kind is Evolved{return kind in EVOLUTION_SIGNATURES;}

// Caller owns the canvas save/restore and the real projectile transform.
// Three thin layers create a luminous edge without a full-screen bloom.
function edge(c:Pen,color:string,width:number,alpha:number){
  c.strokeStyle=color;c.lineWidth=width*4.6;c.globalAlpha=alpha*.13;c.stroke();
  c.lineWidth=width*2.1;c.globalAlpha=alpha*.60;c.stroke();
  c.strokeStyle='#fff9ec';c.lineWidth=Math.max(.65,width*.58);c.globalAlpha=alpha*.84;c.stroke();
}
function crescent(c:Pen,x:number,y:number,r:number,angle:number,arc:number){
  c.moveTo(x+Math.cos(angle-arc)*r,y+Math.sin(angle-arc)*r);
  c.arc(x,y,r,angle-arc,angle+arc);
}
function diamond(c:Pen,x:number,y:number,dx:number,dy:number,length:number,width:number){
  c.moveTo(x+dx*length,y+dy*length);c.lineTo(x-dy*width,y+dx*width);
  c.lineTo(x-dx*length*.65,y-dy*length*.65);c.lineTo(x+dy*width,y-dx*width);
  c.lineTo(x+dx*length,y+dy*length);
}
/** The visible front uses the engine's live radius; the trailing wake stays inside it.
 * No damage, time, projectiles, screen shake or fullscreen flash are derived here. */
export function drawPressureFront(c:Pen,radius:number,opacity:number,reduced:boolean,busy:boolean){
  const r=Math.max(1,radius),a=clamp(opacity);
  if(!Number.isFinite(r)||!Number.isFinite(a)||a<=0)return;
  if(reduced){
    c.strokeStyle='#ffe0a3';c.globalAlpha=a*.56;c.lineWidth=2;
    c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();return;
  }
  const band=Math.min(24,Math.max(6,r*.12));
  c.globalCompositeOperation='screen';
  // Transparent material wake and a narrow white-hot crest. Do not fill the field.
  c.strokeStyle='#cf6d2d';c.globalAlpha=a*.24;c.lineWidth=band*1.8;
  c.beginPath();c.arc(0,0,Math.max(1,r-band*.9),0,TAU);c.stroke();
  c.strokeStyle='#ffae49';c.globalAlpha=a*.58;c.lineWidth=band*.8;
  c.beginPath();c.arc(0,0,Math.max(1,r-band*.35),0,TAU);c.stroke();
  c.strokeStyle='#fff2c7';c.globalAlpha=a*.94;c.lineWidth=Math.min(4.2,band*.40);
  c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
  if(busy)return;
  // Broken compression crests and short amber fragments trail the same expanding front.
  const inner=Math.max(1,r-band*2.4),n=r<60?10:18;
  c.strokeStyle='#ffcb73';c.lineWidth=1.25;c.globalAlpha=a*.35;c.beginPath();
  for(let i=0;i<n;i++){
    const ang=i*TAU/n+radius*.002;
    crescent(c,0,0,inner,ang,.085+(.025*(i%3)));
    const rr=Math.max(1,r-band*(.8+(i%4)*.65));
    c.moveTo(Math.cos(ang)*rr,Math.sin(ang)*rr);
    c.lineTo(Math.cos(ang+.025)*Math.min(r,rr+band),Math.sin(ang+.025)*Math.min(r,rr+band));
  }
  c.stroke();
  c.beginPath();c.strokeStyle='#eaa24d';c.lineWidth=Math.max(1,band*.16);c.globalAlpha=a*.35;
  for(let i=0;i<8;i++){
    const q=i*TAU/8+radius*.004,rr=Math.max(1,r-band*1.2);
    crescent(c,0,0,rr,q,.28);
    bloom(c,'#ff8e32',rr*Math.cos(q),rr*Math.sin(q),Math.max(8,band*1.5),Math.max(8,band*.65),a*.32);
  }
  c.globalAlpha=a*.38;c.stroke();
}
/** Event-bound silhouettes: each evolved weapon has distinct geometry, not just tint.
 * Positions are projectile-local, with the X axis along actual travel. */
export function drawEvolutionSignature(c:Pen,kind:Evolved,radius:number,clock:number,power:number,detail:boolean,toPlayer?:readonly [number,number]){
  const r=Math.max(1,radius),a=clamp(power),t=clock*TAU;
  if(!Number.isFinite(r)||!Number.isFinite(a)||!Number.isFinite(clock)||a<=0)return;
  c.globalCompositeOperation='screen';
  c.lineCap='round';c.lineJoin='round';
  if(kind==='satellite_wave'){
    // Three layered orbital wavefronts with a split-band antiphase wake.
    const s=Math.min(30,r),n=detail?4:2;
    bloom(c,'#45d5ff',s*.85,0,s*1.7,s*.9,a*.66);
    if(detail)bloom(c,'#ff9c3b',-s*.8,0,s*2.3,s*.38,a*.35);
    c.beginPath();
    for(let i=0;i<n;i++)crescent(c,-i*10,0,s*(1.15-i*.13),0,.84+i*.1);
    edge(c,'#60deff',2.8,a*.86);
    c.beginPath();for(const side of [-1,1]){
      c.moveTo(-s*2.3,side*s*.23);c.quadraticCurveTo(-s*.8,side*s*.9,s*.6,side*s*.38);
    }edge(c,'#ffc575',1.3,a*.65);
  }else if(kind==='cryo_blast'){
    // A translucent crystalline spearhead with individually faceted ice fragments.
    const s=Math.min(23,r),n=detail?7:3;
    bloom(c,'#4bbdff',s*.1,0,s*1.5,s*.8,a*.61);
    if(detail)bloom(c,'#2d89dc',-s*1.6,0,s*1.7,s*.52,a*.34);
    c.globalAlpha=a*.45;c.fillStyle='#58b8e8';c.beginPath();diamond(c,-s*.2,0,1,0,s*1.45,s*.76);c.fill();
    c.beginPath();diamond(c,-s*.2,0,1,0,s*1.45,s*.76);
    for(let i=0;i<n;i++){const phase=(clock*3+i/n)%1,x=-s*.75-phase*s*1.8,y=Math.sin(i*2.4)*s*(.35+phase*.45);
      diamond(c,x,y,.94,.34*(i%2?1:-1),s*(.17+.22*(1-phase)),s*.15);}
    edge(c,'#9eeaff',1.7,a*.82);
    c.globalAlpha=a*.65;c.fillStyle='#f0fdff';c.beginPath();diamond(c,s*.45,0,1,0,s*.62,s*.16);c.fill();
  }else if(kind==='tesla_bolt'){
    // A forked discharge connected only to the actual strike and its owner.
    const s=Math.min(55,r);
    bloom(c,'#49ffc2',0,0,Math.max(13,s*1.1),Math.max(13,s*.9),a*.64);
    const dx=toPlayer?.[0]??0,dy=toPlayer?.[1]??0,d=Math.hypot(dx,dy);
    c.beginPath();c.moveTo(0,0);
    if(d>1){const n=detail?11:6;for(let i=1;i<=n;i++){const f=i/n,j=Math.sin(f*Math.PI)*Math.sin(i*19.7+t*1.4)*Math.min(17,d*.12);
      const x=dx*f-dy/d*j,y=dy*f+dx/d*j;c.lineTo(x,y);
      if(detail&&i===4){c.lineTo(x-dy/d*16,y+dx/d*16);c.moveTo(x,y);}
    }}else for(let i=0;i<5;i++){const q=i*TAU/5;c.moveTo(0,0);c.lineTo(Math.cos(q)*s,Math.sin(q)*s);}
    edge(c,'#64ffc3',2.8,a*.93);
    c.beginPath();for(let i=0;i<4;i++)crescent(c,0,0,s*.8,t*.17+i*TAU/4,.43);edge(c,'#a3f7ff',1.5,a*.72);
  }else if(kind==='emf_beam'){
    // Six-sided field panels with raised corners; no generic circular aura.
    const s=r;
    for(let i=0;i<(detail?6:3);i++){const q=i*TAU/(detail?6:3);bloom(c,'#d855f0',s*Math.cos(q),s*Math.sin(q),Math.min(19,s*.7),Math.min(19,s*.7),a*.36);}
    c.fillStyle='#a93cbd';c.globalAlpha=a*.09;c.beginPath();
    for(let i=0;i<=6;i++){const q=i*TAU/6,x=Math.cos(q)*s,y=Math.sin(q)*s;i?c.lineTo(x,y):c.moveTo(x,y);}c.fill();
    c.beginPath();for(let i=0;i<6;i++){const q=i*TAU/6,b=q+TAU/6,x=s*Math.cos(q),y=s*Math.sin(q),X=s*Math.cos(b),Y=s*Math.sin(b);
      c.moveTo(x,y);c.lineTo(X,Y);c.moveTo(x,y);c.lineTo(x,y-s*.38);
      if(detail){c.lineTo(X,Y-s*.38);c.lineTo(X,Y);}}
    edge(c,'#fd83f6',2.3,a*.79);
  }else if(kind==='hunter_beam'){
    // Three independent-looking lance cores converging at the actual projectile.
    const s=Math.min(22,r),l=detail?58:35;
    bloom(c,'#ae58ff',s*.8,0,23,11,a*.85);
    for(const side of [-1,0,1])bloom(c,'#7865ff',-l*.28,side*s*.72,l*.55,4.8,a*.47);
    c.beginPath();for(const side of [-1,0,1]){
      c.moveTo(-l,side*s*1.05);c.quadraticCurveTo(-l*.42,side*s*.92,s*.8,side*s*.18);
    }edge(c,'#bd8bff',2.9,a*.95);
    c.beginPath();for(const side of [-1,1])diamond(c,-l*.36,side*s*.78,1,0,8,2.5);
    edge(c,'#75dfff',1.1,a*.75);
  }else if(kind==='hydraulic_wave'){
    // Dense material crest with gold-brown fragments and an icy-blue pressure lip.
    const s=Math.min(49,r),n=detail?7:3;
    bloom(c,'#529fff',s*.85,0,s*.76,s*.91,a*.53);
    if(detail)bloom(c,'#d7a368',-s*.9,0,s*1.3,s*.36,a*.28);
    c.globalCompositeOperation='source-over';c.fillStyle='#c9c0a6';c.globalAlpha=a*.25;c.beginPath();
    for(let i=0;i<n;i++){const k=i/(n-1),q=(i-3)*.33;diamond(c,-s*(.8+k),Math.sin(i*2.4)*s*.55,Math.cos(q),Math.sin(q),5+(i%3)*2,3.5);}
    c.fill();c.globalCompositeOperation='screen';c.beginPath();
    for(let i=0;i<3;i++)crescent(c,-i*13,0,s*(.95+i*.12),0,.85);
    edge(c,'#58c9ff',3.1,a*.88);
  }else if(kind==='plasma_arc'){
    // Interlocking radial cells and a continuous segmented containment front.
    const s=r,n=detail?12:6,spin=t*.05;
    for(let i=0;i<(detail?6:3);i++){const q=i*TAU/(detail?6:3)+spin;bloom(c,'#9b6bff',s*.94*Math.cos(q),s*.94*Math.sin(q),Math.min(23,s*.25),Math.min(23,s*.25),a*.62);}
    c.beginPath();for(let i=0;i<n;i++){
      const q=i*TAU/n+spin,b=q+TAU/n;
      crescent(c,0,0,s*.96,q,.79*TAU/n/2);
      c.moveTo(s*.97*Math.cos(q),s*.97*Math.sin(q));c.lineTo(s*.73*Math.cos(q+TAU/n/2),s*.73*Math.sin(q+TAU/n/2));
      c.lineTo(s*.97*Math.cos(b),s*.97*Math.sin(b));
    }edge(c,'#a689ff',3,a*.76);
    c.beginPath();for(let i=0;i<(detail?8:4);i++){const q=i*TAU/(detail?8:4)-spin;
      diamond(c,s*.86*Math.cos(q),s*.86*Math.sin(q),Math.cos(q),Math.sin(q),Math.min(8,s*.06),3);}
    edge(c,'#5df4ff',1.6,a*.65);
  }
}


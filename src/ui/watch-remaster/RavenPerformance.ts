export type Reel='sword'|'eclipse';
export type RavenClip={kind:Reel;age:number};
export const duration={sword:4.2,eclipse:3.25};
export const ease=(x:number,a:number,b:number)=>{
  const k=Math.min(1,Math.max(0,(x-a)/(b-a)));
  return k*k*(3-2*k);
};

// Runs only on presentation time. A paused or playing cut never advances a sortie.
export class Film {
  current?:RavenClip;
  private shown=false;
  start(kind:Reel){this.current={kind,age:0}}
  trigger(before:number,after:number,reduced:boolean){
    if(this.shown||before===after||!Number.isFinite(after)||reduced)return false;
    this.shown=true;this.start('eclipse');return true;
  }
  stop(){this.current=undefined}
  advance(dt:number){
    const c=this.current;
    if(!c)return false;
    c.age+=dt;
    if(c.age<duration[c.kind])return false;
    this.stop();return true;
  }
}

export function transformation(t:number){
  const open=ease(t,.49,.75),lift=ease(t,.68,1.38),release=ease(t,1.45,1.99);
  const power=ease(t,1.04,1.86),wings=ease(t,1.53,2.38);
  return {open,lift,release,power,wings,guard:lift-release,flare:ease(t,1.34,1.68)-ease(t,1.68,2.51)};
}

export function expression(t:number,force:number,hurt:number,energy:number,film?:number){
  const phase=t%7.9,blink=(a:number)=>ease(phase,a,a+.069)-ease(phase,a+.082,a+.196);
  const eyes=film===undefined?Math.max(blink(2.2),blink(5.72),blink(6.03),hurt*.81):1-transformation(film).open;
  const focus=Math.min(1,force*.8+energy*.6+hurt+(film===undefined?0:.49));
  const smile=film===undefined?(.5+.5*Math.cos(t*1.66))*(1-focus):ease(film,.61,.95)*(1-ease(film,1.2,1.45));
  return {eyes,focus,smile,jaw:Math.min(1,force*.73+hurt+.09*(1+Math.sin(t*2))),light:energy*(1-eyes)};
}

export function rehearsal(age:number){
  const beat=Math.min(5,Math.floor(age/.69));
  return {move:beat===5?7:beat+1,u:Math.min(1,(age-beat*.69)/.69)};
}

// Yaw, elevation, shoulder extension and trunk twist share the same contact
// instant. 1–5 are the combo, 6 is the draw, 7 the crescent, 8 the ultimate.
export function stroke(move:number,u:number){
  const k=move===9?ease(u,.31,.75):ease(u,.095,.63),s=2*k-1;
  const weight=ease(u,0,.16)*(1-ease(u,.71,1));
  const drive=ease(u,.12,.41)*(1-ease(u,.48,.94));
  let yaw=0,pitch=0,twist=0,raise=0;
  switch(move){
    case 1:yaw=1.37*s;pitch=.24-.71*s;twist=.67*s;raise=.36*(1-k);break;
    case 2:yaw=-1.58*s;pitch=.16+.22*s;twist=-.81*s;break;
    case 3:yaw=.23-.34*drive;pitch=.09+.12*(1-drive);twist=.66*drive-.21;break;
    case 4:yaw=.93*s;pitch=.29+1.01*s;twist=.46*s;raise=.79*k;break;
    case 5:yaw=.43*s;pitch=1.48-2.14*k;twist=.68*s;raise=.92*(1-k);break;
    case 6:yaw=1.87*s;pitch=.12+.31*s;twist=.83*s;break;
    case 7:yaw=-1.84*s;pitch=.21-.36*s;twist=-.75*s;break;
    case 10:{
      const split=ease(u,.04,.36)-ease(u,.49,.84),side=2*split-1;
      yaw=side*1.56;pitch=.18-.61*side;twist=.81*side;raise=.17+.53*split;break;
    }
    case 9:yaw=1.76*s;pitch=.27-.76*s;twist=.98*s;raise=.62*(1-k);break;
    case 8:yaw=1.77*s;pitch=.45*Math.cos(k*6.28)+.32;twist=.77*s;raise=.66*(1-k);break;
  }
  const r=Math.cos(pitch);
  return {x:Math.sin(yaw)*r,y:Math.sin(pitch),z:Math.cos(yaw)*r,weight,drive,
    twist:twist*weight,reach:(move===3?1.47*drive:1.01+.36*drive+raise)*weight,
    bend:(move===3?.83*(1-drive):.38+.22*raise)*weight,spread:weight*(.24-.39*Math.sin(yaw)),
    sink:drive*(move===3||move===5||move===6?.119:.059)};
}

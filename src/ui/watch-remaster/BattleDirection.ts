import type {WestGate} from '../../engine/watch-remaster';
import type {Mission} from '../../engine/watch-route';

export const revealMs=1850;
export class BossReveals{
  private seen=new WeakSet<object>();
  begin(g:WestGate,reduced:boolean){
    const boss=g.boss;
    if(!boss||reduced||g.choices.length||g.status!=='active'||this.seen.has(boss))return false;
    this.seen.add(boss);
    return true;
  }
}

// Simulation time keeps the upgrade visible after a draft, pause or boss cut.
export class EvolutionCue{
  private run?:WestGate;
  private key='';
  private start=-Infinity;
  sample(g:WestGate){
    if(this.run!==g){this.run=g;this.key='';this.start=-Infinity}
    const form=g.shift?.legend??g.final??g.combo;
    const key=form?(g.final?'final/':'')+form:'';
    if(key!==this.key){this.key=key;this.start=g.time}
    const age=g.time-this.start;
    if(form&&age<1.5)return {progress:age/1.5,color:evolutionColors[form]};
  }
}
const evolutionColors={
  split:0x51faff,shield:0xffc051,boots:0xdc9cff,storm:0xbc91ff,
  nova:0xff8cdb,aegis:0xffcf61,salvo:0xff9653,stasis:0x72caff,repulse:0x68ffbd
};

function climate(fog:number,key:number,motes:number,kind:'rain'|'snow'|'ash'|'dust',wind:number,period:number){
  return {fog,key,motes,kind,wind,period};
}
export const climates={
  harbor:climate(0x183d50,0xffb468,0xb3eaff,'rain',.72,26),
  tunnel:climate(0x483b35,0xffc181,0xffcb92,'dust',.17,18),
  tower:climate(0x443666,0xd7cfff,0xe2ceff,'rain',1,20),
  plant:climate(0x174b47,0x93ffce,0x8df9b5,'dust',.24,23),
  demolition:climate(0x72442e,0xffbd77,0xffd094,'dust',.65,17),
  offshore:climate(0x163753,0x8ecfff,0xaadaff,'rain',.94,16),
  rail:climate(0x362e55,0xcbafff,0xf6cbff,'dust',.52,19),
  solar:climate(0x835732,0xffdb86,0xffdc8c,'dust',.87,22),
  wind:climate(0x345361,0xc5faff,0xe0fcff,'rain',1.32,15),
  cryo:climate(0x21545e,0x93fbff,0xd8ffff,'snow',.44,24),
  forge:climate(0x652c21,0xff894c,0xff9a35,'ash',.48,13),
  dam:climate(0x1e395d,0x9dbfff,0x9aceff,'rain',.87,18)
} satisfies Record<Mission,ReturnType<typeof climate>>;

export function forecast(id:Mission,t:number,hazard:boolean,repaired:boolean,reduced:boolean){
  const c=climates[id],cycle=t/c.period,phase=cycle%1;
  const front=Math.sin(Math.PI*phase)**4;
  const strength=reduced?0:repaired?.1:Math.max(hazard?.88:0,front);
  const wind=c.wind*(.15+strength*(.61+.19*Math.sin(t*1.8)));
  // One soft pulse near the peak, never a succession of full-screen flashes.
  const age=(phase-.47)*c.period;
  const bolt=!reduced&&!repaired&&c.kind==='rain'&&age>=0&&age<.66?Math.sin(Math.PI*age/.66)**2:0;
  return {wind,strength,bolt,cycle:Math.floor(cycle)};
}

export const finishMs=1380,reportMs=2900;
export function afterCut(g:WestGate,pause:boolean){
  return g.status!=='active'?'result':g.choices.length?'draft':pause?'paused':'run';
}


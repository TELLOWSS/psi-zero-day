import {sites,type Site} from './watch-campaign';
import type {Pattern,Role} from './watch-encounters';
import type {Point,WestGate} from './watch-remaster';

export const outer=['rail','solar','wind','cryo','forge','dam'] as const;
export const missions=[...sites,...outer] as const;
export type Outer=typeof outer[number];
export type Mission=typeof missions[number];
export const isOuter=(m:Mission):m is Outer=>outer.some(k=>k===m);
export const missionNo=(id:Mission)=>missions.indexOf(id)+1;
export const nextMission=(id:Mission)=>missions[missionNo(id)];
export const missionId=(raw:unknown)=>missions.find(k=>k===raw)??'harbor';

// Terrain determines the support team and field device. Each outer district has
// its own attack deck, approach lane, evacuation route and live machinery.
export const districtRelays={
  rail:[[-6,4],[6,4],[-6,-5],[6,-5],[0,0],[0,8]],
  solar:[[0,3],[6,0],[-7,-6],[8,5],[5,-7],[-6,6]],
  wind:[[-8,-1],[7,5],[8,-4],[-5,5],[-8,-7],[4,0]],
  cryo:[[-4,4],[4,-4],[8,4],[-8,-4],[-1,-7],[1,7]],
  forge:[[7,2],[-7,2],[0,6],[0,-6],[-8,-5],[8,-5]],
  dam:[[-7,6],[5,6],[6,0],[-6,0],[-4,-6],[8,-6]]
} as const satisfies Record<Outer,readonly (readonly [number,number])[]>;
export const districts={
  rail:{terrain:'tunnel',moves:['rail','pincer','trail'],unit:'lancer',worker:[-6,6],panel:[9,-5],color:0xc297ff},
  solar:{terrain:'harbor',moves:['fan','spiral','ring'],unit:'mortar',worker:[8,5],panel:[-7,-5],color:0xffb433},
  wind:{terrain:'tower',moves:['sweep','fork','spiral'],unit:'scout',worker:[-9,-5],panel:[7,6],color:0x86eeff},
  cryo:{terrain:'plant',moves:['ring','trail','cross'],unit:'armor',worker:[7,-6],panel:[-9,5],color:0x47fced},
  forge:{terrain:'demolition',moves:['cascade','pincer','fork'],unit:'armor',worker:[-10,2],panel:[6,-7],color:0xff6031},
  dam:{terrain:'offshore',moves:['broadside','sweep','fan'],unit:'lancer',worker:[9,1],panel:[-6,7],color:0x5ba1ff}
} as const satisfies Record<Outer,{terrain:Site;moves:Pattern[];unit:Role;worker:number[];panel:number[];color:number}>;
export const terrain=(m:Mission):Site=>isOuter(m)?districts[m].terrain:m;
export type DispatchRecord={best:number;stars:number;clears:number};
export type Tour=Partial<Record<Mission,DispatchRecord>>;
export function readTour(raw:unknown){
  const tour:Tour={};
  for(const id of missions){
    const item=(raw as Tour|null)?.[id];
    if(item&&[item.best,item.stars,item.clears].every(n=>Number.isSafeInteger(n)&&n>=0)&&item.stars<=3&&item.clears>0)
      tour[id]={best:item.best,stars:item.stars,clears:item.clears};
  }
  return tour;
}
export function badges(g:WestGate){
  if(g.status!=='clear')return 0;
  return g.shift?1+Number(g.shift.intact)+Number(g.operation.total>0):g.stars;
}
export function recordTour(old:Tour,g:WestGate):Tour{
  if(!badges(g))return old;
  const id=g.mission,r=old[id];
  return {...old,[id]:{best:Math.max(r?.best??0,g.score),stars:Math.max(r?.stars??0,badges(g)),clears:(r?.clears??0)+1}};
}
export type Lane=Point&{halfX:number;halfZ:number;angle:number};
export type Front={lanes:Lane[];until:number;duration:number};
export function within(p:Point,l:Lane){
  const x=p.x-l.x,z=p.z-l.z,c=Math.cos(l.angle),s=Math.sin(l.angle);
  return Math.abs(x*c+z*s)<=l.halfX&&Math.abs(z*c-x*s)<=l.halfZ;
}
const lane=(x:number,z:number,halfX:number,halfZ:number,angle=0)=>({x,z,halfX,halfZ,angle});
const clamp=(n:number,r:number)=>Math.max(-r,Math.min(r,n));
export class Machinery{
  front?:Front;
  next=13;
  turns=0;
  catches=0;
  linked=false;
  constructor(readonly id:Outer,private seed:number){}
  get spec(){return districts[this.id]}
  setup(g:WestGate){
    const {worker,panel}=this.spec;
    g.worker.x=worker[0];g.worker.z=worker[1];g.panel.x=panel[0];g.panel.z=panel[1];
  }
  link(g:WestGate){
    this.linked=true;
    g.panel.x=-g.panel.x;g.panel.z=-g.panel.z;
    g.cue('trace',g.player);g.charge=100;g.immune=Math.max(g.immune,1.2);
  }
  // Restored equipment projects the same pattern in the player's favour.
  counter(g:WestGate){
    if(g.switched&&!this.front&&g.objective!=='exit')this.launch(g);
  }
  private launch(g:WestGate){
    const p=g.player,side=(this.turns+this.seed)%2?1:-1;
    const x=clamp(p.x,8),z=clamp(p.z,6);
    const duration=g.switched?1.1:g.intense?2.45:3.15;
    let lanes:Lane[];
    switch(this.id){
      case 'rail':lanes=[lane(x,0,1.8,11),lane(x+(x>0?-6:6),0,1.65,11)];break;
      case 'solar':lanes=[lane(0,0,17,1.3,0),lane(0,0,17,1.3,Math.PI/2)];break;
      case 'wind':lanes=[lane(0,0,18,1.95,side*.64),lane(0,side*8,18,1.4,side*.64)];break;
      case 'cryo':lanes=[lane(x,z,3.35,3.35),lane(-x,-z,2.5,2.5)];break;
      case 'forge':lanes=[lane(0,0,12,2.1),lane(side*7,0,2.5,10)];break;
      case 'dam':{
        const gap=clamp(x+side*4,8);
        lanes=[lane((gap-14)/2,z,(10+gap)/2,2.65),lane((gap+14)/2,z,(10-gap)/2,2.65)];break;
      }
    }
    this.front={lanes,until:g.time+duration,duration};
    this.turns++;if(!g.switched)g.cue('alarm',p);
  }
  tick(g:WestGate){
    if(g.objective==='exit'){this.front=undefined;return}
    if(!g.switched&&!this.front&&g.time>=this.next&&!g.shift?.mark&&!g.shift?.raider)this.launch(g);
    const f=this.front;if(!f)return;
    const left=f.until-g.time,progress=1-Math.max(0,left)/f.duration;
    if(this.id==='solar'){
      const angle=(this.turns%2?1:-1)*Math.min(1,progress*1.45)*1.11;
      f.lanes[0]!.angle=angle;f.lanes[1]!.angle=angle+Math.PI/2;
    }
    if(this.id==='cryo'&&left>.94){
      const target=f.lanes[0]!;
      target.x=g.player.x;target.z=g.player.z;
    }
    if(left>0)return;
    this.front=undefined;this.next=g.time+(g.intense?8:11);
    const exposed=(p:Point)=>f.lanes.some(l=>within(p,l));
    if(!g.switched&&exposed(g.player)&&!g.halted&&g.dash<=g.dodgePeriod-.16)g.harm(12);
    for(const l of f.lanes)g.cue('strike',l);
    for(const d of g.drones){
      if(!exposed(d)||d.hp<=0||d.heavy&&g.shields)continue;
      d.hp-=g.switched?(d.heavy?12:7):d.heavy?36:18;d.hit=.3;
      if(d.heavy)g.weak=Math.max(g.weak,g.switched?1:2);
      else{d.aim=undefined;d.frozen=this.id==='cryo'?2.4:1.1}
      this.catches++;g.cue('burst',d);
    }
  }
}

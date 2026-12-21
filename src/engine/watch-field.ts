import type {Point,WestGate} from './watch-remaster';
import type {Site} from './watch-campaign';

type Pad=Point&{until:number;step:number;hold:number};
type Action=Point&{start:number;side:number;next:number};
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
export const padRadius=1.85;
export const fieldRules={
  harbor:{trigger:'dash',seconds:3.6},tunnel:{trigger:'pair',seconds:4},
  tower:{trigger:'hold',seconds:4},plant:{trigger:'hold',seconds:5},
  demolition:{trigger:'dash',seconds:3},offshore:{trigger:'pair',seconds:4}
} as const;
export class FieldAction{
  pad?:Pad;
  action?:Action;
  total=0;
  hits=0;
  private next=12;
  private healAt=0;
  private turn=0;
  private struck=new Set<number>();
  constructor(readonly site:Site,private seed:number){}
  get nextAt(){return this.next}
  get rule(){return fieldRules[this.site]}
  get bonus(){return this.total*150+this.hits*20}
  private open(g:WestGate){
    const s=(this.seed+this.turn++)%2?1:-1;
    const p=g.player;
    const x=p.x>5?-1:p.x< -5?1:s;
    this.pad={x:p.x+x*4.6,z:p.z+(p.z>0?-3.4:3.4),step:0,hold:0,until:g.time+(g.intense?8:11)};
    this.next=g.time+(g.shift?34:19);
  }
  tick(g:WestGate,dt:number){
    if(g.objective==='exit'||g.finale||g.shift?.won){this.pad=this.action=undefined;return}
    if(!this.action&&!this.pad&&g.time>=this.next&&!g.shift?.raider&&!g.shift?.mark)this.open(g);
    const pad=this.pad,p=g.player;
    if(pad){
      if(g.time>=pad.until){this.pad=undefined;return}
      const inside=dist(p,pad)<=padRadius;
      if(!inside){pad.hold=0;return}
      if(this.rule.trigger==='dash'&&g.dash<=g.dodgePeriod-.16)return;
      if(this.rule.trigger==='hold'){
        pad.hold=p.moving||g.dash>g.dodgePeriod-.16?0:pad.hold+dt;
        if(pad.hold<.75)return;
      }
      if(this.rule.trigger==='pair'&&!pad.step){
        pad.step=1;
        if(this.site==='offshore')pad.z+=pad.z>0?-7:7;
        else pad.x+=pad.x>0?-7:7;
        g.cue('trace',p);return;
      }
      this.action={x:pad.x,z:pad.z,start:g.time,side:pad.z>0?1:-1,next:0};
      this.healAt=g.time;this.struck.clear();this.total++;this.pad=undefined;
      g.cue('research',pad);
    }
    const a=this.action;
    if(!a)return;
    if(g.time-a.start>=this.rule.seconds){this.action=undefined;return}
    if(g.time<a.next)return;
    a.next=g.time+.1;
    const shape=this.shape(g)!;
    // A moving front hits once, even if a stunned drone stays on the front.
    for(const d of g.drones){
      if(d.hp<=0||this.struck.has(d.id)||d.heavy&&g.shields)continue;
      const dx=Math.abs(d.x-shape.x),dz=Math.abs(d.z-shape.z);
      const inside=shape.form==='circle'?Math.hypot(dx,dz)<shape.width:
        shape.form==='cross'?Math.min(dx,dz)<shape.width:
        shape.form==='row'?dz<shape.width:dx<shape.width;
      if(!inside)continue;
      this.hits++;this.struck.add(d.id);d.hit=.2;
      d.hp-=(g.shift?18:5)*(d.heavy?.45:1);
      if(d.heavy)g.weak=Math.max(g.weak,1.65);
      else{
        d.aim=undefined;d.frozen=Math.max(d.frozen??0,this.site==='plant'?2.5:1);
        if(this.site==='tower'){
          const r=dist(p,d)||1;
          d.x=Math.max(-12,Math.min(12,d.x+4*(d.x-p.x)/r));d.z=Math.max(-10,Math.min(10,d.z+4*(d.z-p.z)/r));
        }
      }
      g.cue('beam',d,shape);
    }
    if(this.site==='offshore')g.strikes=g.strikes.filter(b=>Math.abs(b.z-shape.z)>shape.width);
    if(this.site==='plant'&&dist(p,a)<shape.width&&p.hp>0&&g.time>=this.healAt){
      g.player.hp=Math.min(g.maxHP,p.hp+2);this.healAt=g.time+.55;
    }
  }
  shape(g:WestGate){
    const a=this.action;if(!a)return;
    const f=Math.min(1,(g.time-a.start)/this.rule.seconds);
    switch(this.site){
      case 'harbor':return {form:'column',x:(a.x>0?1:-1)*(12-24*f),z:0,width:1.55};
      case 'tunnel':return {form:'row',x:0,z:g.player.z,width:1.65};
      case 'tower':return {form:'circle',x:g.player.x,z:g.player.z,width:4.25};
      case 'plant':return {form:'circle',x:a.x,z:a.z,width:5.1};
      case 'demolition':return {form:'cross',x:a.x,z:a.z,width:1.15+1.5*f};
      case 'offshore':return {form:'row',x:0,z:a.side*(10-20*f),width:2.15};
    }
  }
}

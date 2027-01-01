import type {WestGate} from '../../engine/watch-remaster';

// Preserve prototype getters and shared references (e.g. the carrier is also a drone).
// The recorder lives outside the simulation. Playback never calls step or any save path.
function capture<T>(v:T,seen=new Map<object,unknown>()):T{
  if(!v||typeof v!=='object')return v;
  if(seen.has(v))return seen.get(v) as T;
  if(v instanceof Set)return new Set(v) as T;
  const copy=Array.isArray(v)?[]:Object.create(Object.getPrototypeOf(v));
  seen.set(v,copy);
  for(const k of Object.keys(v) as (keyof T)[])copy[k]=capture(v[k],seen);
  return copy;
}
const weights={field:0,combo:1,counter:2,skill:3,joint:4,boss:5};
type Moment=keyof typeof weights;
export class Replay{
  private recent:WestGate[]=[];
  private highlight:WestGate[]=[];
  private last=-Infinity;
  private peakAt=-Infinity;
  kind:Moment='field';
  cursor=0;
  playing=false;
  slow=false;
  get frames(){return this.highlight.length?this.highlight:this.recent}
  get duration(){const f=this.frames;return f.length?f[f.length-1]!.time-f[0]!.time:0}
  record(g:WestGate){
    if(g.time-this.last<1/20-.00001&&g.status==='active')return;
    const frame=capture(g);
    this.recent.push(frame);
    while(this.recent.length>130||this.recent[0]!.time<g.time-6)this.recent.shift();
    let kind:Moment='field';
    for(const e of g.effects){
      if(e.time<=this.last)continue;
      const k=e.kind==='finish'?'boss':e.kind==='skill'?'skill':e.kind==='return'?'counter':
        e.kind==='burst'&&g.tactics.combo>=4?'combo':'field';
      if(weights[k]>weights[kind])kind=k;
    }
    if(g.strategy.jointAt>this.last&&kind!=='boss')kind='joint';
    this.last=g.time;
    if(kind!=='field'&&weights[kind]>=weights[this.kind]){
      this.kind=kind;this.peakAt=g.time;
      this.highlight=this.recent.filter(f=>f.time>=g.time-4.5);
    }else if(g.time-this.peakAt<=1.5)this.highlight.push(frame);
  }
  seek(value:number){
    this.cursor=Math.max(0,Math.min(this.duration,value));
    if(this.cursor>=this.duration)this.playing=false;
  }
  toggle(){
    if(this.cursor>=this.duration)this.cursor=0;
    this.playing=!this.playing;
  }
  advance(dt:number){
    if(this.playing)this.seek(this.cursor+dt*(this.slow?.5:1));
    const frames=this.frames,t=frames[0]!.time+this.cursor;
    return frames.find(f=>f.time>=t)??frames[frames.length-1]!;
  }
}

// Opt-in diagnostic. Keep rAF intervals before simulation clamping, never send
// or persist data. A cut, pause or a hidden tab breaks the sample pair.
export class FrameMeter {
  private previous?:number;
  private samples:number[]=[];
  private updated=0;
  reading?:{fps:number;p95:number;count:number;width:number;height:number};
  pause(){this.previous=undefined}
  reset(){this.pause();this.samples.length=0;this.reading=undefined;this.updated=0}
  frame(now:number,width:number,height:number){
    const last=this.previous;this.previous=now;
    if(last===undefined||now<=last)return;
    this.samples.push(now-last);
    if(this.samples.length>300)this.samples.shift();
    if(now-this.updated<500)return;
    this.updated=now;
    const sorted=[...this.samples].sort((a,b)=>a-b),count=sorted.length;
    this.reading={fps:1000*count/sorted.reduce((a,b)=>a+b,0),p95:sorted[Math.ceil(count*.95)-1]!,count,width,height};
  }
}

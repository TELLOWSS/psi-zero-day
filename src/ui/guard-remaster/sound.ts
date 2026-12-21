import type {Breakwater,Event} from '../../engine/guard-breakwater';

// The score is scheduled ahead of the render thread, so a slow frame can't stretch a beat.
export class TideScore{
  private ctx=new AudioContext();
  private out=this.ctx.createGain();
  private noise=this.ctx.createBuffer(1,this.ctx.sampleRate,this.ctx.sampleRate);
  private heard=new WeakSet<Event>();
  private last=new Map<string,number>();
  private next=0;
  private bar=0;
  private timer:number;
  private active=false;
  private stage=0;
  private boss=false;
  private paused=false;
  constructor(){
    const limit=this.ctx.createDynamicsCompressor();
    limit.threshold.value=-16;this.out.connect(limit);limit.connect(this.ctx.destination);
    const buf=this.noise.getChannelData(0);
    for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1;
    this.timer=window.setInterval(()=>this.schedule(),55);
    this.out.gain.value=.68;this.resume();
  }
  resume(){void this.ctx.resume().catch(()=>{})}
  private tone(hz:number,end:number,length:number,volume:number,wave:OscillatorType|'noise',at:number,pan=0){
    const ctx=this.ctx,env=ctx.createGain(),stereo=ctx.createStereoPanner();
    env.gain.setValueAtTime(.0001,at);env.gain.linearRampToValueAtTime(volume,at+.012);
    env.gain.exponentialRampToValueAtTime(.0001,at+length);
    stereo.pan.value=Math.min(1,Math.max(-1,pan));env.connect(stereo);stereo.connect(this.out);
    if(wave==='noise'){
      const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
      src.buffer=this.noise;filter.type='bandpass';filter.frequency.setValueAtTime(hz,at);filter.frequency.exponentialRampToValueAtTime(end,at+length);
      src.connect(filter);filter.connect(env);src.start(at);src.stop(at+length);
    }else{
      const osc=ctx.createOscillator();osc.type=wave;osc.frequency.setValueAtTime(hz,at);
      osc.frequency.exponentialRampToValueAtTime(end,at+length);osc.connect(env);osc.start(at);osc.stop(at+length);
    }
  }
  private schedule(){
    const t=this.ctx.currentTime;
    const tempo=this.boss?138:this.active?112:80;
    if(this.ctx.state!=='running'||this.paused)return;
    if(this.next<t)this.next=t+.02;
    while(this.next<t+.21){
      const i=this.bar++,step=i%16,at=this.next;
      const chord=[0,-3,-5,-2][Math.floor(i/16)%4]!;
      const note=(key:number)=>65.406*2**((key+chord+[2,0,5,-2,3,1][this.stage]!)/12);
      if(step%8===0){
        for(const k of [0,7,15,26])this.tone(note(k),note(k)*.996,2.45,k===0?.17:.05,'sine',at,.36*Math.sin(k));
        this.tone(260,760,.94,.045,'noise',at);
      }
      const pattern=[12,19,26,27,31,19,15,22];
      if(i%(this.active?2:4)===0||this.boss){
        const pitch=note(pattern[(i+this.stage*3)%8]!);
        this.tone(pitch,pitch,.53,.071,'triangle',at,.43*Math.sin(i));
        this.tone(pitch*2,pitch*2,.61,.022,'sine',at+.165,-.43*Math.sin(i));
      }
      if(this.active){
        if(step%4===0||step===11){this.tone(155,38,.4,.34,'sine',at);this.tone(900,90,.12,.15,'noise',at)}
        if(step%4===2)this.tone(3200,550,.24,.16,'noise',at);
        if(step%2)this.tone(7700,5100,.09,.082,'noise',at);
        if(this.boss)this.tone(note(-5),note(-5),.25,.096,'triangle',at);
      }
      this.next+=30/tempo;
    }
  }
  tick(g:Breakwater,paused:boolean,vertical:boolean){
    this.active=g.phase==='live';this.stage=g.stage;this.boss=!!g.boss;
    if(this.paused!==paused){
      this.paused=paused;this.out.gain.setTargetAtTime(paused?0:.68,this.ctx.currentTime,.03);
    }
    if(paused)return;
    for(const e of g.events){
      if(this.heard.has(e)||g.time-e.t>.24)continue;
      this.heard.add(e);
      const t=this.ctx.currentTime,pan=vertical?-e.z/9:e.x/15;
      if(t-(this.last.get(e.kind)??-1)<.084)continue;
      this.last.set(e.kind,t);
      const play=(hz:number,to:number,d:number,v:number,w:OscillatorType|'noise'='sine',delay=0)=>this.tone(hz,to,d,v,w,t+delay,pan);
      switch(e.kind){
        case 'rail':play(980,80,.16,.15,'triangle');play(3200,620,.14,.17,'noise');break;
        case 'arc':play(2300,160,.14,.068,'sawtooth');play(4700,500,.24,.135,'noise');break;
        case 'mortar':case 'blast':case 'break':case 'lost':
          play(170,30,e.kind==='break'?1.5:.46,.24);play(1420,174,.51,.28,'noise');break;
        case 'frost':play(1260,2700,.41,.09);play(6000,200,.36,.12,'noise');break;
        case 'alert':case 'jam':case 'loss':
          for(const delay of [0,.23,.46])play(620,410,.21,.11,'triangle',delay);break;
        case 'stop':play(84,28,1.6,.37);play(5500,80,.96,.29,'noise');play(410,2100,.55,.18,'triangle');break;
        case 'sail':case 'wave':
          play(116,116,1.3,.27,'triangle');play(174,174,1.4,.17,'triangle',.04);break;
        default:
          for(const [i,hz] of (e.kind==='win'?[330,392,494,660,988,1320]:[510,765]).entries())
            play(hz,hz,.4,.092,'sine',i*.105);
      }
    }
  }
  close(){clearInterval(this.timer);void this.ctx.close().catch(()=>{})}
}

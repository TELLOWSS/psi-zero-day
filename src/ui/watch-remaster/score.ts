import {WatchRadio} from './radio';
import type {Cue,WestGate} from '../../engine/watch-remaster';
import {distance} from '../../engine/watch-remaster';
import {missions,type Mission} from '../../engine/watch-route';

export type Bus='voice'|'music'|'world'|'effects';
export type Mix=Record<Bus,number>;
export const defaultMix:Mix={voice:86,music:65,world:54,effects:72};
export type Scene='brief'|'field'|'threat'|'draft'|'boss'|'escape'|'clear'|'loss'|'paused';

// Original four-bar motifs. Each pitch is relative to that site's tonic.
const scores=[
  {bpm:112,key:38,bass:[0,-4,-9,-2],hook:[12,19,22,19,15,14,10,7]},
  {bpm:96,key:36,bass:[0,1,-5,-2],hook:[7,8,15,14,7,5,3,1]},
  {bpm:126,key:41,bass:[0,-2,-4,-5],hook:[19,22,24,26,24,19,15,17]},
  {bpm:118,key:37,bass:[0,-5,-4,1],hook:[12,13,7,10,15,13,12,7]},
  {bpm:132,key:35,bass:[0,-2,3,-5],hook:[12,7,12,15,17,22,19,10]},
  {bpm:140,key:40,bass:[0,-9,-4,-2],hook:[7,12,14,15,19,22,26,24]},
  {bpm:148,key:34,bass:[0,0,-2,3],hook:[12,15,14,12,19,15,22,19]},
  {bpm:116,key:40,bass:[0,-3,5,-2],hook:[7,10,14,19,26,22,19,14]},
  {bpm:132,key:43,bass:[0,-5,-3,2],hook:[19,26,24,22,17,22,15,14]},
  {bpm:92,key:36,bass:[0,-2,-7,-5],hook:[26,19,15,12,14,7,19,10]},
  {bpm:144,key:33,bass:[0,3,1,-2],hook:[12,12,19,13,17,15,19,22]},
  {bpm:128,key:38,bass:[0,-4,-7,-2],hook:[12,19,22,19,26,24,15,19]}
];
const hz=(midi:number)=>440*2**((midi-69)/12);
const volume=(v:number)=>Math.max(0,Math.min(100,v))/100;
const mixKey='psi.watch.remaster.mix.v2';
export function loadMix(){
  const mix={...defaultMix};
  try{
    const raw=JSON.parse(localStorage.getItem(mixKey)??'{}');
    for(const k of Object.keys(mix) as Bus[])if(Number.isFinite(raw[k]))mix[k]=volume(raw[k])*100;
  }catch{/* Use defaults when storage is unavailable. */}
  return mix;
}
export function saveMix(mix:Mix){try{localStorage.setItem(mixKey,JSON.stringify(mix))}catch{/* session only */}}

export class Soundtrack {
  readonly radio:WatchRadio;
  private readonly ctx:AudioContext;
  private buses:Record<Bus,GainNode>;
  private music:GainNode;
  private filter:BiquadFilterNode;
  private echo:DelayNode;
  private noise:AudioBuffer;
  private timer:number;
  private next=0;
  private step=0;
  private site=0;
  private playing:Scene='paused';
  private muted=false;
  private low=false;
  private lastFoot=0;
  private sortie=false;
  private lastBurst=0;
  private lastAlert=0;
  private heartbeat=0;
  private rumble:GainNode;
  private rotor:OscillatorNode;
  private wind:BiquadFilterNode;
  private bossIn=0;
  private phaseTwo=false;
  constructor(mix:Mix){
    const c=this.ctx=new AudioContext();
    const limit=c.createDynamicsCompressor();
    limit.threshold.value=-15;limit.knee.value=9;limit.ratio.value=6;limit.attack.value=.004;limit.release.value=.18;
    limit.connect(c.destination);
    this.filter=c.createBiquadFilter();this.filter.frequency.value=17500;this.filter.connect(limit);
    this.buses={voice:c.createGain(),music:c.createGain(),world:c.createGain(),effects:c.createGain()};
    const bed=c.createGain();bed.connect(this.filter);
    for(const bus of [this.buses.music,this.buses.effects,this.buses.world])bus.connect(bed);
    this.buses.voice.connect(limit);
    this.radio=new WatchRadio(c,this.buses.voice,this.buses.effects,bed);
    this.music=c.createGain();this.music.connect(this.buses.music);
    this.echo=c.createDelay();this.echo.delayTime.value=.32;
    const repeats=c.createGain();repeats.gain.value=.28;
    const dark=c.createBiquadFilter();dark.frequency.value=2500;
    this.echo.connect(dark).connect(repeats);repeats.connect(this.echo);repeats.connect(this.music);
    this.noise=c.createBuffer(1,c.sampleRate*3,c.sampleRate);
    const pcm=this.noise.getChannelData(0);
    let seed=9321;
    for(let i=0;i<pcm.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;pcm[i]=seed/2147483648-1}
    // A filtered stereo rain bed and a motor that rises with travel speed.
    this.wind=c.createBiquadFilter();this.wind.type='lowpass';this.wind.frequency.value=3700;
    this.rumble=c.createGain();this.rumble.gain.value=.075;
    this.wind.connect(this.rumble).connect(this.buses.world);
    for(const side of [-1,1]){
      const noise=c.createBufferSource();noise.buffer=this.noise;noise.loop=true;
      const p=c.createStereoPanner();p.pan.value=.83*side;
      noise.connect(p).connect(this.wind);noise.start(0,side<0?0:1.33);
    }
    this.rotor=c.createOscillator();this.rotor.type='triangle';this.rotor.frequency.value=88;
    const motor=c.createGain();motor.gain.value=.024;
    this.rotor.connect(motor).connect(this.buses.world);this.rotor.start();
    for(const bus of Object.keys(this.buses) as Bus[])this.buses[bus].gain.value=volume(mix[bus]);
    this.timer=window.setInterval(()=>this.schedule(),35);
  }
  setMix(m:Mix){
    for(const bus of Object.keys(this.buses) as Bus[])
      this.buses[bus].gain.setTargetAtTime(volume(m[bus]),this.ctx.currentTime,.025);
  }
  resume(){
    this.muted=false;this.radio.resume();
    if(this.playing!=='paused')void this.ctx.resume().catch(()=>{});
  }
  mute(){this.radio.stop();this.muted=true;void this.ctx.suspend().catch(()=>{})}
  close(){this.radio.stop();clearInterval(this.timer);void this.ctx.close().catch(()=>{})}
  private voice(dest:AudioNode,t:number,f:number,end:number,len:number,level:number,
    shape:OscillatorType|'noise'='sine',pan=0,attack=.006,delay=false){
    const c=this.ctx;
    const env=c.createGain(),stereo=c.createStereoPanner();
    stereo.pan.value=Math.max(-1,Math.min(1,pan));
    const stop=t+len;
    env.gain.setValueAtTime(.00001,t);env.gain.linearRampToValueAtTime(level,t+attack);
    env.gain.exponentialRampToValueAtTime(.00001,stop);
    env.connect(stereo).connect(dest);if(delay)stereo.connect(this.echo);
    if(shape==='noise'){
      const source=c.createBufferSource(),bp=c.createBiquadFilter();
      bp.type='bandpass';bp.frequency.setValueAtTime(f,t);bp.frequency.exponentialRampToValueAtTime(end,stop);
      bp.Q.value=.87;source.buffer=this.noise;source.connect(bp).connect(env);
      source.start(t,(t*.754)%1);source.stop(stop);
    }else{
      const o=c.createOscillator();o.type=shape;
      o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,stop);
      o.connect(env);o.start(t);o.stop(stop);
    }
  }
  private schedule(){
    const c=this.ctx;
    if(this.muted||this.playing==='paused'||c.state!=='running')return;
    const song=scores[this.site]!,unit=15/song.bpm;
    if(this.next<c.currentTime-.05)this.next=c.currentTime+.012;
    while(this.next<c.currentTime+.21){
      const t=this.next,i=this.step++%128,b=i%16,bar=i>>4;
      this.next+=unit;
      if(t<this.bossIn)continue;
      const scene=this.playing;
      const boss=scene==='boss',drive=boss||scene==='escape'||scene==='threat';
      const beat=drive||scene==='field';
      const victory=scene==='clear';
      const tonic=song.key+(victory?3:0);
      const base=tonic+(victory?[0,-5,-7,0][bar%4]!:song.bass[bar%4]!);
      const bus=this.music;
      // Wide, detuned bowed pad. Leave the centre free for the sub and impacts.
      if(!b){
        const third=victory||base-tonic===-4||base-tonic===-2?4:3;
        for(const [index,offset] of [0,7,12+third,26].entries()){
          const f=hz(base+offset);
          for(const side of [-1,1])this.voice(bus,t,f*(1+side*.0026),f,unit*41,
            .045/(index+1),'triangle',side*.75,unit*3.4);
        }
      }
      if(scene==='loss')continue;
      if(b%4===0||drive&&b%2===0){
        const idx=(bar*3+(b>>1)+this.site)%8;
        const note=song.hook[idx]!+(victory?12:0);
        const f=hz(tonic+note+(bar>=4&&b===12?12:0));
        if(b%8===0||drive||victory||scene==='field'&&b===12){
          const side=(idx%2?1:-1)*.47;
          this.voice(bus,t,f,f,unit*(drive?6:14),boss?.063:.05,'triangle',side,.018,true);
          this.voice(bus,t,f*2.003,f*2,unit*3,.016,'sine',side,.003,true);
        }
      }
      if(!beat)continue;
      if(this.sortie&&!boss&&[2,5,10,13,15].includes(b)){
        const f=hz(base+(b%2?31:36));
        this.voice(bus,t,f*1.013,f,unit*1.7,.046,'triangle',b%2?.53:-.53);
      }
      if(b%4===0||drive&&[3,6,11,14].includes(b)){
        const sub=hz(base-(base>34?12:0)+(b===14?12:0));
        this.voice(bus,t+.011,sub*1.04,sub,unit*6,.20,'sine');
        this.voice(bus,t+.012,sub*2,sub*2,unit*4,.071,'triangle');
      }
      if(b===0||b===8||drive&&b%4===0||boss&&(b===7||b===14)){
        this.voice(bus,t,153,31,.34,.42);
        this.voice(bus,t,4400,340,.043,.116,'noise');
      }
      if(b===4||b===12||boss&&bar%2===1&&b===15){
        this.voice(bus,t,190,102,.18,.122,'triangle');
        this.voice(bus,t+.009,3400,1300,.29,.19,'noise',.16);
      }
      if(b%4===2||drive&&b%2===0||boss&&this.phaseTwo){
        this.voice(bus,t+(b%2?.013:0),9800,5400,b===14?.23:.084,b%4===2?.09:.047,'noise',b%4===2?.53:-.45);
      }
      if(boss&&[0,3,6,10,12].includes(b)){
        const f=hz(base+12+(b===6?7:0));
        this.voice(bus,t,f,f*.991,.35,.045,'sawtooth',-.26,.026);
        this.voice(bus,t,f*1.005,f,.33,.056,'triangle',.4,.024);
      }
    }
  }
  scene(scene:Scene,id:Mission){
    const c=this.ctx,t=c.currentTime,idx=missions.indexOf(id);
    if(idx===this.site&&scene===this.playing)return;
    const previous=this.playing;
    this.playing=scene;
    if(scene==='paused'||scene==='brief'||scene==='loss')this.radio.stop();
    if(!this.muted&&scene!=='paused'&&scene!=='brief')this.radio.resume();
    if(scene==='paused'){void c.suspend().catch(()=>{});return}
    if(!this.muted)void c.resume().catch(()=>{});
    if(idx!==this.site||scene==='brief'||scene==='field'&&(previous==='clear'||previous==='loss'||previous==='brief')){
      this.step=0;this.next=t+.035;this.site=idx;this.bossIn=0;this.low=false;
      this.echo.delayTime.value=45/scores[idx]!.bpm;
      this.wind.frequency.value=[5400,580,1650,2400,870,7300,1350,2350,5100,1250,680,6600][idx]!;
      this.filter.frequency.value=17500;
    }
    const v=this.music.gain;
    v.cancelScheduledValues(t);v.setTargetAtTime(scene==='draft'?.32:scene==='brief'?.72:.94,t,.09);
    if(scene==='boss'&&previous!=='paused'){
      this.bossIn=t+.92;this.step=0;this.next=this.bossIn;
      v.setTargetAtTime(.015,t,.04);v.setTargetAtTime(.98,this.bossIn-.08,.04);
      this.voice(this.buses.effects,t,230,755,.98,.16,'triangle');
      this.voice(this.buses.effects,t,126,26,1.7,.45);
    }
    if(scene==='clear'||scene==='loss'){
      this.filter.frequency.setTargetAtTime(17500,t,.08);
      this.step=0;this.next=t+.12;
      const notes=scene==='clear'?[0,7,12,16,19]:[3,0,-5,-12];
      notes.forEach((n,i)=>{
        const f=hz(scores[idx]!.key+12+n);
        this.voice(this.music,t+.16*i,f,f,2.8,.142,'triangle',i*.25-.5,.05,true);
      });
    }
    this.schedule();
  }
  private effect(e:Cue,game:WestGate){
    const t=this.ctx.currentTime;
    const pan=(e.x-game.player.x)/8,gain=1/(1+distance(game.player,e)*.092);
    const sound=(a:number,b:number,l:number,v:number,type:OscillatorType|'noise'='sine',offset=0)=>
      this.voice(this.buses.effects,t+offset,a,b,l,v*gain,type,pan);
    if(game.shift){
      if(e.kind==='burst'){
        if(t<this.lastBurst)return;
        this.lastBurst=t+.13;
        sound(164,39,.23,.16);sound(1700,110,.17,.13,'noise');return;
      }
      if(e.kind==='alarm'){
        if(t<this.lastAlert)return;
        this.lastAlert=t+.75;
      }
    }
    this.radio.event(e.kind,game);
    switch(e.kind){
      case 'reinforce':sound(240,82,.34,.14,'triangle');break;
      case 'dispatch':sound(440,660,.16,.16);sound(880,880,.32,.16,'triangle',.13);break;
      case 'node':sound(660,990,.19,.17);break;
      case 'secured':[660,880,1320].forEach((f,i)=>sound(f,f,.4,.14,'triangle',i*.08));break;
      case 'airstrike':sound(2700,60,.45,.27,'noise');sound(143,27,.56,.31);break;
      case 'arrival':case 'incident':case 'support':case 'trace':case 'link':case 'research':
        sound(500,1250,.24,.095,'triangle');break;
      case 'skill':case 'finish':case 'break':
        sound(144,28,1,.38);sound(990,120,.48,.28,'triangle');break;
      case 'wave':
        sound(95,310,.68,.21,'triangle');sound(74,46,.92,.3);break;
      case 'perfect':
        sound(2350,560,.17,.17,'noise');sound(880,1320,.22,.13);
        sound(1760,1760,.32,.09,'sine',.065);break;
      case 'return':
        sound(95,31,.55,.36);sound(3100,190,.31,.23,'sawtooth');break;
      case 'rail':sound(2200,75,.22,.16,'sawtooth');sound(121,32,.42,.21);break;
      case 'salvo':for(let i=0;i<3;i++)sound(750,3400,.2,.1,'noise',.055*i);break;
      case 'beam':sound(1330,176,.16,.085,'triangle');sound(6900,1600,.061,.09,'noise');break;
      case 'burst':case 'strike':case 'hit':
        sound(148,32,.62,.32);sound(2100,85,.57,.41,'noise');sound(1270,890,.24,.048,'triangle',.04);break;
      case 'alarm':
        if(t>=this.bossIn){
          this.music.gain.setTargetAtTime(.42,t,.03);
          this.music.gain.setTargetAtTime(.94,t+.29,.12);
        }
        sound(670,670,.12,.14);sound(890,890,.16,.15,'sine',.13);break;
      case 'dash':sound(380,5900,.3,.31,'noise');sound(280,58,.23,.14);break;
      case 'pulse':sound(86,25,1.28,.42);sound(244,1800,.5,.134,'triangle');sound(6100,190,.92,.26,'noise');break;
      case 'crisis':sound(110,28,1.8,.32);sound(470,110,1.8,.26,'noise');break;
      case 'clear':break;
      default:
        for(const [i,n] of (e.kind==='aid'?[0,4,7]:[0,7,12]).entries()){
          const f=hz(scores[this.site]!.key+24+n);
          sound(f,f,.52,.11,'sine',.095*i);
        }
    }
  }
  tick(game:WestGate,since:number){
    if(this.muted)return;
    const t=this.ctx.currentTime,p=game.player;
    this.sortie=!!game.shift?.sorties.active;
    this.phaseTwo=game.secondPhase;this.radio.observe(game);
    const low=p.hp<=30;
    if(this.low!==low){
      this.low=low;
      this.filter.frequency.setTargetAtTime(low?1150:17500,t,.15);
    }
    if(low&&t>this.heartbeat){
      this.heartbeat=t+.77;
      for(const delta of [0,.16])this.voice(this.buses.effects,t+delta,96,38,.22,.26);
    }
    if(p.moving&&t>this.lastFoot){
      this.lastFoot=t+.216;
      this.voice(this.buses.world,t,520,140,.142,.28,'noise');
      this.voice(this.buses.world,t+.01,3500,1800,.17,.085,'noise');
      this.voice(this.buses.world,t,119,42,.13,.09);
    }
    this.rumble.gain.setTargetAtTime(game.hazardActive?.167:.067,t,.11);
    this.rotor.frequency.setTargetAtTime((p.moving?118:86)+Math.sin(t*3)*3,t,.14);
    const blade=game.blade,bus=this.buses.effects;
    if(blade&&blade.cut>since){
      const right=blade.strokeIndex%2===0;
      this.voice(bus,t,right?3800:5100,620,.17,.18,'noise',right?.25:-.25,.028);
    }
    if(blade&&blade.contact>since){
      const {perfect,heavy,blocked}=blade.impact;
      this.voice(bus,t,heavy?145:205,42,heavy?.23:.12,blocked?.11:heavy?.46:.28);
      this.voice(bus,t,7800,blocked?3100:980,.083,.23,'noise');
      this.voice(bus,t,blocked?2960:1730,blocked?2540:1360,blocked?.33:.14,.065,'triangle');
      if(perfect)this.voice(bus,t+.016,3940,3420,.23,.06,'sine');
    }
    const played=new Set<string>();
    for(const cue of game.effects)if(cue.time>since&&!played.has(cue.kind)){
      this.effect(cue,game);played.add(cue.kind);
    }
  }
}

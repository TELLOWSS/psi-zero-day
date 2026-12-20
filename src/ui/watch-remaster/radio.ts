import {playerVoiceAsset,playerVoiceGain,PLAYER_VOICE_VERSION_KEY,sanitizePlayerVoiceVersion,type PlayerVoiceCue} from '../../app/survivors-player-voice';
import type {Cue,WestGate} from '../../engine/watch-remaster';

const fx={
  skill:'sfx-v2/drone_premium_release_a.ogg',arrival:'sfx-v2/boss_alert_a.ogg',
  break:'impact-sfx-v1/impact_steel_a.wav',finish:'impact-sfx-v1/impact_finisher_a.wav',
  link:'sfx-v2/radio_release_a.ogg',support:'sfx-v2/incident_secured_a.ogg',
  trace:'sfx-v2/pickup_a.ogg',research:'sfx-v2/drone_hunter_burst_a.ogg',
  pulse:'sfx-v2/tesla_control_a.ogg',hit:'impact-sfx-v1/impact_concrete_a.wav'
};
function version(){
  try{return sanitizePlayerVoiceVersion(localStorage.getItem(PLAYER_VOICE_VERSION_KEY))}
  catch{return 'original'}
}
export class WatchRadio{
  private readonly bank=version();
  private cache=new Map<string,Promise<AudioBuffer|undefined>>();
  private speaking?:AudioBufferSourceNode;
  private serial=0;
  private priority=0;
  private until=0;
  private low=false;
  private active=true;
  private round=0;
  constructor(private ctx:AudioContext,private bus:GainNode,private effects:GainNode,private bed:GainNode){}
  private load(url:string|null){
    if(!url)return Promise.resolve(undefined);
    const existing=this.cache.get(url);
    if(existing)return existing;
    const task=fetch(url).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
      .then(bytes=>this.ctx.decodeAudioData(bytes)).catch(()=>{this.cache.delete(url);return undefined});
    this.cache.set(url,task);
    return task;
  }
  stop(){
    this.active=false;this.serial++;this.speaking?.stop();this.speaking=undefined;
    this.until=this.priority=0;
    this.bed.gain.setTargetAtTime(1,this.ctx.currentTime,.09);
  }
  resume(){this.active=true}
  begin(retry:boolean){
    this.stop();this.resume();this.low=false;this.round++;
    this.say(retry?'RETRY':'START',1,retry?0:this.round);
    for(const cue of ['LOW_HP','WORKER_ACK','EVOLUTION','CORE_OPEN','CLEAR'] as const)
      void this.load(playerVoiceAsset(cue,this.round,this.bank).uri);
  }
  say(cue:PlayerVoiceCue,priority:number,variant=this.round){
    const ctx=this.ctx;
    if(!this.active||this.bus.gain.value<.001||ctx.currentTime<this.until&&priority<=this.priority)return;
    const ticket=++this.serial,asset=playerVoiceAsset(cue,variant,this.bank),time=ctx.currentTime;
    this.priority=priority;this.until=time+.6;
    void this.load(asset.uri).then(buffer=>{
      if(!buffer||this.serial!==ticket||ctx.state==='closed'||ctx.currentTime-time>(priority===4?.7:1.8))return;
      this.speaking?.stop();
      const clip=ctx.createBufferSource(),vol=ctx.createGain();
      this.speaking=clip;clip.buffer=buffer;vol.gain.value=playerVoiceGain(asset)*1.25;
      clip.connect(vol).connect(this.bus);
      this.bed.gain.setTargetAtTime(.46,ctx.currentTime,.04);
      this.until=ctx.currentTime+buffer.duration+.22;
      clip.onended=()=>{
        if(this.speaking===clip){this.speaking=undefined;this.bed.gain.setTargetAtTime(1,ctx.currentTime,.12)}
      };
      clip.start();
    });
  }
  observe(g:WestGate){
    const low=g.player.hp>0&&g.player.hp<=g.maxHP*.3;
    if(low&&!this.low)this.say('LOW_HP',3);
    this.low=low;
  }
  event(kind:Cue['kind'],g:WestGate){
    const file=fx[kind as keyof typeof fx],ctx=this.ctx,round=this.round,now=ctx.currentTime;
    if(file&&this.active)void this.load('/assets/survivors/'+file).then(buffer=>{
      if(!buffer||!this.active||round!==this.round||ctx.state==='closed'||ctx.currentTime-now>.55)return;
      const src=ctx.createBufferSource(),volume=ctx.createGain();
      volume.gain.value=.65;src.buffer=buffer;src.connect(volume).connect(this.effects);src.start();
    });
    if(kind==='link')this.say('WORKER_ACK',2);
    if(kind==='support')this.say('SUPPORT',2,1);
    if(kind==='incident'&&g.zone?.site==='plant')this.say('GAS_WARNING',4);
    if(kind==='incident'&&g.zone?.site==='demolition'&&g.site==='demolition')this.say('FALL_WARNING',4,0);
    if(kind==='break'&&g.boss&&!g.shields)this.say('CORE_OPEN',3);
    if(kind==='finish'&&(!g.shift||g.shift.won))this.say('SECURED',3);
    if(kind==='clear')this.say(g.finale&&g.stars===3?'FINAL_CLEAR':'CLEAR',5);
  }
}

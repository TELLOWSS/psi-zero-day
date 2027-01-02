import {Gauge,Rune} from './RavenGlyph';
import {eventPack} from './RavenEvent';
import {Film,type Reel} from './RavenPerformance';
import {type PointerEvent,useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,ChevronLeft,ChevronRight,LockKeyhole,Pause,Rotate3D,Swords,View,X,RefreshCw} from 'lucide-react';
import c from '../../../content/localization/watch-raven-ko.json';
import copy from '../../../content/localization/watch-remaster-ko.json';
import routes from '../../../content/localization/watch-route-ko.json';
import {RavenRun,readRaven,ravenProgress,bladePower,forms,ravenForm,rushCooldown,type RavenSave,type RavenMode,type BladeMode} from '../../engine/watch-raven';
import {missions,isOuter,terrain,type Mission} from '../../engine/watch-route';
import {localDirection,views,type CameraMode} from './camera';
import {FrameMeter} from './FrameMeter';
import {Soundtrack,loadMix} from './score';
import {openRaven,readCostume,type RavenAsset} from './RavenAccess';
import './raven.css';

const saveKey='psi.watch.remaster.raven.v1';
const controlKey=saveKey+'.controls';
const modes:BladeMode[]=['semi','manual','auto'];
function initialMode():BladeMode{
  try{return modes.find(mode=>mode===localStorage.getItem(controlKey))??'semi'}catch{return 'semi'}
}
const locationName=(id:Mission)=>isOuter(id)?routes.outer[id][0]:copy.sites[id][0];
function load(){
  try{return readRaven(JSON.parse(localStorage.getItem(saveKey)??'null'))}
  catch{return readRaven()}
}
type Props={close:()=>void;muted:boolean};
export default function Raven({close,muted}:Props){
  const modal=useRef<HTMLDialogElement>(null),alive=useRef(false);
  const [asset,setAsset]=useState<RavenAsset>(),[busy,setBusy]=useState(false),[error,warn]=useState('');
  const [save,update]=useState(load),[failed,fail]=useState(false);
  const [site,select]=useState<Mission>('harbor'),[mode,choose]=useState<RavenMode>('survival');
  const [range,enter]=useState<RavenRun>(),[inspect,show]=useState(false);
  const runId=useRef(0);
  const audio=useRef<Soundtrack|null>(null);
  useEffect(()=>{
    const dialog=modal.current!;dialog.showModal();alive.current=true;
    return ()=>{alive.current=false;dialog.close();audio.current?.close();audio.current=null};
  },[]);
  useEffect(()=>()=>{if(asset)URL.revokeObjectURL(asset.url)},[asset]);
  const [attempt,retryLoad]=useState(0);
  useEffect(()=>{
    if(!eventPack)return;
    const controller=new AbortController();
    const {signal}=controller;
    warn('');
    void fetch(eventPack,{credentials:'same-origin',cache:'no-store',signal}).then(async response=>{
      if(!response.ok)throw Error();
      const bytes=await response.arrayBuffer();
      if(!signal.aborted)setAsset(readCostume(bytes));
    }).catch(()=>{if(!signal.aborted)warn(c.unavailable)});
    return ()=>controller.abort();
  },[attempt]);
  async function unlock(code:string){
    if(busy)return;
    setBusy(true);warn('');
    try{
      const response=await fetch('/watch-remaster/raven.bin',{credentials:'omit'});
      if(!response.ok||!crypto.subtle)throw Error();
      const bytes=await response.arrayBuffer();
      const result=await openRaven(code,bytes);
      if(alive.current)setAsset(result);else URL.revokeObjectURL(result.url);
    }catch(e){if(alive.current)warn(e instanceof DOMException&&e.name==='OperationError'?c.wrong:c.unavailable)}
    finally{if(alive.current)setBusy(false)}
  }
  const {level:lv,max,value:xp,goal}=ravenProgress(save.xp);
  function record(s:RavenSave){
    update(s);
    try{localStorage.setItem(saveKey,JSON.stringify(s));fail(false)}catch{fail(true)}
  }
  function start(look:boolean){
    if(!look&&!muted&&window.AudioContext){
      try{audio.current??=new Soundtrack(loadMix());audio.current.scene('field',site);audio.current.resume()}catch{/* silent device */}
    }
    runId.current++;show(look);enter(new RavenRun(mode,site,Math.floor(Math.random()*1000000),save));
  }
  function leave(){audio.current?.mute();enter(undefined)}
  function lock(){if(eventPack){close();return}audio.current?.close();audio.current=null;setAsset(undefined);warn('')}
  return <dialog className="rv" aria-label={eventPack?c.title:c.entry} ref={modal} onCancel={e=>{
    e.preventDefault();if(range){if(inspect)leave();return}if(asset)lock();else close();
  }}>
    {!asset&&eventPack?<div className="rv-sheet"><section>
      <small>{c.code}　/　{c.event}</small>
      <p role="status">{error||c.loading}</p>
      {error&&<button onClick={()=>retryLoad(n=>n+1)}>{c.retry}</button>}
      <button onClick={close}><ArrowLeft size={16}/>{c.back}</button>
    </section></div>:!asset?<div className="rv-gate">
      <button className="rv-exit" aria-label={c.close} onClick={close}><X/></button>
      <form onSubmit={e=>{e.preventDefault();const input=e.currentTarget.elements.namedItem('pass') as HTMLInputElement;
        void unlock(input.value);input.value=''}}>
        <small>{c.unit}　 /　00</small>
        <h1><LockKeyhole size={26}/>{c.entry}</h1>
        <label>{c.access}<input name="pass" type="password" autoComplete="off" required maxLength={96} autoCapitalize="none" spellCheck={false}/></label>
        {error&&<p role="alert">{error}</p>}
        <button className="rv-primary" disabled={busy}>{busy?c.verify:c.open}<ArrowRight size={18}/></button>
        <p>{c.lockTip}</p>
      </form>
    </div>:range?<Field key={runId.current} session={range} site={site} asset={asset} inspect={inspect} leave={leave} retry={()=>start(false)} failed={failed} record={record} audio={audio.current}/>:
    <div className="rv-base">
      <div className="rv-picture" style={{backgroundImage:'url('+asset.url+')'}}>
        <button className="rv-lock" onClick={lock}>{eventPack?<><ArrowLeft size={15}/>{c.back}</>:<><LockKeyhole size={15}/>{c.lock}</>}</button>
        <button className="rv-look" onClick={()=>start(true)}><Rotate3D size={18}/>{c.model}</button>
      </div>
      <section>
        <small>{eventPack?c.event:c.dev}　 /　00　·　{c.rank}</small>
        <h1>{c.code}</h1>
        <h2>{c.name} <span>{c.career}</span></h2>
        <div className="rv-line"><b>{c.level}{lv}</b><span>{max?c.max:xp+' / '+goal+' '+c.xp}</span></div>
        <progress max={goal} value={xp}/>
        <div className="rv-line"><span>{c.forms[ravenForm(lv)]}　/　{c.swords[ravenForm(lv)]}</span><b>{c.power}　{Number(bladePower(lv).toFixed(2))}</b></div>
        <p>{c.lesson}</p>
        <div className="rv-stage">
          <button aria-label={c.stage+' −'} onClick={()=>select(missions[(missions.indexOf(site)+11)%12]!)}><ChevronLeft/></button>
          <strong>{String(missions.indexOf(site)+1).padStart(2,'0')}　{locationName(site)}</strong>
          <button aria-label={c.stage+' +'} onClick={()=>select(missions[(missions.indexOf(site)+1)%12]!)}><ChevronRight/></button>
        </div>
        <nav>{(['survival','duel','rush'] as const).map(m=><button key={m} aria-pressed={mode===m} onClick={()=>choose(m)}>
          {c[m]}<span>{m==='duel'?(save.duel??0)+c.duelCount:c.record+' '+save[m]+' '+(m==='rush'?c.boss:c.wave)}</span>
        </button>)}</nav>
        <p>{mode==='duel'?c.duelTip:mode==='rush'?c.rushTip:c.survivalTip}</p>
        <button className="rv-primary" onClick={()=>start(false)}><Swords size={19}/>{c.start}<ArrowRight size={18}/></button>
        <p role="status">{failed?c.unsaved:c.save}</p>
      </section>
    </div>}
  </dialog>;
}

type Phase='loading'|'run'|'paused'|'result'|'error';
function Field({session,site,asset,inspect,leave,retry,record,failed,audio}:{
  session:RavenRun;site:Mission;asset:RavenAsset;inspect:boolean;leave:()=>void;retry:()=>void;record:(s:RavenSave)=>void;failed:boolean;audio:Soundtrack|null
}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const [phase,change]=useState<Phase>('loading'),current=useRef<Phase>('loading');
  const [,paint]=useState(0),[meter]=useState(()=>new URLSearchParams(location.search).get('perf')==='1'?new FrameMeter():undefined);
  const {game:g,blade}=session,trial=g.trial!,perf=meter?.reading;
  const [zoom,setZoom]=useState(false),[style,preview]=useState(blade.form);
  const [input]=useState(()=>({keys:new Set<string>(),id:-1,x:0,y:0,dx:0,dz:0,angle:.42,zoom:false,style:blade.form,awaken:false,mode:'auto' as CameraMode,dash:false,pulse:false,skill:false}));
  const [pad]=useState(()=>({mode:initialMode(),rush:false,light:-1,heavy:-1,x:0,y:0,ax:0,az:0,tap:false,release:false,hitX:50,hitY:50,off:false,aimX:50,aimY:50,angle:0}));
  const [mode,setMode]=useState(pad.mode);
  function selectMode(value:BladeMode){
    clearSword();input.keys.delete('KeyJ');input.keys.delete('KeyK');
    pad.mode=value;setMode(value);
    try{localStorage.setItem(controlKey,value)}catch{/* keep this sortie's choice */}
  }
  const stick=useRef<HTMLDivElement>(null);
  function clearSword(){
    pad.light=pad.heavy=-1;pad.ax=pad.az=0;pad.rush=pad.tap=pad.release=false;
    blade.clearInput();
  }
  function startStrike(e:PointerEvent<HTMLButtonElement>,which:'light'|'heavy'){
    if(pad[which]!==-1||film.current||e.button!==0)return;
    e.currentTarget.setPointerCapture(e.pointerId);pad[which]=e.pointerId;
    if(which==='light')pad.tap=true;
    else{pad.x=e.clientX;pad.y=e.clientY;pad.ax=pad.az=0}
  }
  function finishStrike(e:PointerEvent<HTMLButtonElement>){
    if(e.pointerId===pad.light)pad.light=-1;
    if(e.pointerId===pad.heavy){pad.heavy=-1;pad.release=e.type==='pointerup'}
  }
  const [film]=useState(()=>new Film()),[reel,showReel]=useState<Reel>();
  function stopFilm(){film.stop();showReel(undefined)}
  function playFilm(kind:Reel){
    input.id=-1;input.dx=input.dz=0;
    film.start(kind);showReel(kind);
  }
  function switchTo(next:Phase){
    input.id=-1;input.dx=input.dz=0;input.keys.clear();input.awaken=input.dash=input.pulse=input.skill=false;
    clearSword();
    if(stick.current)stick.current.hidden=true;
    current.current=next;change(next);meter?.pause();
    if(!inspect){
      if(next==='run')audio?.resume();else audio?.mute();
    }
  }
  function camera(){input.mode=views[(views.indexOf(input.mode)+1)%views.length]!}
  useEffect(()=>{
    const el=canvas.current!,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let gone=false,raf=0,last=0,draw=0,stop=0;
    let view:ReturnType<typeof import('./renderer').createView>|undefined;
    let releaseModel:(()=>void)|undefined;
    let face:import('three').Texture|undefined;
    const pause=()=>{if(!inspect&&current.current==='run')switchTo('paused')};
    const lost=()=>switchTo('error');
    function down(e:KeyboardEvent){
      if(film.current&&current.current==='run'){
        if(e.code==='Escape'||e.code==='Space'){
          e.preventDefault();e.stopPropagation();if(!e.repeat)stopFilm();
        }else if(!inspect&&e.code!=='KeyP'&&e.code!=='Enter'){
          e.preventDefault();e.stopPropagation();
          if(/^(Arrow|Key[WASD])/.test(e.code))input.keys.add(e.code);
        }
        if(e.code!=='KeyP')return;
      }
      if(inspect){
        if(e.code==='ArrowLeft'||e.code==='ArrowRight')input.angle+=e.code==='ArrowLeft'?-.12:.12;
        return;
      }
      if(!['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyE','KeyQ','KeyR','KeyJ','KeyK','KeyL','Escape','KeyP','KeyC'].includes(e.code))return;
      e.preventDefault();e.stopPropagation();if(e.repeat)return;
      if(e.code==='Escape'||e.code==='KeyP'){
        if(current.current==='paused')switchTo('run');else pause();return;
      }
      if(current.current!=='run')return;
      input.keys.add(e.code);
      if(e.code==='KeyJ')pad.tap=true;
      if(e.code==='KeyL')pad.rush=true;
      if(e.code==='KeyK')pad.ax=pad.az=0;
      if(e.code==='Space')input.dash=true;
      if(e.code==='KeyE')input.pulse=true;
      if(e.code==='KeyQ')input.skill=true;
      if(e.code==='KeyR')input.awaken=true;
      if(e.code==='KeyC')camera();
    }
    const up=(e:KeyboardEvent)=>{
      if(input.keys.delete(e.code)&&e.code==='KeyK'&&!film.current)pad.release=true;
    };
    const hide=()=>{if(document.hidden)pause()};
    const held=(a:string,b:string)=>Number(input.keys.has(a)||input.keys.has(b));
    function frame(now:number){
      if(gone||!view)return;
      const dt=Math.min(.15,(now-last)/1000);last=now;
      if(current.current==='run'){
        const playing=!!film.current;
        if(playing&&film.advance(dt))showReel(undefined);
        const freeze=Math.min(dt,stop);stop-=freeze;
        const slow=!reduced&&g.time-blade.parry<.24&&blade.counterUntil>g.time?.46:1;
        if(!playing&&!inspect&&dt>freeze){
          meter?.frame(now,el.width,el.height);
          const before=g.time,awakening=blade.awakenedAt;
          const dir=localDirection(input.dx+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),input.dz+held('KeyS','ArrowDown')-held('KeyW','ArrowUp'),view.yaw);
          const aim=localDirection(pad.ax,pad.az,view.yaw);
          const sword={mode:pad.mode,rush:pad.rush,tap:pad.tap,held:pad.light!==-1||input.keys.has('KeyJ'),
            charging:pad.heavy!==-1||input.keys.has('KeyK'),release:pad.release,
            aim:Math.hypot(aim.x,aim.z)>18?Math.atan2(aim.x,aim.z):undefined};
          if(session.step((dt-freeze)*slow,{...dir,sword,dash:input.dash,pulse:input.pulse,skill:input.skill,awaken:input.awaken}))record(session.save);
          pad.rush=pad.tap=pad.release=false;
          if(blade.contact>before&&!reduced){
            stop=blade.impact.heavy?.059:blade.impact.perfect?.042:.023;
            draw=-Infinity;
          }
          input.awaken=input.dash=input.pulse=input.skill=false;
          audio?.tick(g,before);audio?.scene(g.boss?'boss':'field',site);
          if(g.status!=='active')switchTo('result');
          else if(film.trigger(awakening,blade.awakenedAt,reduced||input.mode==='overhead')){
            clearSword();showReel('eclipse');meter?.pause();
          }
        }
        view.render(g,reduced&&inspect?0:now*.001,dt,inspect,4,input.mode,inspect?input.angle:undefined,undefined,undefined,input.zoom,film.current);
        pad.off=false;
        if(!inspect&&blade.focus&&blade.focus.hp>0){
          const mark=view.project(blade.focus);
          pad.off=mark.off;pad.aimX=mark.x;pad.aimY=mark.y;pad.angle=mark.angle;
        }
        if(g.time-blade.contact<.39){
          const mark=view.project(blade.impact);pad.hitX=mark.x;pad.hitY=mark.y;
        }
        if(now-draw>32&&!inspect){draw=now;paint(v=>v+1)}
      }
      raf=requestAnimationFrame(frame);
    }
    async function start(){
      const [{createView,loadPort},{ravenModel},T]=await Promise.all([import('./renderer'),import('./RavenModel'),import('three')]);
      if(gone)return;
      const {loadSeol}=await import('./SeolRig');
      const hero=await loadSeol().catch(()=>undefined);
      releaseModel=hero?.dispose;
      if(gone){releaseModel?.();return}
      el.dataset.avatar=hero?'seol':'legacy';
      face=hero?new T.Texture():await new T.TextureLoader().loadAsync(asset.url);
      if(gone){face.dispose();return}
      face.colorSpace=T.SRGBColorSpace;face.anisotropy=4;
      const images=await loadPort(site);
      if(gone){images.forEach(i=>i.dispose());return}
      const portrait=face;
      view=createView(el,images,reduced,terrain(site),'player',site,crew=>ravenModel(crew,asset,portrait,()=>input.style,blade.duel&&!inspect,hero?.scene));
      switchTo(document.hidden&&!inspect?'paused':'run');last=performance.now();raf=requestAnimationFrame(frame);
    }
    void start().catch(()=>{if(!gone)lost()});
    window.addEventListener('keydown',down,true);window.addEventListener('keyup',up);
    window.addEventListener('blur',pause);document.addEventListener('visibilitychange',hide);
    el.addEventListener('webglcontextlost',lost);
    return ()=>{
      gone=true;cancelAnimationFrame(raf);view?.dispose();face?.dispose();releaseModel?.();
      window.removeEventListener('keydown',down,true);window.removeEventListener('keyup',up);
      window.removeEventListener('blur',pause);document.removeEventListener('visibilitychange',hide);
      el.removeEventListener('webglcontextlost',lost);
    };
  },[session]);
  const reset=()=>{if(stick.current)stick.current.hidden=true;input.id=-1;input.dx=input.dz=0};
  function activate(key:'dash'|'pulse'|'skill'|'awaken'){
    return {
      onPointerDown:(e:PointerEvent<HTMLButtonElement>)=>{if(e.button===0)input[key]=true},
      onClick:(e:{detail:number})=>{if(!e.detail)input[key]=true}
    };
  }
  const active=phase==='run';
  const {level,max,value,goal,remaining}=session.progress;
  const ready=blade.getReadiness(g);
  const seconds=session.secondsLeft;
  const clock=seconds===undefined?'':String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
  const unit=blade.duel?c.nyx:session.mode==='rush'?c.boss:c.wave;
  const awake=blade.awake(g.time),link=blade.followUntil>g.time;
  const warning=blade.duel&&g.time<g.alertUntil&&g.strikes.length&&g.attackName;
  const move=warning==='cross'||warning==='ring'||warning==='pincer'?c.pattern[warning]:'';
  const power=blade.power(g.time),timed=blade.timing(g.time),hit=blade.impact;
  const next=blade.action(g),connected=blade.connected(g.time);
  const incoming=g.strikes.some(s=>s.delay<=.36&&Math.hypot(s.x-g.player.x,s.z-g.player.z)<=s.radius+.4);
  const action=g.time-blade.counterAt<.48?c.counter:g.time-blade.rushAt<.46?c.rushCut:blade.winding?(power===1?c.release:c.charging):g.time-blade.heavyAt<.49?c.heavy:g.time-blade.storm<1?(awake?c.enhanced:c.skill):g.time-blade.crescent<.65?c.follow:
    g.time-blade.parry<.55?c.riposte:g.time-blade.flash<.55?c.draw:'';
  return <div className="rv-field" data-phase={phase} data-clip={reel}>
    <canvas ref={canvas} onPointerDown={e=>{
      if(!active||film.current||input.id!==-1)return;
      if(stick.current&&!inspect){
        const o=stick.current;o.hidden=false;o.style.left=e.clientX+'px';o.style.top=e.clientY+'px';
        o.style.setProperty('--dx','0px');o.style.setProperty('--dy','0px');
      }
      input.id=e.pointerId;input.x=e.clientX;input.y=e.clientY;e.currentTarget.setPointerCapture(e.pointerId);
    }} onPointerMove={e=>{
      if(e.pointerId!==input.id)return;
      if(inspect){input.angle+=(e.clientX-input.x)*.015;input.x=e.clientX}
      else{input.dx=(e.clientX-input.x)/45;input.dz=(e.clientY-input.y)/45;
        const k=31/Math.max(1,Math.hypot(input.dx,input.dz));
        stick.current?.style.setProperty('--dx',k*input.dx+'px');stick.current?.style.setProperty('--dy',k*input.dz+'px');
      }
    }} onPointerUp={e=>{if(e.pointerId===input.id)reset()}} onLostPointerCapture={reset} onPointerCancel={reset}/>
    {active&&reel?<div className="rv-film">
      <strong>{reel==='eclipse'?c.awakened:c.swordReel}</strong>
      <button onClick={stopFilm}>{c.skip}<ChevronRight size={16}/></button>
    </div>:inspect&&active?<><button className="rv-lock" onClick={leave}><ArrowLeft/>{c.back}</button>
      <button className="rv-exit" onClick={()=>{input.zoom=!zoom;setZoom(input.zoom)}}>{zoom?c.full:c.detail}</button>
      <div className="rv-reels">
        <button onClick={()=>playFilm('sword')}><Swords size={16}/>{c.swordReel}</button>
        <button onClick={()=>playFilm('eclipse')}><View size={16}/>{c.eclipseReel}</button>
      </div>
      <div className="rv-showcase"><small>{style===blade.form?c.rotate:c.preview}　/　{c.swords[style]}</small>
        <nav>{forms.map((lv,i)=><button key={lv} aria-pressed={style===i}
          onClick={()=>{input.style=i;preview(i)}}>{c.forms[i]}<span>{c.level}{lv}</span></button>)}</nav>
      </div></>:active&&<>
      {pad.off&&<i aria-hidden="true" className="rv-bearing" style={{left:pad.aimX+'%',top:pad.aimY+'%',transform:'translate(-50%,-50%) rotate('+pad.angle+'rad)'}}/>}
      <div className="rv-compass" hidden={input.id!==-1}/><div ref={stick} hidden className="rv-stick"/>
      {g.time-blade.contact<.37&&<div key={blade.contact} className="rv-damage" data-strong={hit.heavy||hit.perfect}
        style={{left:pad.hitX+'%',top:pad.hitY+'%'}}>{hit.blocked?c.blocked:hit.perfect?c.perfect:''} {hit.damage}</div>}
      <header>
        <div className="rv-status">
          <button className="rv-awake" aria-label={c.awake} title={c.awake+' [R]'} aria-pressed={awake>0}
            disabled={blade.spirit<100||!!awake} {...activate('awaken')} style={{backgroundImage:'url('+asset.url+')'}}>
            <Gauge value={awake?awake*12.5:blade.spirit}/>
            <span>{awake?awake.toFixed(1):blade.spirit===100?c.awake:c.level+blade.level}</span>
          </button>
          <div>
            <b>{c.title}</b><small>{Math.ceil(g.player.hp)} / {g.maxHP}</small>
            <progress value={g.player.hp} max={g.maxHP} aria-label="HP"/>
            <progress value={blade.spirit} max={100} aria-label={c.awake}/>
            <button className="rv-mode" title={c.control} onClick={()=>selectMode(modes[(modes.indexOf(mode)+1)%modes.length]!)}>
              <RefreshCw size={12}/>{c.modes[mode]}
            </button>
          </div>
        </div>
        <div className="rv-vs">
          <b>{unit}　{blade.duel?blade.phase:trial.round}{seconds!==undefined&&(blade.duel?' / 3':' / 12')}</b>
          {seconds!==undefined&&<> <time aria-label={c.timeLeft} className={seconds<=30?'rv-urgent':''}>{clock}</time></>}
          {g.boss&&<progress className="rv-boss" value={g.boss.hp} max={g.bossCapacity} aria-label={unit}/>}
          {(move||blade.shield)&&<em>{move}{move&&blade.shield?'　·　':''}{blade.shield?c.barrier:''}</em>}
        </div>
        <button aria-label={c.camera} onClick={camera}><View size={20}/></button>
        <button aria-label={c.pause} onClick={()=>switchTo('paused')}><Pause size={20}/></button>
      </header>
      {perf&&<small className="rv-meter">{perf.fps.toFixed(1)} FPS · P95 {perf.p95.toFixed(1)} ms</small>}
      <aside className="rv-chain">
        {blade.hits>1&&<b key={blade.lastHit}>{blade.hits}<i>{c.hits}</i></b>}
        {connected>0&&<div className="rv-beats" data-ready={connected===5} role="meter" aria-label={c.combo} aria-valuemin={0} aria-valuemax={5} aria-valuenow={connected}>
          {[1,2,3,4,5].map(n=><i key={n} data-lit={n<=connected}/>)}
        </div>}
        {action&&<strong>{action}</strong>}
        {session.gained>0&&<small>+{session.gained} {c.xp}{level>blade.level&&<>　{c.level}{level}</>}</small>}
      </aside>
      {g.time<4&&input.id===-1&&!blade.winding&&!blade.hits&&<div className="rv-hint">{c.tips[mode]}</div>}
      <footer data-hand="true">
        <button className="rv-rush" disabled={!ready.rush} aria-label={c.rushCut} title={c.rushCut+' [L]'}
          onPointerDown={e=>{if(e.button===0)pad.rush=true}} onClick={e=>{if(!e.detail)pad.rush=true}}>
          <Rune name="rush"/><Gauge value={(1-blade.rushRemaining(g.time)/rushCooldown)*100}/>
          {!!blade.rushRemaining(g.time)&&<b>{blade.rushRemaining(g.time).toFixed(1)}</b>}
          <span>{c.rushCut}</span>
        </button>
        <button className="rv-cut" aria-label={next?c[next]:c.cut} title={c.cut+' [J]'} data-timed={timed} data-next={next}
          data-active={pad.light!==-1||input.keys.has('KeyJ')}
          onPointerDown={e=>startStrike(e,'light')} onPointerUp={finishStrike} onLostPointerCapture={finishStrike} onPointerCancel={finishStrike}
          onClick={e=>{if(!e.detail)pad.tap=true}}>
          <Rune name={next??'cut'}/>
          {next&&<Gauge value={blade.opportunity(g.time)*100}/>}
          <span>{next?c[next]:blade.closing?c.seek:c.cut}</span>
        </button>
        <button className="rv-charge" aria-label={c.heavy} title={c.heavy+' [K]'} data-full={power===1}
          onPointerDown={e=>startStrike(e,'heavy')} onPointerMove={e=>{if(e.pointerId===pad.heavy){pad.ax=e.clientX-pad.x;pad.az=e.clientY-pad.y}}}
          onPointerUp={finishStrike} onPointerCancel={finishStrike} onLostPointerCapture={finishStrike}
          onClick={e=>{if(!e.detail)pad.release=true}}>
          <Rune name="charge"/><Gauge value={power*100}/>
          <span>{power===1?c.release:c.heavy}</span>
        </button>
        <button className="rv-dash" data-alert={incoming} disabled={!blade.canEvade(g)} {...activate('dash')} aria-label={c.dash} title={c.dash+' [Space]'}>
          <Rune name="dash"/><Gauge value={(1-g.dash/g.dodgePeriod)*100}/>
          <i data-one={!g.dash} data-two={blade.reserve(g.time)}/>
          <span>{c.dash}</span>
        </button>
        <button className="rv-pulse" data-full={link&&ready.draw} disabled={!ready.draw} {...activate('pulse')} aria-label={link?c.follow:c.draw} title={c.draw+' [E]'}>
          <Rune name={link?'follow':'pulse'}/><Gauge value={link?100:g.charge}/>
          <span>{link?c.follow:c.draw}</span>
        </button>
        <button className="rv-skill" data-full={ready.skill} disabled={!ready.skill} {...activate('skill')} aria-label={awake?c.enhanced:c.skill} title={c.skill+' [Q]'}>
          <Rune name="skill"/><Gauge value={g.skill}/><span>{awake?c.enhanced:c.skill}</span>
        </button>
      </footer>
    </>}
    {!active&&<div className="rv-sheet"><section>
      <small>{c.code}　/　{locationName(site)}</small>
      <h2>{phase==='result'?c[g.status]:phase==='paused'?c.pause:c[phase]}</h2>
      {(phase==='result'||phase==='paused')&&<>
        <div className="rv-report">
          <strong>{blade.duel?trial.completed+c.duelCount:trial.completed+' '+unit}　·　{g.kills} {c.kills}　·　+{session.gained} {c.xp}</strong>
          <div className="rv-line"><b>{c.level}{blade.level}{level>blade.level&&<> → {c.level}{level}</>}</b>
            <span>{max?c.max:c.toNext+' '+remaining+' '+c.xp}</span></div>
          <progress max={goal} value={value}/>
          {level>blade.level&&<b>{c.next}　{c.power} {Number(bladePower(level).toFixed(2))}　·　HP +{(level-blade.level)*3}</b>}
        </div>
        {phase==='paused'&&<>
          <div className="rv-modes" role="group" aria-label={c.control}>
            {modes.map(m=><button key={m} aria-pressed={mode===m} onClick={()=>selectMode(m)}>{c.modes[m]}</button>)}
          </div>
          <p>{c.tips[mode]}<br/>{c.linkHelp}<br/>{c.rules}<br/>{c.guide}</p>
        </>}
        <p>{failed?c.unsaved:c.save}</p>
      </>}
      {phase==='result'&&<button className="rv-primary" onClick={retry}>{c.again}</button>}
      {phase==='paused'&&<button className="rv-primary" onClick={()=>switchTo('run')}>{c.go}</button>}
      <button onClick={leave}>{phase==='paused'&&!failed?c.end:c.return}</button>
    </section></div>}
  </div>;
}

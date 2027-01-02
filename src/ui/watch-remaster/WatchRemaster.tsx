import {eventPack} from './RavenEvent';
import eventText from '../../../content/localization/watch-raven-ko.json';
import {FrameMeter} from './FrameMeter';
import strategyText from '../../../content/localization/watch-strategy-ko.json';
import {Call,Playback,statusHint} from './Strategy';
import {Replay} from './Replay';
import {commander,Trials,TrialHud,TrialReport} from './Trials';
import trialText from '../../../content/localization/watch-trials-ko.json';
import {deployed,awakened} from '../../engine/watch-career';
import type {Dispatch} from '../../engine/watch-trials';
import {Locker} from './Locker';
import {useCareer,keyFor,recordKey} from './careerStore';
import careerText from '../../../content/localization/watch-career-ko.json';
import {RadioHud,Transmission} from './Tactics';
import type {Assignment} from '../../engine/watch-tactics';
import tac from '../../../content/localization/watch-tactics-ko.json';
import {afterCut,finishMs,reportMs,BossReveals,revealMs} from './BattleDirection';
import sortie from '../../../content/localization/watch-sortie-ko.json';
import {pickupRadius,supplyHold} from '../../engine/watch-sortie';
import {CounterHud,CounterReport,recordCircuits} from './Counter';
import counterText from '../../../content/localization/watch-counter-ko.json';
import {missionId,missions,nextMission,type Tour,terrain,readTour,recordTour,isOuter,type Mission as MissionId} from '../../engine/watch-route';
import {RouteBoard,info,panelName} from './RouteBoard';
import story from '../../../content/localization/watch-route-ko.json';
import {localDirection,restoreView,nextView} from './camera';
import {computeJoystickMove,joystickRadius} from './joystick';
import {Camera,Rotate3D} from 'lucide-react';
import lens from '../../../content/localization/watch-field-ko.json';
import {Shift,journal,saveShift,type Weapon} from '../../engine/watch-shift';
import routeCopy from '../../../content/localization/watch-expedition-ko.json';
import {shiftJournalKey,milestoneState} from '../../engine/watch-expedition';
import {ShiftBrief,ShiftDraft,ShiftHud,ShiftReport,expeditionAction,sortieMessage} from './LastShift';
import shiftText from '../../../content/localization/watch-shift-ko.json';
import l from '../../../content/localization/watch-legacy-ko.json';
import {Archive,Report} from './Legacy';
import {readLegacy,settle,type Legacy} from '../../engine/watch-legacy';
import {lazy,Suspense,useEffect,useRef,useState,type PointerEvent} from 'react';
import {ArrowRight,ArrowLeft,AudioLines,ChevronRight,Cross,Pause,Shield,VolumeX,Zap} from 'lucide-react';
import {WestGate,gate,type Point} from '../../engine/watch-remaster';
import copy from '../../../content/localization/watch-remaster-ko.json';
import './watch.css';
import './operations.css';
import '../watch-landscape-clearance.css';
import {Crew,CrewButton} from './Crew';
import levels from '../../../content/localization/survivors-challenge-ko.json';
import {readLoadout,type Loadout,readRecords,saveClear,type Gear} from '../../engine/watch-campaign';
import {Soundtrack,loadMix,saveMix,type Scene} from './score';
import {Badges,Draft,MixPanel} from './Operations';

type Mode='replay'|'trials'|'locker'|'radio'|'hq'|'crew'|'loading'|'menu'|'draft'|'brief'|'arrival'|'finish'|'run'|'paused'|'result'|'error';
type View=ReturnType<typeof import('./renderer').createView>;
const readBest=()=>{try{return Number(localStorage.getItem(recordKey))||0}catch{return 0}};
function format(n:number){return String(n).padStart(2,'0')}
const selectionKey='psi.watch.remaster.crew.v1';
function loadSelection(){
  try{return readLoadout(JSON.parse(localStorage.getItem(selectionKey)??'{}'))}
  catch{return readLoadout(null)}
}
function loadRecords(campaignKey:string){
  try{return readRecords(JSON.parse(localStorage.getItem(campaignKey)??'{}'))}
  catch{return {}}
}
function musicFor(mode:Mode,g:WestGate):Scene{
  if(mode==='replay'||mode==='paused'||mode==='error'||mode==='loading')return 'paused';
  if(mode==='result')return g.status==='clear'?'clear':'loss';
  if(mode==='draft'||mode==='radio')return 'draft';
  if(mode==='arrival'||mode==='finish')return 'boss';
  if(mode!=='run')return 'brief';
  if(g.boss)return 'boss';
  if(g.objective==='exit')return 'escape';
  return g.wave>0||g.hazardActive?'threat':'field';
}
type Props={muted:boolean;close:()=>void};
const Raven=lazy(()=>import('./Raven'));
export function WatchRemaster(props:Props){
  const [raven,enter]=useState(()=>typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('raven')==='1');
  function back(){
    const url=new URL(location.href);
    if(url.searchParams.has('raven')){
      url.searchParams.delete('raven');history.replaceState(history.state,'',url);
    }
    if(eventPack)enter(false);else props.close();
  }
  if(raven)return <Suspense fallback={null}><Raven {...props} close={back}/></Suspense>;
  return <PublicWatch {...props} openRaven={eventPack?()=>enter(true):undefined}/>;
}
type WatchProps=Props&{openRaven?:(()=>void)};
function PublicWatch(props:WatchProps){
  const career=useCareer();
  const [loadout,setLoadout]=useState(loadSelection);
  const [id,setId]=useState<MissionId>(()=>{
    try{return missionId(localStorage.getItem('psi.watch.route'))}catch{return 'harbor'}
  });
  const [enabled,setEnabled]=useState(()=>{try{return localStorage.getItem('psi.watch.remaster.quiet')!=='1'}catch{return true}});
  return <Mission {...props} career={career} key={[id,loadout.operator,loadout.difficulty].join('/')} loadout={loadout}
    configure={next=>{
      setLoadout(next);
      try{localStorage.setItem(selectionKey,JSON.stringify(next))}catch{/* session only */}
    }} id={id} select={next=>{
      setId(next);
      try{localStorage.setItem('psi.watch.route',next)}catch{/* session only */}
    }} enabled={enabled} setEnabled={v=>{
    setEnabled(v);try{localStorage.setItem('psi.watch.remaster.quiet',v?'0':'1')}catch{/* session only */}
  }}/>;
}
function Mission({career,muted,close,id,select,enabled,setEnabled,loadout,configure,openRaven}:WatchProps&{career:ReturnType<typeof useCareer>;loadout:Loadout;configure:(next:Loadout)=>void;id:MissionId;select:(id:MissionId)=>void;enabled:boolean;setEnabled:(v:boolean)=>void}){
  const site=terrain(id);
  const dialog=useRef<HTMLDialogElement>(null),canvas=useRef<HTMLCanvasElement>(null);
  const campaignKey=keyFor(loadout.difficulty);
  const shiftKey=shiftJournalKey(campaignKey,id);
  const tourKey=campaignKey+'.tour.v1',classicKey=campaignKey+'.districts.v1';
  const loadTour=(key:string):Tour=>{
    try{return readTour(JSON.parse(localStorage.getItem(key)??'{}'))}catch{return {}}
  };
  const [tour,setTour]=useState(()=>{
    const saved=loadTour(tourKey);
    // Pre-tour journals were written only on a completed defense.
    for(const k of missions){
      if(saved[k])continue;
      try{
        const best=journal(JSON.parse(localStorage.getItem(shiftJournalKey(campaignKey,k))??'{}')).best;
        if(best)saved[k]={best,stars:1,clears:1};
      }catch{/* Isolate a damaged journal to its own mission. */}
    }
    return saved;
  });
  const [short,setShort]=useState(()=>loadTour(classicKey));
  const runs=useRef({tour,short});
  function saveRun(g:WestGate){
    const key=g.shift?'tour':'short',completed=recordTour(runs.current[key],g);
    runs.current[key]=completed;
    if(g.shift)setTour(completed);else setShort(completed);
    try{localStorage.setItem(g.shift?tourKey:classicKey,JSON.stringify(completed))}catch{setFailed(true)}
  }
  const [log,setLog]=useState(()=>{
    try{return journal(JSON.parse(localStorage.getItem(shiftKey)??'{}'))}catch{return journal()}
  });
  const recentLog=useRef(log);
  const [starter,setStarter]=useState<Weapon>();
  const ledger=campaignKey+'.legacy.v1';
  const [book,setBook]=useState(()=>{
    try{return readLegacy(JSON.parse(localStorage.getItem(ledger)??'{}'))}catch{return readLegacy()}
  });
  const [failed,setFailed]=useState(false);
  function saveBook(next:Legacy){
    setBook(next);
    try{localStorage.setItem(ledger,JSON.stringify(next))}catch{setFailed(true)}
  }
  const [records,setRecords]=useState(()=>loadRecords(campaignKey));
  const latest=useRef(records);
  const allowed=useRef(enabled&&!muted);
  const [game]=useState(()=>({current:new WestGate(site,1,records,loadout,book,false,undefined,id,deployed(career.current(),loadout.operator))}));
  const [viewMode,setViewMode]=useState(restoreView);
  const camera=useRef(viewMode);
  const [inspect,setInspect]=useState(false),angle=useRef<number|undefined>(undefined);
  function rotateView(){
    camera.current=nextView(camera.current);setViewMode(camera.current);
  }
  function examine(on:boolean){
    angle.current=on?.28:undefined;setInspect(on);
  }
  const [mix,setMix]=useState(loadMix);
  const [mixOpen,setMixOpen]=useState(false);
  const openRef=useRef(false);
  const wasPlaying=useRef(false);
  const view=useRef<View|null>(null);
  const audio=useRef<Soundtrack|null>(null);
  const [mode,setMode]=useState<Mode>('loading'),current=useRef<Mode>('loading');
  const [,paint]=useState(0);
  const [legacy]=useState(readBest);
  const best=isOuter(id)?short[id]?.best??0:Math.max(records[site]?.best??0,site==='harbor'&&loadout.difficulty==='standard'?legacy:0);
  const keys=useRef(new Set<string>()),input=useRef({x:0,z:0,dash:false,pulse:false,skill:false,repair:false,call:false});
  const joy=useRef({id:-1,x:0,y:0,tx:0,ty:0,r:48});
  const [meter]=useState(()=>typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('perf')==='1'?new FrameMeter():undefined);
  const perf=meter?.reading;
  const [replay]=useState(()=>({current:new Replay()}));
  const reportAt=useRef(0);
  const previous=useRef<'result'|'brief'>('brief');
  function leaveLocker(){
    if(previous.current==='result')switchMode('result');
    else choose(id);
  }
  function skipCut(pause=false){
    if(current.current==='arrival'||current.current==='finish')switchMode(afterCut(game.current,pause));
  }
  function switchMode(next:Mode){
    if(next!=='run')meter?.pause();
    if(next==='result')reportAt.current=performance.now();
    if(angle.current!==undefined)examine(false);
    keys.current.clear();joy.current.id=-1;joy.current.tx=joy.current.ty=0;
    input.current={x:0,z:0,dash:false,pulse:false,skill:false,repair:false,call:false};
    current.current=next;setMode(next);audio.current?.scene(musicFor(next,game.current),id);
  }
  function reply(choice:Assignment|'pass'){
    if(current.current!=='radio')return;
    game.current.tactics.respond(game.current,choice);
    switchMode('run');
  }
  function openRadio(){
    if(current.current==='run'&&game.current.tactics.state==='offer')switchMode('radio');
  }
  function unlock(force=false){
    if(muted||(!force&&!enabled)||!window.AudioContext)return;
    try{
      audio.current??=new Soundtrack(mix);
      audio.current.scene(musicFor(current.current,game.current),id);
      audio.current.resume();
    }catch{/* Keep gameplay available if this device has no audio context. */}
  }
  function mixer(open:boolean){
    if(open){
      wasPlaying.current=current.current==='run';
      if(wasPlaying.current)switchMode('paused');
      unlock();
      if(current.current==='paused')audio.current?.scene('draft',id);
    }else if(wasPlaying.current)switchMode('run');
    else audio.current?.scene(musicFor(current.current,game.current),id);
    openRef.current=open;setMixOpen(open);
  }
  function start(finale=false,long=false,dispatch?:Dispatch){
    const retry=current.current==="result"&&game.current.status!=="clear";
    meter?.reset();
    replay.current=new Replay();
    const seed=dispatch?.week??Math.floor(Math.random()*1000000);
    game.current=new WestGate(site,seed,records,loadout,book,finale,long?new Shift(seed,starter):undefined,id,deployed(career.current(),loadout.operator),dispatch);unlock();switchMode('run');
    if(allowed.current)audio.current?.radio.begin(retry);
  }
  function pick(item:Gear){
    const g=game.current;
    const special=g.shift?.special;
    if(g.equip(item)){
        try{recordCircuits(g)}catch{setFailed(true)}
      switchMode('run');
      if((special||g.combo)&&allowed.current)audio.current?.radio.say('EVOLUTION',2);
    }
  }
  function choose(target:MissionId){
    if(id===target){game.current=new WestGate(site,1,latest.current,loadout,book,false,undefined,id,deployed(career.current(),loadout.operator));switchMode('brief')}
    else select(target);
  }
  useEffect(()=>{
    allowed.current=enabled&&!muted;
    if(!allowed.current)audio.current?.mute();
  },[muted,enabled]);
  useEffect(()=>{
    const box=dialog.current!,el=canvas.current!;
    box.showModal();
    let disposed=false,raf=0,last=performance.now(),clock=0,drawAt=0,resized=false;
    const resize=new ResizeObserver(()=>{resized=true});
    resize.observe(el);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reveals=new BossReveals();
    let revealStart=0;
    let finishElapsed=0,origin:Point={x:0,z:0},reportDone=false;
    const pause=()=>{if(current.current==='run')switchMode('paused');else skipCut(true)};
    const hide=()=>{
      if(document.hidden){pause();audio.current?.mute()}
      else if(allowed.current)audio.current?.resume();
    };
    const lost=()=>switchMode('error');
    function down(e:KeyboardEvent){
      if(openRef.current)return;
      if(current.current==='replay'){
        if(e.code==='Escape'){e.preventDefault();if(!e.repeat)switchMode('result')}
        return;
      }
      // Repeated native dialog cancellations can become non-cancelable in Chromium.
      if(e.code==='Escape'&&['locker','trials','menu','crew','hq','draft'].includes(current.current)){
        e.preventDefault();e.stopPropagation();
        if(e.repeat||current.current==='draft')return;
        if(current.current==='locker')leaveLocker();else choose(id);
        return;
      }
      if(current.current==='arrival'||current.current==='finish'){
        if(['Escape','Space','Enter','KeyP'].includes(e.code)){
          e.preventDefault();e.stopPropagation();
          if(!e.repeat)skipCut(e.code==='KeyP');
        }
        return;
      }
      if(angle.current!==undefined){
        if(e.code==='Escape'){e.preventDefault();examine(false)}
        else if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();angle.current+=e.code==='ArrowLeft'?-.28:.28}
        return;
      }
      if(current.current==='run'&&e.code==='KeyC'&&!e.repeat){e.preventDefault();rotateView();return}
      if(current.current==='radio'){
        if(['1','2','Escape'].includes(e.key)){
          e.preventDefault();e.stopPropagation();
          if(!e.repeat)reply(e.key==='1'?'secure':e.key==='2'?'intercept':'pass');
        }
        return;
      }
      if(current.current==='run'&&e.code==='KeyR'&&!e.repeat){e.preventDefault();openRadio();return}
      if(current.current==='draft'){
        const option=game.current.choices[Number(e.key)-1];
        if(option&&!e.repeat){e.preventDefault();pick(option)}
        return;
      }
      if(current.current==='paused'&&(e.code==='Escape'||e.code==='KeyP')){
        e.preventDefault();if(!e.repeat)switchMode('run');return;
      }
      if(current.current!=='run')return;
      if(['Escape','KeyP','Space','ShiftLeft','ShiftRight','KeyQ','KeyE','KeyF','KeyV','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
        e.preventDefault();e.stopPropagation();
        if(e.repeat)return;
        keys.current.add(e.code);
        if(e.code==='Escape'||e.code==='KeyP')pause();
        if(e.code==='Space'||e.code.startsWith('Shift'))input.current.dash=true;
        if(e.code==='KeyQ')input.current.skill=true;
        if(e.code==='KeyE')input.current.pulse=true;
        if(e.code==='KeyV')input.current.call=true;
        if(e.code==='KeyF')input.current.repair=true;
      }
    }
    function up(e:KeyboardEvent){keys.current.delete(e.code)}
    function frame(now:number){
      if(disposed||!view.current||current.current==='error')return;
      const dt=Math.min(.15,Math.max(0,(now-last)/1000));last=now;
      const g=game.current;
      if(current.current==='run'&&reveals.begin(g,reduced)){
        revealStart=now;switchMode('arrival');
      }
      const m=current.current;
      if(meter){
        if(m==='run'&&!document.hidden)meter.frame(now,el.width,el.height);
        else meter.pause();
      }
      if(m==='finish'){
        // Bound the visual step so compiling the cut's first frame on a slow
        // GPU cannot skip the entire collapse. Never spend simulation time here.
        const progress=finishElapsed/finishMs;
        finishElapsed+=dt*1000;
        if(progress>=1)skipCut();
        else{
          clock+=dt*.32;
          view.current.render(g,clock,dt,false,g.time,camera.current,undefined,undefined,{kind:'finish',origin,progress});
        }
        raf=requestAnimationFrame(frame);
        return;
      }
      if(m==='replay'){
        const reel=replay.current,sample=reel.advance(dt);
        reportDone=false;
        view.current.render(sample,sample.time,reel.playing?dt:0,false,10,camera.current);
        if(now-drawAt>33){drawAt=now;paint(n=>n+1)}
        raf=requestAnimationFrame(frame);return;
      }
      if(m==='result'){
        const progress=reduced?1:Math.min(1,Math.max(0,(now-reportAt.current)/reportMs));
        if(resized||(!reportDone&&(now-drawAt>=33||progress===1))){
          drawAt=now;resized=false;reportDone=progress===1;
          view.current.render(g,progress*2.9,dt,false,g.time,camera.current,undefined,undefined,{kind:'report',progress});
        }
        raf=requestAnimationFrame(frame);
        return;
      }
      reportDone=false;
      if(m==='arrival'){
        const progress=Math.min(1,(now-revealStart)/revealMs);
        clock+=dt;
        view.current.render(g,clock,dt,false,g.time,camera.current,undefined,progress);
        if(progress===1)switchMode('run');
        raf=requestAnimationFrame(frame);
        return;
      }
      if(m==='run'||m==='brief')clock+=dt;
      if(m==='run'){
        const held=(...codes:string[])=>Number(codes.some(k=>keys.current.has(k)));
        const u=input.current,before=g.time;
        const motion=localDirection(u.x+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),u.z+held('KeyS','ArrowDown')-held('KeyW','ArrowUp'),view.current.yaw);
        const focus=!reduced&&g.effects.some(e=>(e.kind==='perfect'||e.kind==='return')&&g.time-e.time<.15);
        g.step(focus?dt*.45:dt,{...motion,dash:u.dash,pulse:u.pulse,skill:u.skill,repair:u.repair,call:u.call});
        replay.current.record(g);
        u.call=u.skill=u.dash=u.pulse=u.repair=false;
        audio.current?.tick(g,before);
        if(!g.choices.length&&g.status==='active')audio.current?.scene(musicFor('run',g),id);
        if(g.status!=='active'){
          career.finish(g);
          if(!g.trial&&g.status==='clear'&&(g.shift||isOuter(id)))saveRun(g);
          if(g.status==='clear'&&g.shift){
            const updated=saveShift(recentLog.current,g);
            recentLog.current=updated;setLog(updated);
            try{localStorage.setItem(shiftKey,JSON.stringify(updated))}catch{setFailed(true)}
          }else if(!g.trial&&g.status==='clear'&&isOuter(id)){
            if(g.finale&&g.stars===3)saveBook({...g.book,ending:true});
          }else if(!g.trial&&g.status==='clear'){
            const updated=saveClear(latest.current,site,g.stars,g.score);
            latest.current=updated;
            setRecords(updated);saveBook(settle(g.book,g));
            try{
              localStorage.setItem(campaignKey,JSON.stringify(updated));
              if(site==='harbor'&&loadout.difficulty==='standard'&&g.score>readBest())localStorage.setItem(recordKey,String(g.score));
            }catch{setFailed(true)}
          }
        }
        const kill=g.effects.find(e=>e.kind==='finish'&&e.time>before);
        if(kill&&!reduced&&(g.status==='active'||g.status==='clear')){
          origin=kill;finishElapsed=0;switchMode('finish');
          raf=requestAnimationFrame(frame);
          return;
        }
        if(g.status!=='active')switchMode('result');
        else if(g.choices.length)switchMode('draft');
      }
      if(m==='brief'||m==='run'||resized){
        resized=false;
        view.current.render(g,clock,m==='run'||m==='brief'?dt:0,m==='brief',g.time,camera.current,angle.current);
        if(now-drawAt>33){drawAt=now;if(m==='run')paint(n=>n+1)}
      }
      raf=requestAnimationFrame(frame);
    }
    el.addEventListener('webglcontextlost',lost);
    window.addEventListener('blur',pause);
    document.addEventListener('visibilitychange',hide);
    window.addEventListener('keydown',down,true);
    window.addEventListener('keyup',up,true);
    void import('./renderer').then(async mod=>{
      if(disposed)return;
      const images=await mod.loadPort(id);
      if(disposed){images.forEach(tex=>tex.dispose());return}
      view.current=mod.createView(el,images,reduced,site,loadout.operator,id);
      view.current.render(game.current,0,.1,true,0);
      switchMode('brief');
      if(navigator.userActivation?.hasBeenActive&&allowed.current&&!document.hidden)unlock();
      raf=requestAnimationFrame(frame);
    }).catch(err=>{if(!disposed){console.error(err);lost()}});
    return ()=>{
      disposed=true;cancelAnimationFrame(raf);resize.disconnect();
      window.removeEventListener('keydown',down,true);window.removeEventListener('keyup',up,true);
      window.removeEventListener('blur',pause);document.removeEventListener('visibilitychange',hide);
      el.removeEventListener('webglcontextlost',lost);
      view.current?.dispose();view.current=null;
      void audio.current?.close();audio.current=null;
      box.close();
    };
  },[]);
  const move=(e:PointerEvent<HTMLCanvasElement>)=>{
    if(joy.current.id!==e.pointerId)return;
    if(angle.current!==undefined){angle.current+=(e.clientX-joy.current.x)*.017;joy.current.x=e.clientX;return}
    const next=computeJoystickMove(joy.current.x,joy.current.y,e.clientX,e.clientY,Math.min(window.innerWidth,window.innerHeight));
    joy.current.x=next.originX;
    joy.current.y=next.originY;
    joy.current.tx=next.thumbX;
    joy.current.ty=next.thumbY;
    joy.current.r=next.maxRadius;
    input.current.x=next.inputX;
    input.current.z=next.inputZ;
  };
  const end=(e:PointerEvent<HTMLCanvasElement>)=>{
    if(e.pointerId===joy.current.id){joy.current.id=-1;joy.current.tx=joy.current.ty=0;input.current.x=input.current.z=0}
  };
  const g=game.current,left=g.trial?.format==='survival'?Math.floor(g.time):Math.max(0,Math.ceil(g.limit-g.time));
  const skill=awakened(g.pilot)?trialText.skills[g.operator][0]:l.skill[g.operator][0];
  const title=career.profile.service.title;
  const seal=g.trial?.seal,mark=seal&&view.current?.project(seal);
  const active=mode==='run';
  const op=g.operation,pad=op.pad,action=op.action;
  const data=info(id),next=nextMission(id),blocked=g.jammedChannel;
  const linked=g.machinery&&g.switched;
  const warning=g.machinery?.front&&!linked?data.danger+' '+(g.machinery.front.until-g.time).toFixed(1):'';
  const trick=[data.device,data.effect],tip=pad?(pad.step?lens.second:lens[op.rule.trigger]):'';
  const bonus=(g.expedition?routeCopy.bonus+' · ':'')+trick[0];
  const orders=g.shift?.sorties,job=orders?.active;
  const busy=g.showWorker||g.showPanel||warning||g.shift?.mark||g.effects.some(e=>e.kind==='rescue'||e.kind==='switch');
  const ammo=orders?.salvos;
  const fieldHint=pad?bonus+' · '+tip:action?trick[1]:undefined;
  const advice=statusHint(g)??(g.trial&&g.boss&&g.attackName&&g.time<g.alertUntil?copy.moves[g.attackName]:(busy?sortieMessage(g):undefined)??(job?sortie.hint[job.kind]:fieldHint));
  const side:{point:Point;label:string;hint?:string}[]=[];
  const route=g.expedition, checkpoint=route?.active;
  const guide=checkpoint&&milestoneState(checkpoint,g.player,g.time);
  if(checkpoint&&guide&&route){
    const name=routeCopy.sites[route.site].steps[route.index];
    const hint=guide.inside?(guide.opensIn?routeCopy.arrived+' · ':'')+expeditionAction(g):
      routeCopy.distance.replace('{n}',guide.distance.toFixed(1));
    side.push({point:checkpoint,label:routeCopy.required+' '+(route.index+1)+'/'+route.steps.length+' · '+name,hint});
  }
  if(pad)side.push({point:pad,label:bonus+' '+Math.ceil(pad.until-g.time)+lens.time});
  if(g.shift?.canCall(g))side.push({point:g.shift.callPoint,label:shiftText.summon});
  const core=g.shift?.arsenal.cores[0];
  if(core&&!g.shift?.raider)side.push({point:core,label:shiftText.core+' '+Math.ceil(core.until-g.time)+'s'});
  if(g.shift?.raider)side.push({point:g.shift.raider,label:shiftText.raider});
  if(g.shift&&g.rescue==='escort')side.push({point:gate,label:shiftText.north});
  if(g.trace)side.push({point:g.beacon,label:l.record});
  if(g.showWorker&&g.rescue==='waiting')side.push({point:g.worker,label:copy.rescue});
  if(g.showPanel)side.push({point:g.panel,label:panelName(g)});
  const order=g.shields?copy.protectors+' ×'+g.shields:
    g.boss&&g.attackName&&g.time<g.alertUntil?copy.moves[g.attackName]:
    g.weak>0&&g.boss?copy.weak:g.hazardActive?copy.sites[site][3]:
    g.rescue==='escort'&&g.objective!=='exit'?copy.escort:
    g.objective==='sweep'?(g.wave===1&&g.rescue==='waiting'?copy.rescueHint:g.showPanel?copy.panelHint:g.intense?copy.waveHint:copy.sweep):g.strategy.rage?strategyText.rage:g.secondPhase?copy.phase:copy[g.objective].replace('{time}',String(g.relayTime));
  const recent=g.effects.find(e=>e.kind==='aid'||e.kind==='power');
  return <dialog className="wr" aria-label={copy.entry} ref={dialog} data-mode={mode} data-clear={g.status==='clear'} data-shift={!!g.shift}
    onCancel={e=>{e.preventDefault();if(mode==='replay')switchMode('result');else if(mode==='locker')leaveLocker();else if(mode==='radio')reply('pass');else if(mixOpen)mixer(false);else if(inspect)examine(false);else if(mode==='arrival'||mode==='finish')skipCut();else if(active)switchMode('paused');else if(mode==='trials'||mode==='menu'||mode==='crew'||mode==='hq')choose(id);else if(mode!=='paused'&&mode!=='draft')close()}}>
    <canvas ref={canvas} aria-label={copy.controller} onPointerDown={e=>{
      if((!active&&!inspect)||joy.current.id!==-1)return;
      const r=joystickRadius(Math.min(window.innerWidth,window.innerHeight));
      joy.current={id:e.pointerId,x:e.clientX,y:e.clientY,tx:0,ty:0,r};
      try{e.currentTarget.setPointerCapture(e.pointerId)}catch{/* ignore synthetic or canceled pointers */}
    }} onPointerMove={move} onLostPointerCapture={end} onPointerCancel={end} onPointerUp={end}/>
    {!inspect&&<div className="wr-shade"/>}
    {perf&&(mode==='run'||mode==='paused')&&<div className="wr-perf" aria-live="off">
      {perf.fps.toFixed(1)} FPS · P95 {perf.p95.toFixed(1)} ms<br/>
      {perf.width}×{perf.height} · n={perf.count}
    </div>}
    {mode==='brief'&&!inspect&&<div className="wr-cinematic-backdrop" aria-hidden="true"/>}
    {inspect&&<div className="wf-inspect"><b>{copy.crew[loadout.operator][0]}</b><small>{lens.drag}</small></div>}
    {mode==='replay'&&<Playback reel={replay.current} close={()=>switchMode('result')} redraw={()=>paint(n=>n+1)}/>}
    {mode==='result'&&!mixOpen&&(replay.current.duration>0?
      <button className="wr-report-label ws-play" onClick={()=>{
        replay.current.seek(0);replay.current.playing=true;switchMode('replay');
      }}>▶　{strategyText.replay}</button>:<div className="wr-report-label">{data.code}　/　{lens.report}</div>)}
    {mode==='arrival'||mode==='finish'?<div className="wr-arrival">
      <div role="status"><small>{data.code}　/　{mode==='finish'?lens.eliminated:lens.incoming}</small>
        <strong>{g.shift&&!g.shift.final?shiftText.mid:commander(g)}</strong></div>
      <button type="button" onClick={()=>skipCut()}>{lens.skip}<ChevronRight size={16}/></button>
    </div>:mode==='radio'||mode==='locker'||mode==='trials'||mode==='replay'?null:<header>
      {active?<div className="wr-hp"><Shield size={18}/><b>{g.player.hp}</b>
        <progress aria-label={copy.health} value={g.player.hp} max={g.maxHP}/>
      </div>:<button type="button" onClick={()=>inspect?examine(false):mode==='menu'||mode==='crew'||mode==='hq'?choose(id):close()}><ArrowLeft size={19}/>{copy.leave}</button>}
      {active&&<time aria-label={copy.clock}>{format(Math.floor(left/60))}:{format(left%60)}</time>}
      <div>
        {openRaven&&!inspect&&(mode==='brief'||mode==='crew')&&<button type="button" className="wr-raven-event" onClick={openRaven}>
          <span>{eventText.event}</span>{eventText.title}<ChevronRight size={15}/>
        </button>}
        {active&&<button className="wf-camera" aria-label={lens.camera+' · '+lens[viewMode]} title={lens.cycle} onClick={rotateView}><Camera size={17}/><span className="wf-camera-label">{lens[viewMode]}</span></button>}
        {!inspect&&mode==='result'&&<button className="lc-open" onClick={()=>{
          previous.current=mode;switchMode('locker');
        }}>{careerText.locker}</button>}
        {mode==='brief'&&inspect&&<button className="wf-inspect-button" aria-label={lens.inspect} aria-pressed={inspect} onClick={()=>examine(false)}><Rotate3D size={18}/>{lens.return}</button>}
        {!inspect&&mode==='result'&&<button className="wl-open" onClick={()=>switchMode('hq')}>{l.hub} · {book.team.length}/6</button>}
        {!muted&&(mode!=='brief'||inspect)&&<button aria-label={copy.mix} aria-expanded={mixOpen} onClick={()=>mixer(!mixOpen)}>
          {enabled?<AudioLines size={18}/>:<VolumeX size={18}/>}</button>}
        {active&&<button aria-label={copy.pause} onClick={()=>switchMode('paused')}><Pause size={18}/></button>}
      </div>
    </header>}
    {mixOpen&&<div className="wr-mix-layer"><MixPanel listen={(id,scene)=>{audio.current?.scene(scene,id)}} demo={()=>{
      audio.current?.radio.resume();audio.current?.radio.say('START',5);
    }} site={id} enabled={enabled} mix={mix} update={m=>{
      setMix(m);audio.current?.setMix(m);saveMix(m);
    }} toggle={()=>{
      if(enabled)audio.current?.mute();else{
        unlock(true);
        if(current.current==='paused')audio.current?.scene('draft',id);
      }
      setEnabled(!enabled);
    }} close={()=>mixer(false)}/></div>}
    {(mode==='loading'||mode==='error')&&<section className="wr-brief">
      <p role="status">{mode==='error'?copy.failed:copy.loading}</p>
    </section>}
    {mode==='trials'&&<Trials g={g} vault={career.profile.vault} service={career.profile.service} back={()=>choose(id)}
      start={d=>start(false,false,d)} equip={value=>career.edit(g.operator,{type:'title',value})}/>}
    {mode==='locker'&&<Locker store={career} loadout={loadout} g={g} back={leaveLocker} apply={configure}/>}
    {mode==='hq'&&<Archive book={book} records={records} level={loadout.difficulty} site={id}
      assign={support=>saveBook({...book,support})} go={choose} launch={()=>start(true)}/>}
    {(failed||career.failed)&&mode!=='locker'&&<div className="wl-fail">{l.saveFail}</div>}
    {mode==='crew'&&<Crew harbor value={loadout} apply={next=>{
      if(next.operator===loadout.operator&&next.difficulty===loadout.difficulty)choose(id);
      else configure(next);
    }}/>}
    {mode==='brief'&&!inspect&&<ShiftBrief trials={()=>switchMode('trials')} site={id} log={log} starter={starter} select={setStarter}
      crew={<CrewButton value={loadout} open={()=>switchMode('crew')}/>} menu={()=>switchMode('menu')}
      extraOptions={<>
        <button type="button" className="lc-open" onClick={()=>{previous.current='brief';switchMode('locker')}}>{careerText.locker}</button>
        <button type="button" className="wf-inspect-button" aria-label={lens.inspect} aria-pressed={inspect} onClick={()=>examine(true)}><Rotate3D size={16}/>{lens.inspect}</button>
        <button type="button" className="wl-open" onClick={()=>switchMode('hq')}>{l.hub} · {book.team.length}/6</button>
        {!muted&&<button type="button" aria-label={copy.mix} aria-expanded={mixOpen} onClick={()=>mixer(!mixOpen)}>{enabled?<AudioLines size={16}/>:<VolumeX size={16}/>}{copy.mix}</button>}
      </>}
      start={()=>start(false,true)} classic={()=>start()}/>}
    {mode==='menu'&&<RouteBoard id={id} tour={tour} select={choose} short={{...short,...records}} difficulty={loadout.difficulty}
      />}
    {mode==='radio'&&<Transmission g={g} reply={reply}/>}
    {mode==='draft'&&(g.shift?<ShiftDraft g={g} log={log} pick={pick}/>:<Draft g={g} pick={pick}/>)}
    {active&&<>
      {g.strategy.rage&&<div className="ws-rage">{strategyText.rage} · {g.time-g.strategy.salvoAt<1.85?strategyText.alert:
        g.strategy.flanks.some(f=>f.live)?strategyText.turret:copy.weak}</div>}
      {g.effects.some(e=>e.kind==='hit'&&g.time-e.time<.24)&&<div className="wr-damage"/>}
      {seal&&mark&&<div className="wr-marker" data-type="power" style={{left:mark.x+'%',top:mark.y+'%'}}>
        {mark.off&&<ChevronRight style={{transform:'rotate('+mark.angle+'rad)'}}/>}{seal.index+1} · {trialText.seals[seal.action]}</div>}
      {g.trial?<TrialHud g={g}/>:g.shift?<ShiftHud g={g} repair={()=>input.current.repair=true}/>:<div className="wr-order">
        <b>{copy.wave} {g.wave}/3{g.linkWindow>0?' · '+story.fast+' '+g.linkWindow.toFixed(1):''}</b> {warning||(recent?(recent.kind==='aid'?copy.heal:copy.upgrade):order)}
        {g.boss&&<><strong>{data.boss} {g.strategy.rage?'Ⅲ':g.secondPhase&&tac.second} {g.broken?l.salvaged:g.shields?'':(g.partSide===1?l.partRight:l.partLeft)+' '+g.part}</strong><progress aria-label={data.boss} max={g.heavyHP} value={g.boss.hp}/></>}
      </div>}
      {g.hazardActive&&<div className={'wr-hazard wr-'+site}/>}
      {!g.shift&&!g.trial&&<Badges g={g}/>}
      {!g.shift&&(g.helpTime>0||g.skillTime>0||g.zone||g.finale||g.effects.some(e=>e.kind==='trace'))&&
        <div className="wl-call">{g.helpTime>0&&g.support?l.team[g.support][0]+' · '+l.team[g.support][2]:
          g.skillTime>0?skill+' '+g.skillTime.toFixed(1):
          g.effects.some(e=>e.kind==='trace')?g.machinery?story.link:l.discovered:
          (g.finale?l.crisis+' '+g.crises+'/6　':'')+(g.zone?l.incident[g.zone.site]:'')}</div>}
      {job&&job.points.map((point,i)=>{
        if(job.kind==='circuit'&&i!==job.step)return null;
        const pos=view.current!.project(point);
        const dx=point.x-g.player.x,dz=point.z-g.player.z,near=Math.hypot(dx,dz)<=pickupRadius;
        const kind=job.kind==='supply'?i?'guard':'salvo':job.kind;
        const angle=Math.atan2(dz,dx)+view.current!.yaw;
        const label=near&&job.kind==='supply'?sortie.stop:sortie.marker[kind];
        // When both crates are off the same edge, keep their labels on separate rows.
        const other=job.kind==='supply'?view.current!.project(job.points[1-i]!):undefined;
        const stack=other&&Math.abs(pos.x-other.x)<29&&Math.abs(pos.y-other.y)<10;
        const offset=stack?(i?5:85):45;
        return <div key={kind} className="wr-marker wr-side" data-sortie={kind} data-near={near}
          style={{left:'clamp(57px,'+pos.x+'%,100% - 57px)',top:'clamp(var(--wf-safe),calc('+pos.y+'% - '+offset+'px),100% - 110px)'}}>
          {!near&&<ArrowRight size={14} style={{transform:'rotate('+angle+'rad)'}}/>}
          {job.kind==='circuit'?(i+1)+'/3 ':''}{label}
          {near&&job.kind==='supply'&&<progress max={supplyHold} value={job.hold}/>}
          {near&&job.kind==='courier'&&g.dash>0&&<small>{g.dash.toFixed(1)}</small>}
        </div>;
      })}
      {side.map(({point,label,hint},i)=>{
        const pos=view.current!.project(point);
        if(point===checkpoint&&guide&&route){
          const dx=point.x-g.player.x,dz=point.z-g.player.z;
          const angle=Math.atan2(dz,dx)+view.current!.yaw;
          const top=guide.inside?'36%':'calc('+pos.y+'% - 44px)';
          return <div key="checkpoint" className="wr-marker wr-side" data-checkpoint="true"
            data-inside={guide.inside} data-ready={guide.inside&&!guide.wait&&!guide.opensIn} data-step={route.index}
            style={{left:'clamp(78px,'+(guide.inside?50:pos.x)+'%,100% - 78px)',top:'clamp(var(--wf-safe),'+top+',100% - 115px)'}}>
            <span>{label}</span>
            <strong>{!guide.inside&&<ArrowRight size={16} style={{transform:'rotate('+angle+'rad)'}}/>}{hint}</strong>
            {checkpoint.seconds&&<progress aria-label={label} value={route.progress} max={checkpoint.seconds}/>}
          </div>;
        }
        return <div key={i} data-pad={point===pad} data-call={point===g.shift?.callPoint} data-core={point===core} data-raid={label===shiftText.raider} className={'wr-marker wr-side'+(label===l.record?' wl-trace':'')} style={{left:pos.x+'%',top:'max('+pos.y+'%, var(--wf-safe))'}}>
          {pos.off?<ChevronRight size={15} style={{transform:'rotate('+pos.angle+'rad)'}}/>:<Shield size={14}/>}{label}
          {pad&&point===pad&&op.rule.trigger==='hold'&&<progress value={pad.hold} max={.75}/>}
          {point===g.shift?.callPoint&&<progress value={g.shift.callProgress} max={1}/>}
        </div>;
      })}
      {g.targets.map((target,i)=>{
        const pos=view.current!.project(target);
        if(g.boss&&!pos.off)return null;
        return <div key={i} className="wr-marker" data-jammed={i===blocked} data-type={g.boss?'boss':i?'power':'aid'}
          style={{left:pos.x+'%',top:pos.y+'%',marginTop:g.channel===i?'-13vh':0}}>
          {pos.off?<ChevronRight style={{transform:'rotate('+pos.angle+'rad)'}}/>:i?<Zap size={16}/>:<Cross size={16}/>}
          {i===blocked?story.blocked+' · ':''}{g.boss?(g.shift&&!g.shift.final?shiftText.mid:commander(g)):g.objective==='exit'?copy.north:i?copy.power:copy.aid}
          {g.channel===i&&<progress value={g.progress} max={g.relayTime}/>}
        </div>;
      })}
      {joy.current.id>=0&&<div className="wr-stick" style={{left:joy.current.x,top:joy.current.y,width:joy.current.r*2,height:joy.current.r*2}}>
        <i style={{transform:'translate('+joy.current.tx+'px,'+joy.current.ty+'px)'}}/></div>}
      <RadioHud g={g} yaw={view.current!.yaw} open={openRadio}/>
      <CounterHud g={g}/>
      {(()=>{
        const liveCue=blocked>=0?story.unjam:advice??(g.trial?(g.trial.seal?trialText.seals[g.trial.seal.action]:undefined):g.echoReady?story.echo:g.machinery&&g.time>11&&g.showPanel?story.linkHint:g.shift?.raider?shiftText.defend:g.shift&&g.skillTime>0?skill:g.linkWindow>0?story.speedHint:undefined);
        return <div className="wr-controls">
          <div className="wr-controls-meta">{liveCue&&<b data-field={!!advice}>{liveCue}</b>}<span className="wr-kills">{g.intense?copy.enemyCount+' '+g.drones.length+' · ':''}{copy.count} {g.kills}</span></div>
          <Call g={g} call={()=>input.current.call=true}/>
          <button className="wl-skill" disabled={g.skill<100||g.skillTime>0} title={skill} onClick={()=>input.current.skill=true}>
            <Shield/>{g.strategy.until>g.time?strategyText.joint:l.skillLabel}{awakened(g.pilot)&&'⁺'}<small className={g.skill<100?undefined:'wr-key'}>{g.skill<100?Math.floor(g.skill)+'%':'Q'}</small>
          </button>
          <button data-perfect={g.counter.danger(g)<=g.counter.window&&!g.dash} disabled={g.dash>0} onPointerDown={e=>{if(e.button===0)input.current.dash=true}} onClick={e=>{if(!e.detail)input.current.dash=true}}>
            <ChevronRight/>{copy.dash}<small className={g.dash>0?undefined:'wr-key'}>{g.dash>0?g.dash.toFixed(1):'SPACE'}</small>
          </button>
          <button data-return={!!g.counter.remaining(g.time)} disabled={g.charge<100} onClick={()=>input.current.pulse=true}>
            <Zap/>{g.counter.remaining(g.time)?counterText.counter:ammo?sortie.strike+' ×'+ammo:copy.pulse}<small className={g.charge<100?undefined:'wr-key'}>{g.charge<100?Math.floor(g.charge)+'%':'E'}</small>
          </button>
        </div>;
      })()}
    </>}
    {!mixOpen&&g.shift&&(mode==='result'||mode==='paused')&&<ShiftReport g={g} log={log} paused={mode==='paused'}
      go={()=>mode==='paused'?switchMode('run'):start(false,true)} back={()=>choose(id)}
      next={next?()=>choose(next):undefined} complete={missions.every(k=>tour[k])}/>}
    {!mixOpen&&g.trial&&(mode==='result'||mode==='paused')&&<TrialReport g={g} title={title} paused={mode==='paused'}
      go={()=>mode==='paused'?switchMode('run'):start(false,false,g.trial!.config)}
      extract={()=>{if(g.trial?.extract(g)){career.finish(g);switchMode('result')}}}
      back={()=>switchMode('trials')}/>}
    {!mixOpen&&!g.shift&&!g.trial&&(mode==='result'||mode==='paused')&&<section className="wr-end rt-short-report">
      <small>{copy.crew[g.operator][0]} / {levels[g.difficulty]} ×{g.rules.reward}</small>
      <h2>{mode==='paused'||g.status==='active'?copy.pause:g.finale&&g.stars===3?l.complete:copy[g.status]}</h2>
      <CounterReport g={g} paused={mode==='paused'}/>
      <p>{story.short} · {story.relay} {g.wave}/3　 {copy.count} {g.kills}　 {copy.score} {g.score}</p>
      <p>{mode==='paused'?story.speedRule:story.speed+' '+g.quickLinks+'/3　+'+Math.round(g.rules.reward*g.linkBonus)}</p>
      {op.total>0&&<p>{trick[0]} ×{op.total} · {lens.hit} {op.hits}　+{op.bonus}</p>}
      <p>{mode==='paused'?(g.intense?copy.eliteTip:copy.help):copy.record+' '+best}</p>
      {mode==='result'&&<p className="wr-stars">{g.status==='clear'?'★'.repeat(g.stars)+'☆'.repeat(3-g.stars):''}　{copy.objectives}</p>}
      {g.combo&&<p className="wr-stars">{g.final?copy.final[g.final]:copy.evo[g.combo]}</p>}
      {mode==='result'?isOuter(id)?<p>{g.status==='clear'?data.after:data.danger}</p>:<Report g={g} book={book}/>:<p>{l.skill[g.operator][0]} · {l.skill[g.operator][1]}</p>}
      {mode==='paused'&&g.loot.length>0&&<p>{g.loot.map(k=>copy.gear[k][0]).join(' · ')}</p>}
      <div className="wr-row">
      <button className="wr-go" onClick={()=>mode==='paused'?switchMode('run'):start(g.finale)}>
        {mode==='paused'?copy.resume:g.finale?l.finalRetry:copy.retry}<ArrowRight/>
      </button>
      {mode==='result'&&g.status==='clear'&&next&&<button onClick={()=>choose(next)}>{copy.next}</button>}
      {mode==='result'&&<button onClick={()=>switchMode('menu')}>{copy.mission}</button>}
      </div>
    </section>}
  </dialog>;
}

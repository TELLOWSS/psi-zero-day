import {useEffect,useRef,useState} from 'react';
import {Camera,ArrowLeft,ArrowRight,BookOpen,ChevronRight,ChevronsRight,CircleStop,Coins,Crosshair,HeartPulse,Pause,Plus,RadioTower,Shield,Ship,Snowflake,Star,Target,Volume2,VolumeX,X,Zap} from 'lucide-react';
import {Breakwater,batteries,levels,readGuardLog,recordGuard,sectors,specs,type Level,type Sector,type Logbook} from '../../engine/guard-breakwater';
import c from '../../../content/localization/guard-breakwater-ko.json';
import {TideScore} from './sound';
import './guard.css';

const key='psi.guard.remaster.black-tide.v1';
const icons={rail:Crosshair,arc:Zap,frost:Snowflake,mortar:Target};
const code=(i:number)=>String(i+1).padStart(2,'0');
const load=()=>{try{return readGuardLog(JSON.parse(localStorage.getItem(key)??'{}'))}catch{return {}}};
type View=ReturnType<typeof import('./view').battlefield>;
function Rating({value}:{value:number}){
  return <span className="bt-stars" aria-label={value+'/3'}>{[1,2,3].map(i=><Star key={i} size={14} fill={i<=value?'currentColor':'none'}/>)}</span>;
}
function Guide({close}:{close:()=>void}){
  return <div className="bt-veil"><section className="bt-guide">
    <button className="bt-x" aria-label={c.cancel} onClick={close}><X size={19}/></button>
    <small>{c.brand} / {c.edition}</small><h2>{c.manual}</h2>
    {c.help.map(row=><p key={row[0]}><b>{row[0]}</b>{row[1]}</p>)}<footer>{c.keys}</footer>
    <button className="bt-gold" onClick={close}>{c.cancel}</button>
  </section></div>;
}
export function GuardRemaster({muted,close}:{muted:boolean;close:()=>void}){
  const [log,setLog]=useState<Logbook>(load);
  const [sector,setSector]=useState<Sector>('pier'),[level,setLevel]=useState<Level>(()=>Object.keys(load()).length===0?'patrol':'tactical');
  const mission=useRef(0);
  const [game,setGame]=useState<Breakwater>();
  const [guide,showGuide]=useState(false);
  const [quiet,setQuiet]=useState(()=>{try{return localStorage.getItem(key+'.quiet')==='1'}catch{return false}});
  const [error,setError]=useState(false);
  const audio=useRef<TideScore|null>(null);
  const modal=useRef<HTMLDialogElement>(null);
  function silence(){audio.current?.close();audio.current=null}
  function listen(){
    if(muted||!window.AudioContext)return;
    try{audio.current??=new TideScore();audio.current.resume()}catch{/* audio can be unavailable */}
  }
  useEffect(()=>{
    const dialog=modal.current!;dialog.showModal();
    return ()=>{dialog.close();silence()};
  },[]);
  const save=(g:Breakwater)=>{
    const updated=recordGuard(log,g);
    setLog(updated);
    try{localStorage.setItem(key,JSON.stringify(updated))}catch{setError(true)}
  };
  function launch(id:Sector){
    setSector(id);
    if(!quiet)listen();
    mission.current++;
    setGame(new Breakwater(id,level,Math.floor(Math.random()*1000000)));
  }
  const volume=!muted?<button aria-label={c.sfx} aria-pressed={!quiet} onClick={()=>{
    if(quiet){if(game)listen()}else silence();
    setQuiet(!quiet);
    try{localStorage.setItem(key+'.quiet',quiet?'0':'1')}catch{/* session only */}
  }}>{quiet?<VolumeX/>:<Volume2/>}</button>:null;
  const id=sectors.indexOf(sector),record=log[level+'-'+sector];
  return <dialog className="bt" ref={modal} aria-label={c.entry} onCancel={e=>{
    e.preventDefault();if(guide)showGuide(false);else if(!game)close();
  }}>
    {game?<Battle key={mission.current} game={game} audio={audio} save={save} error={error}
      back={()=>{silence();setGame(undefined)}} launch={launch} volume={volume} resumeSound={()=>{if(!quiet)listen()}}/>:
      <div className="bt-home">
        <nav><button onClick={close}><ArrowLeft/>{c.exit}</button><span/>
          <button onClick={()=>showGuide(true)}><BookOpen/>{c.manual}</button>{volume}</nav>
        <div className="bt-intro">
          <small><RadioTower size={18}/>{c.brand}<b>{c.edition}</b></small>
          <h1>{c.title}</h1><strong>{c.subtitle}</strong>
          <p>{c.lead}</p>
          <div className="bt-levels" aria-label={c.difficulty}>{levels.map(k=>
            <button key={k} aria-pressed={k===level} onClick={()=>setLevel(k)}>{c[k]}</button>)}</div>
          <span>{c[(level+'Tip') as 'patrolTip'|'tacticalTip'|'siegeTip']}</span>
          {Object.keys(log).length===0&&<em className="bt-quick-tip" data-beginner="true">처음이라면 기본 추천 · 01 {c.sectors.pier[0]} → {c.deploy}</em>}
        </div>
        <section className="bt-dispatch">
          <div><small>{code(id)}　/　{c.sectors[sector][1]}</small>
            <h2>{c.sectors[sector][0]} <Rating value={record?.stars??0}/></h2>
            <p>{c.sectors[sector][2]}</p></div>
          <button className="bt-gold" onClick={()=>launch(sector)}>{c.deploy}<ArrowRight/></button>
          <div className="bt-sector" aria-label={c.sectorList}>{sectors.map((k,i)=>
            <button key={k} onClick={()=>setSector(k)} aria-pressed={sector===k}>
              <small>{code(i)}</small><b>{c.sectors[k][0]}</b>{log[level+'-'+k]&&<Star size={12} fill="currentColor"/>}
            </button>)}</div>
          <footer>{record?c.records+' '+record.best:c.home}</footer>
        </section>
        {guide&&<Guide close={()=>showGuide(false)}/>}
      </div>}
  </dialog>;
}

type Props={game:Breakwater;audio:{current:TideScore|null};volume:React.ReactNode;save:(g:Breakwater)=>void;
  error:boolean;launch:(s:Sector)=>void;back:()=>void;resumeSound:()=>void};
function Battle({game:g,audio,save,error,launch,back,volume,resumeSound}:Props){
  const canvas=useRef<HTMLCanvasElement>(null),view=useRef<View|null>(null);
  const [loaded,setLoaded]=useState(false),[failed,setFailed]=useState(false);
  const [track,follow]=useState(false);
  const [paused,pause]=useState(false),[guide,help]=useState(false);
  const [selected,choose]=useState(-1),[speed,pace]=useState(1);
  const [,paint]=useState(0);
  const update=()=>paint(i=>i+1);
  const terminal=g.phase==='win'||g.phase==='loss';
  const controls=useRef({paused,selected,speed,track});
  controls.current={paused:paused||guide,selected,speed,track};
  const done=useRef(false);
  useEffect(()=>{
    let disposed=false,frame=0,clock=0,prev=0,last=0;
    const el=canvas.current!,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function hide(){
      if(g.phase==='live')pause(true);
      if(document.hidden)audio.current?.tick(g,true,false);
    }
    function lost(){setFailed(true);pause(true)}
    const loop=(now:number)=>{
      if(disposed||!view.current)return;
      const dt=prev?Math.min(.15,(now-prev)*.001):0;prev=now;
      const control=controls.current,freeze=control.paused||document.hidden;
      if(!freeze){
        clock+=dt;
        if(control.selected<0)g.step(dt*control.speed);
        if(control.track&&(g.warning||g.phase==='pick'||g.phase==='win'||g.phase==='loss'))follow(false);
        if(g.phase==='win'&&!done.current){done.current=true;save(g)}
      }
      audio.current?.tick(g,freeze,el.clientWidth<el.clientHeight);
      if(!freeze||now-last>250){
        view.current.draw(clock,control.selected,control.track);
        if(now-last>50){last=now;update()}
      }
      frame=requestAnimationFrame(loop);
    };
    el.addEventListener('webglcontextlost',lost);window.addEventListener('blur',hide);document.addEventListener('visibilitychange',hide);
    void import('./view').then(async mod=>{
      if(disposed)return;
      const art=await mod.loadArt();
      if(disposed){art.dispose();return}
      view.current=mod.battlefield(el,g,reduced,art);
      view.current.draw(0,-1);setLoaded(true);
      frame=requestAnimationFrame(loop);
    }).catch(e=>{if(!disposed){console.error(e);lost()}});
    return ()=>{
      disposed=true;cancelAnimationFrame(frame);
      window.removeEventListener('blur',hide);document.removeEventListener('visibilitychange',hide);el.removeEventListener('webglcontextlost',lost);
      view.current?.dispose();view.current=null;
    };
  },[g]);
  function select(i:number){
    if(!loaded||terminal||paused||guide||g.phase==='pick')return;
    follow(false);
    if(g.pads[i]?.gun&&g.focus!==i){g.power(i);choose(-1);update()}
    else choose(selected===i?-1:i);
  }
  function start(){choose(-1);g.start();update()}
  function go(){pause(false);resumeSound()}
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(e.repeat||!loaded||failed)return;
      if(e.code==='Space'&&document.activeElement instanceof HTMLButtonElement&&document.activeElement.matches(':focus-visible'))return;
      if(e.code==='Escape'){
        e.preventDefault();
        if(guide)help(false);else if(track)follow(false);else if(selected>=0)choose(-1);
        else if(terminal)back();else if(paused)go();else pause(true);
        return;
      }
      if(guide||terminal||g.phase==='pick')return;
      if(e.code==='Space'){
        e.preventDefault();
        if(paused)go();else if(selected>=0)choose(-1);else if(g.phase==='plan')start();else pause(true);
      }
      if(paused)return;
      if(/^[1-8]$/.test(e.key))select(Number(e.key)-1);
      if(selected<0){
        if(e.code==='KeyE')g.stop();
        if(e.code==='KeyR')g.sail();
      }
    };
    window.addEventListener('keydown',key,true);
    return ()=>window.removeEventListener('keydown',key,true);
  });
  const live=g.phase==='live',p=g.pads[selected],gun=p?.gun,warn=g.warning;
  const plan=live?[]:g.plan;
  const display=terminal?g.phase==='win'?c.win:c.loss:live?c.live:c.plan;
  function commit(ok:boolean){if(ok)choose(-1);update()}
  const next=sectors[g.stage+1];
  return <div className="bt-battle" data-phase={g.phase}>
    <nav>
      <button aria-label={c.pause} onClick={()=>pause(true)}><Pause/></button>
      <div className="bt-caption"><small>{code(g.stage)} / {c.sectors[g.sector][1]}</small><b>{c.sectors[g.sector][0]}</b></div>
      <div className="bt-stat"><Shield/><span>{c.hull}</span><b>{g.hull}</b></div>
      <div className="bt-stat bt-funds"><Coins/><span>{c.funds}</span><b>{g.funds}</b></div>
      <div className="bt-stat"><Ship/><span>{c.rescue}</span><b>{g.rescued}/{g.waves}</b></div>
      <span/><button aria-label={c.camera} aria-pressed={track} onClick={()=>{choose(-1);follow(!track)}}><Camera/></button>
      <button aria-label={c.faster} onClick={()=>pace(speed===1?2:1)}><ChevronsRight/>{speed}×</button>{volume}
    </nav>
    <main>
      <canvas ref={canvas} aria-label={c.area} onPointerDown={()=>{follow(false);choose(-1)}}/>
      {loaded&&view.current&&<>
        {track&&<button className="bt-follow" onClick={()=>follow(false)}><Camera/>{c.commandView}</button>}
        {!track&&g.pads.map((pad,i)=>{
          const tower=pad.gun,hit=warn?.pad===i;
          return <button key={i} data-pad={i} data-built={!!tower} data-focus={g.focus===i} data-linked={g.powered(i)} data-alert={hit}
            style={view.current!.project(pad,tower?.type==='arc'?1.38:tower?1.14:.42)}
            aria-label={code(i)+' '+(tower?c.guns[tower.type][0]:c.place)}
            aria-pressed={i===selected} onClick={()=>select(i)}>
              {!tower?<Plus/>:<span>{hit?(warn.end-g.time).toFixed(1):tower.jam>0?tower.jam.toFixed(1):<>
                {g.focus===i&&<Zap size={13} fill={g.powered(i)?'currentColor':'none'}/>}{'ⅠⅡⅢ'[tower.rank-1]}</>}</span>}
              <small>{i+1}</small>
            </button>;
        })}
        {g.boss&&<div className="bt-boss"><b>{g.boss.hp/g.boss.max<.45?c.enraged:c.boss}</b>
          <progress value={g.boss.hp} max={g.boss.max}/></div>}
        {!track&&!live&&g.phase==='plan'&&!p&&g.map.paths.map((path,i)=>
          <div className="bt-path" key={i} style={view.current!.project(path[0]!,1.9)}>{plan[i]!.length} <ChevronRight size={14}/></div>)}
      </>}
    </main>
    {p?<section className="bt-tools">
      <div className="bt-line"><b>{code(selected)}　{gun?c.guns[gun.type][0]+' +'+gun.rank:c.place}</b>
        <span>{gun?c.range+' '+g.radius(gun).toFixed(1)+'m · '+c.timeStop:c.timeStop}</span><button aria-label={c.cancel} onClick={()=>choose(-1)}><X/></button></div>
      {!gun?<div className="bt-build">{batteries.map(k=>{
        const I=icons[k];
        return <button key={k} data-buy={k} disabled={g.funds<specs[k].cost} onClick={()=>commit(g.install(selected,k))}>
          <I/><b>{c.guns[k][0]}</b><em><Coins size={13}/>{specs[k].cost}</em>
          <small>{c.guns[k][1]}</small></button>;
      })}</div>:<div className="bt-build bt-up">
        {gun.rank===1?<button disabled={g.funds<g.price(gun)} onClick={()=>commit(g.upgrade(selected))}>
          <b>{c.upgrade} Ⅱ</b><em><Coins size={14}/>{g.price(gun)}</em><small>{c.damage} +58%</small></button>:
          gun.rank===2?(['power','tempo'] as const).map(k=><button key={k} disabled={g.funds<g.price(gun)} onClick={()=>commit(g.upgrade(selected,k))}>
            <b>{c[k]}</b><em><Coins size={13}/>{g.price(gun)}</em><small>{k==='power'?c.powerTip:c.tempoTip}</small></button>):
            <button disabled><b>{gun.branch&&c[gun.branch]}</b><small>{c.max}</small></button>}
        <button onClick={()=>{g.priority(selected);update()}}><Crosshair/><b>{gun.priority?c.big:c.first}</b></button>
        <button onClick={()=>commit(g.sell(selected))}><b>{c.sell}</b><em>+{g.refund(gun)}</em></button>
      </div>}
    </section>:<section className="bt-tools">
      <div className="bt-line" data-alert={!!warn}>
        <b>{c.wave} {g.wave+1}/{g.waves}　{display}</b>
        <span>{track?c.cameraTip:warn?g.sailing?c.hackShip:g.powered(warn.pad)?c.blocked:c.hack:!live?g.ready?c.tap:c.buildTip:g.sailing?c.noPower:g.canSail?(g.bonus===45?c.shipTip:c.shipSoon)+' · '+g.departureCountdown.toFixed(1)+c.rate:c.tap}</span>
      </div>
      <div className="bt-actions">
        {live?<div><b>{c.left}　{g.remaining}</b><small>{c.kill} {g.kills}</small></div>:
          <div className="bt-list">{plan.map((row,i)=><small key={i}>{[...new Set(row)].map(k=>c.enemy[k]+' '+row.filter(x=>x===k).length).join(' · ')}</small>)}</div>}
        {live?<><button className="bt-emp" data-emp disabled={g.charge<100} onClick={()=>{g.stop();update()}}><CircleStop/>{c.charge} <b>{g.charge>=100?'E':Math.floor(g.charge)+'%'}</b></button>
          <button className="bt-gold" data-sail disabled={!g.canSail} onClick={()=>{g.sail();update()}}>
            <Ship/>{g.canSail?c.sail+' +'+g.bonus:g.sailing?c.away+' '+Math.floor(g.boat*100)+'%':c.safe}
          </button></>:<button className="bt-gold" data-start disabled={!g.ready} onClick={start}>{c.start}<ArrowRight/></button>}
      </div>
    </section>}
    {!loaded&&!failed&&<div className="bt-veil">{c.loading}</div>}
    {failed?<div className="bt-veil"><section><p>{c.error}</p><button onClick={back}>{c.exit}</button></section></div>:
      paused||terminal?<div className="bt-veil"><section className="bt-report">
        <small>{c.sectors[g.sector][0]}　 /　{c[g.level]}</small>
        <h2>{terminal?display:c.pause}</h2>
        {terminal&&<Rating value={g.stars}/>}
        <h3>{c.score}　{g.score.toLocaleString()}</h3>
        <p>{c.rescue} {g.rescued}/{g.waves}　{c.early} {g.early}　{c.kill} {g.kills}</p>
        <p>{!terminal?c.leaveTip:g.phase==='win'?c.stars:c.loseTip}</p>
        {error&&<p>{c.saveFail}</p>}
        {!!g.modules.length&&<p>{g.modules.map(k=>c.mods[k][0]).join(' · ')}</p>}
        <div><button onClick={back}>{c.commands}</button>
          {terminal?<><button onClick={()=>launch(g.sector)}>{c.replay}</button>
            {next&&g.phase==='win'&&<button className="bt-gold" onClick={()=>launch(next)}>{c.next}<ArrowRight/></button>}</>:
            <><button onClick={()=>help(true)}>{c.manual}</button><button className="bt-gold" onClick={go}>{c.resume}</button></>}
        </div>
      </section></div>:g.phase==='pick'&&<div className="bt-veil"><section className="bt-pick">
        <small>{c.safe}　{g.rescued}/{g.waves}　 /　{c.funds} +105</small><h2>{c.pick}</h2>
        <div>{g.options.map(k=>{
          const I=k==='repair'?HeartPulse:k==='harden'?Shield:k==='crew'||k==='salvage'?Coins:k==='scope'?Target:k==='ice'?Snowflake:k==='engine'?Ship:Zap;
          return <button key={k} data-mod={k} onClick={()=>{g.pick(k);update()}}><I/><b>{c.mods[k][0]}</b><span>{c.mods[k][1]}</span></button>;
        })}</div><footer>{c.select}</footer>
      </section></div>}
    {guide&&<Guide close={()=>help(false)}/>}
  </div>;
}

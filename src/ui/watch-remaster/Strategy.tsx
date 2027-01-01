import {useState} from 'react';
import {ArrowLeft,Check,Play,Pause,RotateCcw,Users} from 'lucide-react';
import {operators,type Operator} from '../../engine/watch-campaign';
import {dayKST,type Career,type Change} from '../../engine/watch-career';
import {canBuild,legends,partnerFor,recipes,seasonView,weekly,type Vault} from '../../engine/watch-strategy';
import type {WestGate} from '../../engine/watch-remaster';
import type {Dispatch} from '../../engine/watch-trials';
import type {Replay} from './Replay';
import c from '../../../content/localization/watch-remaster-ko.json';
import l from '../../../content/localization/watch-career-ko.json';
import x from '../../../content/localization/watch-trials-ko.json';
import s from '../../../content/localization/watch-strategy-ko.json';
import './strategy.css';

type Settings={id:Operator;profile:Career;edit:(a:Change)=>void};
export function Workshop({id,profile,edit}:Settings){
  const {scrap,unlocked,vault}=profile,selected=profile.pilots[id].legend;
  return <section className="ws-forge">
    <h3>{s.forge}　{vault.owned.length}/{legends.length}</h3><p>{s.forgeHint}</p>
    {legends.map(k=>{
      const recipe=recipes[k],owned=vault.owned.includes(k),equipped=selected===k;
      const needed=[...recipe.items.map(m=>(unlocked.includes(m)?'✓ ':'')+l.items[m]),
        ...recipe.cores.map(m=>(vault.owned.includes(m)?'✓ ':'')+s.legend[m][0])];
      return <div key={k}>
        <div><b>{s.legend[k][0]}</b> · {s.legend[k][1]}
          {!owned&&<small>{needed.join(' + ')}</small>}</div>
        {owned?<button aria-pressed={equipped} onClick={()=>edit({type:'legend',value:equipped?undefined:k})}>{equipped?l.remove:l.wear}</button>:
          <button disabled={!canBuild(vault,unlocked,scrap,k)} onClick={()=>edit({type:'build',value:k})}>
            {recipe.cores.length?s.fuse:s.build} · {l.scrap} {recipe.parts}</button>}
      </div>;
    })}
  </section>;
}
export function Partner({id,profile,edit}:Settings){
  const partner=profile.pilots[id].partner??partnerFor(id);
  return <section className="ws-team">
    <h3>{s.partner}　/　{s.team}</h3><p>{s.allyRule}</p>
    <div>{operators.filter(k=>k!==id).map(k=><button key={k} aria-pressed={partner===k} onClick={()=>edit({type:'partner',value:k})}>
      <b>{partner===k&&<Check size={13}/>} {c.crew[k][0]}</b><small>{s.partners[k]}</small>
    </button>)}</div>
  </section>;
}

export function Week({vault,start}:{vault:Vault;start:(d:Dispatch)=>void}){
  const [d,update]=useState(()=>weekly(dayKST(Date.now())));
  const {weeks,done,slot,bonus}=seasonView(vault,d.week!);
  return <section className="ws-week">
    <h3>{s.weekTitle}　·　{s.season} {slot+1}{s.weekNo}</h3>
    <div>{[0,1,2,3].map(i=><span key={i} data-lit={weeks.includes(i)} data-active={slot===i}>
      {weeks.includes(i)?'✓ ':''}{i+1}{s.weekNo}</span>)}</div>
    <h3>{x.modes[d.format]}　/　{x.weather[d.contract]}　·　{x.duration[d.format]}</h3>
    <p>{x.rule[d.format]} {x.hazard[d.contract]} <b>{d.format==='survival'?x.five:x.win} · {x.pay}</b></p>
    <p>{s.weekHint}<br/>{s.milestone}</p>
    <div className="wx-foot"><b>{done?s.collected:s.paid+' +'+(5+bonus)}</b>
      <button onClick={()=>{
        const fresh=weekly(dayKST(Date.now()));
        if(fresh.week!==d.week){update(fresh);return}
        start(d);
      }}>{done?s.again:s.weekGo}</button></div>
  </section>;
}
export function Call({g,call}:{g:WestGate;call:()=>void}){
  const a=g.strategy,on=a.until>g.time,wait=Math.ceil((on?a.until:a.ready)-g.time);
  return <button className="ws-call" disabled={a.ready>g.time} data-on={on}
    title={c.crew[a.squadmate][0]+' · '+s.partners[a.squadmate]} aria-keyshortcuts="V" onClick={call}>
    <Users/>{on?s.called:s.partner}<small className={wait>0?undefined:'wr-key'}>{wait>0?wait+'s':'V'}</small></button>;
}
export function statusHint(g:WestGate){
  const a=g.strategy;
  if(g.time-a.jointAt<1.6)return s.team+' · '+s.partners[a.squadmate];
  if(g.time-a.protectedAt<.8)return s.blocked;
  if(a.cover(g.player))return s.cover+' ×'+a.cover(g.player)!.hp;
  if(a.until>g.time)return c.crew[a.squadmate][0]+' · '+s.team;
}
export function StrategyReport({g,paused}:{g:WestGate;paused:boolean}){
  const a=g.strategy;
  return <div className="ws-info">
    {paused&&<><div>{c.crew[a.squadmate][0]} · {s.partners[a.squadmate]}　{g.pilot.legend&&s.legend[g.pilot.legend][0]}</div>
      <div>{s.allyRule}</div><div>{s.coverTip} {s.rageTip}</div><div>{s.traitHint}</div></>}
    {!!a.traits.length&&<div>{s.trait}　{a.traits.map(k=>s.traits[k]).join(' · ')}</div>}
    {!paused&&a.jointCount>0&&<b>{s.team} ×{a.jointCount}　</b>}
    {!!g.payout?.seasonPay&&<b>{s.paid} +{g.payout.seasonPay}</b>}
  </div>;
}
export function Playback({reel,close,redraw}:{reel:Replay;close:()=>void;redraw:()=>void}){
  const end=reel.cursor>=reel.duration;
  return <section className="ws-film">
    <div><button onClick={close}><ArrowLeft size={16}/>{s.back}</button><b>{s.moment[reel.kind]}</b></div>
    <div>
      <button aria-label={end?s.restart:reel.playing?s.stop:s.play} onClick={()=>{reel.toggle();redraw()}}>
        {end?<RotateCcw/>:reel.playing?<Pause/>:<Play/>}</button>
      <input type="range" aria-label={s.replay} min={0} max={reel.duration} step={.01} value={reel.cursor}
        onChange={e=>{reel.playing=false;reel.seek(Number(e.target.value));redraw()}}/>
      <time>{reel.cursor.toFixed(1)} / {reel.duration.toFixed(1)}s</time>
      <button onClick={()=>{reel.slow=!reel.slow;redraw()}}>{reel.slow?'0.5×':'1×'}</button>
    </div>
  </section>;
}

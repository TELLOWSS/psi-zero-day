import type {ReactNode,CSSProperties} from 'react';
import {ArrowRight,RadioTower,ShieldCheck} from 'lucide-react';
import {gear,type Gear} from '../../engine/watch-campaign';
import type {WestGate} from '../../engine/watch-remaster';
import {finalAt,lieutenantAt,type Journal,type Weapon} from '../../engine/watch-shift';
import c from '../../../content/localization/watch-remaster-ko.json';
import l from '../../../content/localization/watch-legacy-ko.json';
import s from '../../../content/localization/watch-shift-ko.json';
import './shift.css';

export function ShiftBrief({crew,log,start,starter,select,classic,menu}:{
  crew:ReactNode;log:Journal;start:()=>void;starter?:Weapon;select:(w?:Weapon)=>void;classic:()=>void;menu:()=>void
}){
  return <section className="wr-brief ls-intro">
    <small><b>{s.tag}</b> {c.sites.harbor[0]}</small>
    <h1>{s.title}</h1>
    <p><b>{s.mission}</b><br/>{s.brief}</p>
    {crew}
    {!!log.wins.length&&<nav aria-label={s.starter}>
      <button aria-pressed={!starter} onClick={()=>select()}>{s.bare}</button>
      {log.wins.map(k=><button key={k} aria-pressed={starter===k} onClick={()=>select(k)}>{s.gear[k][0]}</button>)}
    </nav>}
    <div className="wr-row">
      <button className="wr-go" onClick={start}>{s.launch}<ArrowRight size={20}/></button>
      <button className="ls-classic" onClick={classic}>{s.classic}</button>
      <button className="wr-select" onClick={menu}>{c.mission}</button>
    </div>
    <footer>{log.best?s.wins+' '+log.wins.length+'/3　'+c.best+' '+log.best+'　'+s.bestChain+' '+log.chain:s.startHint}</footer>
  </section>;
}
const colors={split:'#55f8ff',shield:'#ffc057',boots:'#d6a5ff',boost:'#ff926c',scanner:'#82ffbc',capacitor:'#81bdff'};
function Diagram({k,special}:{k:Gear;special:boolean}){
  const ring=(r:number,n:number)=> <g className="ls-spin">
    <circle cx="90" cy="45" r={r} strokeDasharray="3 4" opacity=".6"/>
    {Array.from({length:n},(_,i)=><path key={i} transform={'rotate('+360*i/n+' 90 45) translate(90 '+(45-r)+')'} fill="currentColor" d="M-12 5 Q-6 -6 12 -2 L4 3Z"/>)}
  </g>;
  return <svg viewBox="0 0 180 90" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    {k==='split'?<>
      <g className="ls-flicker" strokeWidth="3"><path d="M14 54 43 36 39 45 70 27 84 51 84 43 104 60 130 37 127 46 163 23"/>
      {special&&<path d="M70 27 107 16 101 27 141 15 M104 60 136 73 129 62 168 69"/>}</g>
      {[[14,54],[70,27],[104,60],[163,23]].map(([x,y])=><circle key={x} cx={x} cy={y} r="6" fill="white"/>)}
    </>:k==='boots'?<>
      <path d="M6 55 84 26 61 44 139 22 34 71 56 53Z" fill="currentColor"/>
      {[0,1,2].map(i=><circle key={i} cx={55+i*45} cy={55-i*14} r={special?24:15} strokeDasharray="16 4" strokeWidth="3"/>)}
      <path d="M133 11 169 20 137 40 146 23Z" fill="white"/>
    </>:k==='shield'?<>{ring(special?21:32,special?4:2)}{special&&ring(39,4)}</>:
    k==='boost'?[0,1,2].map(i=><path key={i} strokeWidth="6" d={'M'+(19+i*14)+' '+(25+i*19)+'h92l-8 -5m8 5-8 5'}/>):
    <>{[12,24,38].map(r=><circle key={r} cx="90" cy="45" r={r} strokeDasharray={k==='scanner'?'4 4':'none'}/>)}
      <path d={k==='scanner'?'M90 45 59 25 90 6Z':'M101 12 70 49H89L79 78 110 40H92Z'} fill="currentColor"/></>}
    {(k==='shield'||k==='scanner')&&<circle cx="90" cy="45" r="6" fill="white"/>}
  </svg>;
}
type Props={g:WestGate};
export function ShiftDraft({g,pick}:Props&{pick:(k:Gear)=>void}){
  const a=g.shift!;
  return <section className="ls-draft" data-special={a.special}>
    <small><RadioTower size={16}/>{s.tag}　/　LV. {a.level}</small>
    <h2>{a.special?s.legend:!a.main?s.select:s.upgrade}</h2>
    <p>{a.special?s.replace:s.pick}</p>
    <div>{g.choices.map((k,i)=>{
      const n=a.ranks[k],u=a.special?s.ultimate[k as Weapon]:undefined;
      const name=u?.[0]??s.gear[k][0],stat=u?.[1]??s.gear[k][2]!.replace('{n}',a.stat(k,n+1,g));
      return <button key={k} data-gear={k} style={{'--arc':colors[k]} as CSSProperties} onClick={()=>pick(k)}>
        <small>0{i+1}　/　{u?'★ MAX':'LV. '+n+' → '+(n+1)}</small>
        <Diagram k={k} special={a.special}/>
        <strong>{name}</strong><b>{stat}</b><span>{u?.[2]??s.gear[k][1]}</span>
        {u&&a.main&&<small>{a.main===k?s.focus+' +'+n*5+'%':s.gear[a.main][0]+' '+Math.min(2,a.ranks[a.main])+' '+s.keep}</small>}
      </button>;
    })}</div>
  </section>;
}

export function ShiftHud({g}:Props){
  const a=g.shift!,m=a.mark,r=a.raider;
  const alert=m?(g.time<m.lock?s.bait:s.dodge)+' '+(m.impact-g.time).toFixed(1):'';
  const fresh=g.effects.find(e=>e.kind==='rescue'||e.kind==='switch');
  const countdown=a.miniDone?s.finalIn+' '+Math.ceil(finalAt-g.time):s.miniIn+' '+Math.ceil(lieutenantAt-g.time);
  const order=alert||(g.time<a.counterUntil?s.counter:r?s.raid:g.shields?s.guard:g.boss?
    (g.weak>0?s.break:g.time<g.alertUntil&&g.attackName?c.moves[g.attackName]:g.broken?s.tip:g.partSide===1?l.partRight:l.partLeft):
    fresh?(fresh.kind==='rescue'?s.shield:s.repairOn):g.objective==='exit'?s.evac:
    g.rescue==='escort'?s.carry:g.showWorker?s.fetch:g.showPanel?s.repair:
    !a.main?s.collect:a.won?s.evac:countdown+s.seconds);
  return <>
    <div className="wr-order ls-order" data-alert={m?g.time<m.lock?'bait':'leave':r?'raid':''}>
      {g.boss&&<b>{a.final?s.boss:s.mid}</b>}{order}
      {(r||g.boss)&&<progress max={r?a.raiderMax:a.bossMax} value={(r||g.boss)!.hp}/>}
    </div>
    <aside className="ls-status">
      <b>{!!g.guard&&<ShieldCheck size={13}/>} {s.north} {'◆'.repeat(a.hull)}{'◇'.repeat(3-a.hull)}　{a.chain>1?a.chain+' '+s.streak:''}</b>
      <span>LV.{a.level}　{a.goalMet?s.full:a.xp+' / '+a.need}</span>
      <progress aria-label={s.xp} max={a.need||1} value={a.goalMet?1:a.xp}/>
      {a.main&&<strong>{a.legend?'★ '+s.ultimate[a.legend][0]:s.gear[a.main][0]+' '+a.ranks[a.main]}</strong>}
      {a.secondary&&<span>+ {s.gear[a.secondary][0]} {a.ranks[a.secondary]}</span>}
      {a.focus>0&&<span>{s.focus} +{a.focus}%</span>}
      {a.rush&&<em>{s.surge} ×1.66</em>}
    </aside>
  </>;
}
export function ShiftReport({g,paused,back,go,log}:Props&{paused:boolean;back:()=>void;go:()=>void;log:Journal}){
  const a=g.shift!,clear=g.status==='clear';
  const cause=!a.hull?s.breach:g.status==='down'?s.tip:!a.won?s.unfinished:g.rescue!=='safe'?s.noRescue:!g.switched?s.noSwitch:s.out;
  return <section className="wr-end ls-report">
    <small>{s.title}　/　{c.crew[g.operator][0]}　LV.{a.level}</small>
    <h2>{paused||g.status==='active'?c.pause:c[g.status]}</h2>
    <p>{c.score} {g.score}　{c.count} {g.kills}　{s.bestChain} {a.peak}</p>
    <p>{s.stopped} {a.stops}　{s.assists} {a.deflected}　{s.hit} {g.hits}</p>
    {a.legend&&<p className="wr-stars">★ {s.ultimate[a.legend][0]}　{s.legendTime} {Math.floor(g.time-a.legendAt)}{s.seconds}　{s.after} {a.legendKills}</p>}
    {paused?<><p>{s.brief}<br/>{s.defend} · {s.tip}</p>
      <p>{gear.filter(k=>a.ranks[k]).map(k=>s.gear[k][0]+' '+a.ranks[k]).join(' · ')}</p></>:
      <p>{clear&&a.legend?s.unlocked+' · '+s.gear[a.legend][0]+'　'+s.wins+' '+log.wins.length+'/3':cause}</p>}
    <div className="wr-row"><button className="wr-go" onClick={go}>{paused?c.resume:c.retry}<ArrowRight/></button>
      <button onClick={back}>{s.back}</button></div>
  </section>;
}

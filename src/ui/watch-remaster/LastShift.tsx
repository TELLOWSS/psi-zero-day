import lens from '../../../content/localization/watch-field-ko.json';
import {useState,type ReactNode,type CSSProperties} from 'react';
import {ArrowRight,RadioTower,ShieldCheck} from 'lucide-react';
import {gear,sites,type Site,type Gear} from '../../engine/watch-campaign';
import {expeditionGateOpen} from '../../engine/watch-expedition';
import expedition from '../../../content/localization/watch-expedition-ko.json';
import support from '../../../content/localization/watch-expedition-support-ko.json';
import type {WestGate} from '../../engine/watch-remaster';
import {distance} from '../../engine/watch-remaster';
import {modules,type Module} from '../../engine/watch-arsenal';
import {weapons,finalAt,lieutenantAt,type Journal,type Weapon} from '../../engine/watch-shift';
import c from '../../../content/localization/watch-remaster-ko.json';
import l from '../../../content/localization/watch-legacy-ko.json';
import s from '../../../content/localization/watch-shift-ko.json';
import './shift.css';

export function ShiftBrief({crew,log,start,starter,select,classic,menu,site='harbor'}:{
  crew:ReactNode;log:Journal;start:()=>void;starter?:Weapon;select:(w?:Weapon)=>void;classic:()=>void;menu:()=>void;site?:Site
}){
  const [open,setOpen]=useState(false);
  const [options,setOptions]=useState(false);
  if(open)return <section className="ls-book">
    <h2>{s.combos}　{log.builds?.length??0}/9</h2>
    <div><small>{s.collection}</small>{modules.map(m=><b key={m}><Item k={m} row={1}/>{s.kit[m][0]}</b>)}
      {weapons.map(k=><div key={k}>
        <b><Item k={k} row={3}/>{s.ultimate[k][0]}</b>
        {modules.map(m=>{
          const won=log.builds?.includes(k+'-'+m);
          return <span key={m} data-won={!!won}>{won?'★ '+s.cleared:s.newPair}</span>;
        })}
      </div>)}
    </div>
    <button onClick={()=>setOpen(false)}>{s.back}</button>
  </section>;
  const harbor=site==='harbor';
  return <section className="wr-brief ls-intro" data-expedition={!harbor}>
    <small><b>{harbor?s.tag:expedition.campaign+' 0'+(sites.indexOf(site)+1)+'/06'}</b> {c.sites[site][0]}</small>
    <span className="ls-cinematic-title" aria-hidden="true">SIGNAL<br/>WATCH <em>REMASTER</em></span>
    <h1>{harbor?s.title:c.sites[site][0]}</h1>
    {harbor?<p><b>{s.mission}</b><br/>{s.brief}</p>:<p><b>{expedition.plan}</b><br/>{expedition.sites[site].lead}<br/><small>{support.lead} · {support.sites[site][1]}</small></p>}
    <div className="wr-row ls-launch-row">
      <button type="button" className="wr-go psi-cinematic-entry ls-cinematic-entry" onClick={start}>{s.launch}<svg aria-hidden="true" viewBox="0 0 31 15" fill="none"><path d="M1 7.5h28m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5"/></svg></button>
      <button type="button" className="wr-select" onClick={menu}>{c.mission}</button>
      <button type="button" className="ls-disclosure" aria-expanded={options} aria-controls="ls-launch-options" onClick={()=>setOptions(!options)}>{s.options}</button>
    </div>
    <div id="ls-launch-options" hidden={!options} className="ls-launch-options">
      {crew}
      {!!log.wins.length&&<nav aria-label={s.starter}>
        <button aria-pressed={!starter} onClick={()=>select()}>{s.bare}</button>
        {log.wins.map(k=><button key={k} aria-pressed={starter===k} onClick={()=>select(k)}>{s.gear[k][0]}</button>)}
      </nav>}
      <button type="button" className="ls-classic" onClick={classic}>{s.classic}</button>
      <button type="button" className="ls-open" onClick={()=>setOpen(true)}>{s.collection}　{log.builds?.length??0} / 9　›</button>
    </div>
    <footer>{log.best?s.wins+' '+log.wins.length+'/3　'+c.best+' '+log.best+'　'+s.bestChain+' '+log.chain:s.startHint}</footer>
  </section>;
}
const colors={split:'#55f8ff',shield:'#ffc057',boots:'#d6a5ff',boost:'#ff926c',scanner:'#82ffbc',capacitor:'#81bdff'};
function Item({k,row}:{k:Gear;row:number}){
  const column=k==='split'||k==='boost'?0:k==='shield'||k==='scanner'?1:2;
  return <i className="ls-art" aria-hidden="true" style={{backgroundPosition:column*50+'% '+[0,33.3,65.6,100][row]+'%'}}/>;
}
type Props={g:WestGate};
export function ShiftDraft({g,pick,log}:Props&{pick:(k:Gear)=>void;log:Journal}){
  const a=g.shift!;
  return <section className="ls-draft" data-special={a.special}>
    <small><RadioTower size={16}/>{s.tag}　/　LV. {a.level}</small>
    <h2>{a.special?s.legend:a.moduleDraft?s.kitTitle:!a.main?s.select:s.upgrade}</h2>
    <p>{a.special?s.replace:a.moduleDraft?s.kitHint:s.pick}</p>
    <div>{g.choices.map((k,i)=>{
      const n=a.ranks[k],u=a.special?s.ultimate[k as Weapon]:undefined;
      const kit=a.moduleDraft?s.kit[k as Module]:undefined;
      const row=u?3:kit?1:weapons.some(w=>w===k)?0:2;
      const achieved=a.moduleDraft&&log.builds?.includes(a.main+'-'+k)||a.special&&log.builds?.includes(k+'-'+a.arsenal.module);
      const name=kit?.[0]??u?.[0]??s.gear[k][0],stat=kit?.[1]??u?.[1]??s.gear[k][2]!.replace('{n}',a.stat(k,n+1,g));
      return <button key={k} data-gear={k} data-art={row} style={{'--arc':colors[k]} as CSSProperties} onClick={()=>pick(k)}>
        <small>0{i+1}　/　{achieved?'✓ '+s.cleared:u?'★ MAX':kit?s.slot:'LV. '+n+' → '+(n+1)}</small>
        <Item k={k} row={row}/>
        <strong>{name}</strong><b>{stat}</b><span>{kit?.[2]??u?.[2]??s.gear[k][1]}</span>
        {u&&a.main&&<small>{a.main===k?s.focus+' +'+n*5+'%':s.gear[a.main][0]+' '+Math.min(2,a.ranks[a.main])+' '+s.keep}</small>}
      </button>;
    })}</div>
  </section>;
}

export function expeditionHint(g:WestGate){
  const route=g.expedition,active=route?.active;
  if(!route||!active)return '';
  const label=expedition.sites[route.site].steps[route.index];
  const until=Math.max(0,Math.ceil(active.opens-g.time));
  const action=until?until+'초 후':active.action==='window'?(expeditionGateOpen(g.time)?expedition.gateOpen:expedition.gateClosed):expedition.actions[active.action];
  return label+' · '+action;
}
export function ShiftHud({g}:Props){
  const a=g.shift!,m=a.mark,r=a.raider;
  const h=a.arsenal,leader=g.drones.find(d=>d.special&&d.special!=='shard');
  const alert=m?(g.time<m.lock?s.bait:s.dodge)+' '+(m.impact-g.time).toFixed(1):'';
  const fresh=g.effects.find(e=>e.kind==='rescue'||e.kind==='switch');
  const countdown=a.miniDone?s.finalIn+' '+Math.ceil(finalAt-g.time):s.miniIn+' '+Math.ceil(lieutenantAt-g.time);
  const offer=a.canCall(g),rail=h.railSignal(g.time);
  const field=g.expedition;
  const reserve=field?support.sites[field.site]:undefined;
  const used=field?.supportUsedAt;
  const justUsed=used!==undefined&&g.time-used<2.2;
  const order=alert||(offer&&distance(g.player,a.callPoint)<1.55?s.pay:h.surgeUntil>g.time?s.blocked:g.time<a.counterUntil?s.counter:r?s.raid:leader?.special==='sniper'&&leader.aim?s.sniper:h.jammed?s.jammer:g.shields?s.guard:g.boss?
    (g.weak>0?s.break:g.time<g.alertUntil&&g.attackName?c.moves[g.attackName]:g.broken?s.tip:g.partSide===1?l.partRight:l.partLeft):
    fresh?(fresh.kind==='rescue'?s.shield:g.expedition?expedition.stabilized:s.repairOn):g.objective==='exit'?s.evac:
    g.rescue==='escort'?s.carry:g.showWorker?s.fetch:g.showPanel?s.repair:g.expedition?.active?expeditionHint(g):
    h.hotUntil-g.time>7.5?s.overdrive:offer&&g.time%12<4?s.call:h.cores.length?s.drops:leader?.special==='splitter'?s.splitter:!a.main?s.collect:a.won?s.evac:countdown+s.seconds);
  return <>
    <div className="wr-order ls-order" data-alert={m?g.time<m.lock?'bait':'leave':r?'raid':''}>
      {g.boss&&<b>{a.final?s.boss:s.mid}</b>}{order}
      {(r||g.boss)&&<progress max={r?a.raiderMax:a.bossMax} value={(r||g.boss)!.hp}/>}
    </div>
    <aside className="ls-status">
      <b>{!!g.guard&&<ShieldCheck size={13}/>} {s.north} {'◆'.repeat(a.hull)}{'◇'.repeat(3-a.hull)}　{a.chain>1?a.chain+' '+s.streak:''}</b>
      <span>LV.{a.level}　{a.goalMet?s.full:a.xp+' / '+a.need}</span>
      <progress aria-label={s.xp} max={a.need||1} value={a.goalMet?1:a.xp}/>
      {field?.complete&&reserve&&<span className="ls-field-support" data-fired={justUsed} title={reserve[1]}>{justUsed?support.active:used===undefined?support.ready:support.used} · {reserve[0]}</span>}
      {a.main&&<strong>{a.legend?'★ '+s.ultimate[a.legend][0]:s.gear[a.main][0]+' '+a.ranks[a.main]}</strong>}
      {a.secondary&&<span>+ {s.gear[a.secondary][0]} {a.ranks[a.secondary]}</span>}
      {h.module&&<span className="ls-weapon" data-signal={rail}>
        {s.kit[h.module][0]}{h.upgraded?' ★':''} {rail?s[rail]:h.module==='scanner'?h.mines.length+'/4':h.untilShot(g.time).toFixed(1)+s.seconds}
      </span>}
      {h.module&&<span>{s.core} {h.available}{h.upgraded?'':'/3'} {h.hotUntil>g.time?' ×2':''}</span>}
      {a.rush&&<em>{s.surge} ×1.66</em>}
    </aside>
  </>;
}
export function ShiftReport({g,paused,back,go,log,next}:Props&{paused:boolean;back:()=>void;go:()=>void;log:Journal;next?:()=>void}){
  const [details,setDetails]=useState(false);
  const a=g.shift!,clear=g.status==='clear';
  const cause=!a.hull?s.breach:g.status==='down'?s.tip:g.expedition&&!g.expedition.complete?expeditionHint(g):!a.won?s.unfinished:g.rescue!=='safe'?s.noRescue:!g.switched?s.noSwitch:s.out;
  return <section className="wr-end ls-report">
    <small>{s.title}　/　{c.crew[g.operator][0]}　LV.{a.level}</small>
    <h2>{paused||g.status==='active'?c.pause:c[g.status]}</h2>
    <p>{c.score} {g.score}　{c.count} {g.kills}　{s.bestChain} {a.peak}</p>
    {!paused&&<p>{clear?s.safeReturn:cause}</p>}
    {!paused&&clear&&<p><b>{next?expedition.keepGoing:expedition.reportEnd}</b> · {expedition.sites[g.site].relay}</p>}
    {!paused&&<button type="button" className="ls-disclosure" aria-expanded={details} aria-controls="ls-result-details" onClick={()=>setDetails(!details)}>{s.details}</button>}
    <div id="ls-result-details" hidden={!details||paused}>
    <p>{a.early?s.summoned+' · ':''}{s.stopped} {a.stops}　{s.assists} {a.deflected}　{s.hit} {g.hits}</p>
    {a.arsenal.module&&<p>{s.kit[a.arsenal.module][0]} · {s.hits} {a.arsenal.hits}　{s.core} {a.arsenal.recovered}{a.early?' · '+s.summoned:''}　{s.collection} {log.builds?.length??0}/9</p>}
    {g.expedition?.supportUsedAt!==undefined&&<p>{support.used} · {support.sites[g.expedition.site][0]}</p>}
    {g.operation.total>0&&<p>{lens.site[g.site][0]} ×{g.operation.total} · {lens.hit} {g.operation.hits}　+{g.operation.bonus}</p>}
    {a.legend&&<p className="wr-stars">★ {s.ultimate[a.legend][0]}　{s.legendTime} {Math.floor(g.time-a.legendAt)}{s.seconds}　{s.after} {a.legendKills}</p>}
    {clear&&a.legend&&<p>{s.unlocked} · {s.gear[a.legend][0]}　{s.wins} {log.wins.length}/3</p>}
    </div>
    {paused&&<><p>{g.expedition?expedition.sites[g.site].lead:s.brief}<br/>{s.defend} · {s.tip}</p>
      <p>{gear.filter(k=>a.ranks[k]).map(k=>s.gear[k][0]+' '+a.ranks[k]).join(' · ')}</p></>}
    <div className="wr-row">{!paused&&clear&&next&&<button className="wr-go" onClick={next}>{expedition.next}<ArrowRight/></button>}
      <button className={!paused&&clear&&next?undefined:"wr-go"} onClick={go}>{paused?c.resume:c.retry}<ArrowRight/></button>
      <button onClick={back}>{s.back}</button></div>
  </section>;
}

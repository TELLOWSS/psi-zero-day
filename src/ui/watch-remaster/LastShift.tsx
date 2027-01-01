import x from '../../../content/localization/watch-trials-ko.json';
import tac from '../../../content/localization/watch-tactics-ko.json';
import {KitButton} from '../WatchKit';
import kitText from '../../../content/localization/watch-gear-ko.json';
import {kitStyle} from '../watch-gear-index';
import {remasterKit} from './kit';
import {reserveGoal} from '../../engine/watch-sortie';
import sortie from '../../../content/localization/watch-sortie-ko.json';
import {ChipLabel,CircuitBook,CounterReport} from './Counter';
import counterText from '../../../content/localization/watch-counter-ko.json';
import {UpgradeCard} from './UpgradeCard';
import {badges,isOuter,nextMission,type Mission} from '../../engine/watch-route';
import route from '../../../content/localization/watch-route-ko.json';
import {numberOf,info,panelName,Medals} from './RouteBoard';
import lens from '../../../content/localization/watch-field-ko.json';
import {useState,type ReactNode} from 'react';
import {ArrowRight,RadioTower,ShieldCheck} from 'lucide-react';
import {gear,type Gear} from '../../engine/watch-campaign';
import {callRadius} from '../../engine/watch-shift';
import {milestoneState} from '../../engine/watch-expedition';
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

export function ShiftBrief({trials,crew,log,start,starter,select,classic,menu,site='harbor',extraOptions}:{
  trials?:()=>void;crew:ReactNode;log:Journal;start:()=>void;starter?:Weapon;select:(w?:Weapon)=>void;classic:()=>void;menu:()=>void;site?:Mission;extraOptions?:ReactNode
}){
  const [open,setOpen]=useState(false);
  const [options,setOptions]=useState(false);
  const [circuits,setCircuits]=useState(false);
  if(circuits)return <CircuitBook back={()=>setCircuits(false)}/>;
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
  const harbor=site==='harbor',data=info(site);
  return <section className="wr-brief ls-intro" data-expedition={!harbor}>
    <small><b>{harbor?s.tag:expedition.campaign+' '+numberOf(site)+'/12'}</b> {data.name}</small>
    <span className="ls-cinematic-title" aria-hidden="true">SIGNAL<br/> WATCH <em>REMASTER</em></span>
    <h1>{harbor?s.title:data.name}</h1>
    {isOuter(site)?<p><b>{data.danger}</b><br/>{data.story}<br/><small>{route.entry}</small></p>:harbor?<p><b>{s.mission}</b><br/>{s.brief}</p>:<p><b>{expedition.plan}</b><br/>{expedition.sites[site].lead}<br/><small>{support.lead} · {support.sites[site][1]}</small></p>}
    {!log.best&&<span className="ls-beginner-tip" data-beginner="true">처음이신가요? 2분 중계전은 옵션에서 바로 열 수 있습니다.</span>}
    <div className="wr-row ls-primary-row">
      <button type="button" className="wr-go ls-cinematic-entry" onClick={start}>
        <b>{s.launch}<ArrowRight size={16}/></b><span>{route.defense} · 5:45</span></button>
      <button type="button" className="wr-select" onClick={menu}>{c.mission}</button>
      <button type="button" className="ls-disclosure" aria-expanded={options} aria-controls="ls-launch-options" onClick={()=>setOptions(!options)}>{s.options}</button>
    </div>
    <div id="ls-launch-options" hidden={!options} className="ls-launch-options">
      <button type="button" className="ls-classic" onClick={classic}>
        <b>{s.classic} · {route.relay}<ArrowRight size={14}/></b><span>{route.shortGoal} · 2:00</span></button>
      {trials&&<button type="button" className="wx-open" onClick={trials}>{x.open}</button>}
      {extraOptions}
      <KitButton entries={remasterKit} remaster/>
      {crew}
      <span className="rt-help">{route.short} · {route.speedRule}<br/>{route.long} · {route.longRule}</span>
      {!!log.wins.length&&<nav aria-label={s.starter}>
        <button aria-pressed={!starter} onClick={()=>select()}>{s.bare}</button>
        {log.wins.map(k=><button key={k} aria-pressed={starter===k} onClick={()=>select(k)}>{s.gear[k][0]}</button>)}
      </nav>}
      <button type="button" className="ls-open" onClick={()=>setCircuits(true)}>{counterText.book}　›</button>
      <button type="button" className="ls-open" onClick={()=>setOpen(true)}>{s.collection}　{log.builds?.length??0} / 9　›</button>
    </div>
    <footer>{log.best?s.wins+' '+log.wins.length+'/3　'+c.best+' '+log.best+'　'+s.bestChain+' '+log.chain:s.startHint}</footer>
  </section>;
}
const colors={split:'#55f8ff',shield:'#ffc057',boots:'#d6a5ff',boost:'#ff926c',scanner:'#82ffbc',capacitor:'#81bdff'};
function Item({k,row}:{k:Gear;row:number}){
  const family=row===3?'legend':row===1?'kit':'shift';
  return <i className="ls-art kit-art" aria-hidden="true" style={kitStyle(family+'_'+k)}/>;
}
type Props={g:WestGate};
export function ShiftDraft({g,pick,log}:Props&{pick:(k:Gear)=>void;log:Journal}){
  const a=g.shift!;
  return <section className="ls-draft" data-special={a.special}>
    <small><RadioTower size={16}/>{numberOf(g.mission)}　{info(g.mission).name}　/　LV. {a.level}</small>
    <h2>{route.long}　{a.special?s.legend:a.moduleDraft?s.kitTitle:!a.main?s.select:s.upgrade}</h2>
    <p>{a.special?s.replace:a.moduleDraft?s.kitHint:!a.main?route.lab:a.legend?s.pick:route.nextLegend}<span className="kit-keys">　·　{kitText.keys}</span></p>
    <div>{g.choices.map((k,i)=>{
      const n=a.ranks[k],u=a.special?s.ultimate[k as Weapon]:undefined;
      const kit=a.moduleDraft?s.kit[k as Module]:undefined;
      const row=u?3:kit?1:weapons.some(w=>w===k)?0:2;
      const achieved=a.moduleDraft&&log.builds?.includes(a.main+'-'+k)||a.special&&log.builds?.includes(k+'-'+a.arsenal.module);
      const name=kit?.[0]??u?.[0]??s.gear[k][0],stat=kit?.[1]??u?.[1]??s.gear[k][2]!.replace('{n}',a.stat(k,n+1,g));
      const tier=achieved?'✓ '+s.cleared:u?'★ MAX':kit?s.slot:'LV. '+n+' → '+(n+1);
      const focus=u&&a.main?(a.main===k?s.focus+' +'+n*5+'%':s.gear[a.main][0]+' '+Math.min(2,a.ranks[a.main])+' '+s.keep):'';
      const transition=k===a.main&&!a.legend?' → '+s.ultimate[a.main][0]:'';
      const hint=u?u[2]+' · '+focus:kit?kit[2]:s.gear[k][1]+transition;
      return <UpgradeCard chip={<ChipLabel g={g} index={i}/>} key={k} item={k} index={i} slot={row} tone={colors[k]} art={<Item k={k} row={row}/>}
        tier={tier!} name={name!} effect={stat!} hint={hint!} choose={pick}/>;
    })}</div>
  </section>;
}

export function expeditionAction(g:WestGate){
  const route=g.expedition,active=route?.active;
  if(!route||!active)return '';
  const {opensIn,inside,wait}=milestoneState(active,g.player,g.time);
  const timed=(text:string,t:number)=>text.replace('{time}',(Math.ceil(t*10)/10).toFixed(1));
  return opensIn?expedition.locked.replace('{time}',String(Math.ceil(opensIn))):
    !inside?expedition.walk:
    wait?timed(expedition.wait,wait):
    active.seconds?timed(route.progress?expedition.holding:expedition.release,active.seconds-route.progress):
    active.action==='pulse'&&g.charge<100?expedition.charge:
    active.action==='dash'&&g.dash>0?timed(expedition.cooling,g.dash):
    expedition.actions[active.action];
}

export function expeditionHint(g:WestGate){
  const route=g.expedition;
  return route?.active?expedition.sites[route.site].steps[route.index]+' · '+expeditionAction(g):'';
}
export function sortieMessage(g:WestGate){
  const jobs=g.shift?.sorties;
  if(!jobs)return;
  const {active,prize,noticeUntil}=jobs;
  if(active)return sortie.optional+' · '+sortie.task[active.kind]+(active.kind==='circuit'?' '+active.step+'/3':'')+' · '+Math.ceil(active.until-g.time)+sortie.seconds;
  if(prize&&g.time<noticeUntil)return sortie.reward[prize];
}
export function ShiftHud({g,repair}:Props&{repair?:()=>void}){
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
  const front=g.machinery?.front,data=info(g.mission);
  const warning=front&&!g.switched?data.danger+' '+(front.until-g.time).toFixed(1):'';
  const sprint=a.sprintCountdown(g.time);
  const raid=!Number.isFinite(sprint)?s.raid:sprint>0?route.sprint+' '+sprint.toFixed(1):route.rush;
  const sideOrder=!r&&!g.boss&&!g.showWorker&&!g.showPanel&&g.rescue!=='escort'&&!fresh&&sortieMessage(g);
  const order=alert||warning||sideOrder||(offer&&distance(g.player,a.callPoint)<=callRadius?s.pay:h.surgeUntil>g.time?s.blocked:g.time<a.counterUntil?s.counter:r?raid:leader?.special==='sniper'&&leader.aim?s.sniper:h.jammed?s.jammer:g.shields?s.guard:g.boss?
    (g.weak>0?s.break:g.time<g.alertUntil&&g.attackName?c.moves[g.attackName]:g.broken?s.tip:g.partSide===1?l.partRight:l.partLeft):
    fresh?(fresh.kind==='rescue'?s.shield:g.machinery?route.electric:g.expedition?expedition.stabilized:s.repairOn):g.objective==='exit'?s.evac:
    g.rescue==='escort'?s.carry:g.showWorker?s.fetch:g.showPanel?g.machinery?panelName(g)+(g.machinery.linked?' · 2/2':' · 1/2'):s.repair:g.expedition?.active?expeditionHint(g):
    h.hotUntil-g.time>7.5?s.overdrive:offer&&g.time%12<4?s.call:h.cores.length?s.drops:leader?.special==='splitter'?s.splitter:!a.main?s.collect:a.won?s.evac:g.machinery&&g.time<78?route.pending+' '+Math.ceil(78-g.time)+s.seconds:countdown+s.seconds);
  return <>
    <div className="wr-order ls-order" data-sortie-order={!!sideOrder&&order===sideOrder} data-alert={m?g.time<m.lock?'bait':'leave':warning?'leave':r?'raid':''}>
      {g.boss&&<b>{a.final?data.boss:s.mid} {g.strategy.rage?'Ⅲ':g.secondPhase&&tac.second}</b>}{order}
      {(r||g.boss)&&<progress max={r?a.raiderMax:a.bossMax} value={(r||g.boss)!.hp}/>}
    </div>
    {a.canRepair&&<button className="rt-repair" onClick={repair} title={route.trade}>
      {route.repair}<small>{route.repairCost}{h.available>=3&&h.available<5?route.loseBoost:' · F'}</small></button>}
    <aside className="ls-status">
      <b>{!!g.guard&&<ShieldCheck size={13}/>} <span className="ls-north">{s.north}</span> {'◆'.repeat(a.hull)}{'◇'.repeat(3-a.hull)}{a.chain>1&&<span className="ls-extra">　{a.chain} {s.streak}</span>}</b>
      <div className="rt-progress ls-steps">{(field?[route.panel,route.rescue]:[route.rescue,route.panel]).concat(route.chief,route.gate).map(name=>
        <span key={name} data-ok={name===route.rescue?g.rescue==='safe':name===route.panel?g.switched:name===route.chief&&a.won}>
          {name}{name===route.panel&&g.machinery?.linked&&!g.switched?'½':''}</span>)}</div>
      <span className="ls-lv">LV.{a.level}　<span className="ls-extra">{a.goalMet?s.full:a.xp+' / '+a.need}</span></span>
      <progress aria-label={s.xp} max={a.need||1} value={a.goalMet?1:a.xp}/>
      {field?.complete&&reserve&&<span className="ls-field-support" data-fired={justUsed} title={reserve[1]}>{justUsed?support.active:used===undefined?support.ready:support.used} · {reserve[0]}</span>}
      {a.main&&<strong className="ls-extra"><i className="kit-hud" aria-hidden="true" style={kitStyle(a.legend?'legend_'+a.legend:'shift_'+a.main)}/>{a.legend?'★ '+s.ultimate[a.legend][0]:s.gear[a.main][0]+' '+a.ranks[a.main]}</strong>}
      {a.secondary&&<span className="ls-extra">+ {s.gear[a.secondary][0]} {a.ranks[a.secondary]}</span>}
      {h.module&&<span className="ls-weapon ls-extra" data-signal={rail}>
        <i className="kit-hud" aria-hidden="true" style={kitStyle('kit_'+h.module)}/>{s.kit[h.module][0]}{h.upgraded?' ★':''} {rail?s[rail]:h.module==='scanner'?h.mines.length+'/4':h.untilShot(g.time).toFixed(1)+s.seconds}
      </span>}
      {h.module&&<span className="ls-extra">{s.core} {h.available}{h.upgraded?'':'/3'} {h.hotUntil>g.time?' ×2':''}</span>}
      {(a.sorties.reserve||!a.final&&a.sorties.started>0)&&<span className="ls-extra">{sortie.reserve} {a.sorties.reserve?'✓ '+sortie.ready:a.sorties.completed+'/'+reserveGoal}</span>}
      {a.rush&&<em>{s.surge} ×1.66</em>}
    </aside>
  </>;
}
export function ShiftReport({g,paused,back,go,log,next,complete}:Props&{paused:boolean;back:()=>void;go:()=>void;log:Journal;next?:()=>void;complete?:boolean}){
  const [details,setDetails]=useState(false);
  const a=g.shift!,clear=g.status==='clear',id=g.mission,data=info(id),target=nextMission(id);
  const cause=!a.hull?s.breach:g.status==='down'?s.tip:g.expedition&&!g.expedition.complete?expeditionHint(g):!a.won?s.unfinished:g.rescue!=='safe'?s.noRescue:!g.switched?g.machinery?panelName(g):s.noSwitch:s.out;
  return <section className="wr-end ls-report">
    <small>{route.defense} · {numberOf(id)}　{data.name}　/　{c.crew[g.operator][0]}　LV.{a.level}</small>
    <h2>{paused||g.status==='active'?c.pause:c[g.status]}</h2>
    <CounterReport g={g} paused={paused}/>
    <p>{c.score} {g.score}　{c.count} {g.kills}　{s.bestChain} {a.peak}</p>
    {!paused&&<p>{clear?s.safeReturn:cause}</p>}
    {!paused&&clear&&<><div className="rt-achievements"><Medals value={badges(g)}/>
      <span>{route.safe}</span><span data-missed={!a.intact}>{route.intact}</span><span data-missed={!g.operation.total}>{route.field}</span></div>
      <p className="rt-story"><b>{complete?route.complete:next?expedition.keepGoing:route.chapterEnd}</b> · {complete?route.end:isOuter(id)||id==='offshore'?data.after:expedition.sites[id].relay}</p></>}
    {!paused&&<button type="button" className="ls-disclosure" aria-expanded={details} aria-controls="ls-result-details" onClick={()=>setDetails(!details)}>{s.details}</button>}
    <div id="ls-result-details" hidden={!details||paused}>
    {a.sorties.started>0&&<p>{sortie.report} {a.sorties.completed} / {a.sorties.started}　+{a.sorties.points}</p>}
    {a.repaired&&<p>{route.repaired} · {route.repairCost}</p>}
    <p>{a.early?s.summoned+' · ':''}{s.stopped} {a.stops}　{s.assists} {a.deflected}　{s.hit} {g.hits}</p>
    {a.arsenal.module&&<p>{s.kit[a.arsenal.module][0]} · {s.hits} {a.arsenal.hits}　{s.core} {a.arsenal.recovered}{a.early?' · '+s.summoned:''}　{s.collection} {log.builds?.length??0}/9</p>}
    {g.expedition?.supportUsedAt!==undefined&&<p>{support.used} · {support.sites[g.expedition.site][0]}</p>}
    {g.operation.total>0&&<p>{data.device} ×{g.operation.total} · {lens.hit} {g.operation.hits}　+{g.operation.bonus}</p>}
    {!!g.machinery?.catches&&<p>{route.caught} {g.machinery.catches}</p>}
    {a.legend&&<p className="wr-stars">★ {s.ultimate[a.legend][0]}　{s.legendTime} {Math.floor(g.time-a.legendAt)}{s.seconds}　{s.after} {a.legendKills}</p>}
    {clear&&a.legend&&<p>{s.unlocked} · {s.gear[a.legend][0]}　{s.wins} {log.wins.length}/3</p>}
    </div>
    {paused&&<><p>{g.machinery?route.entry:g.expedition?expedition.sites[g.site].lead:s.brief}<br/>{s.defend} · {s.tip}</p>
      <p>{route.trade}</p>
      <p>{sortie.guide}</p>
      <p>{gear.filter(k=>a.ranks[k]).map(k=>s.gear[k][0]+' '+a.ranks[k]).join(' · ')}</p></>}
    <div className="wr-row">{!paused&&clear&&next&&<button className="wr-go" onClick={next}>{expedition.next}{target?' · '+info(target).name:''}<ArrowRight/></button>}
      <button className={!paused&&clear&&next?undefined:"wr-go"} onClick={go}>{paused?c.resume:c.retry}<ArrowRight/></button>
      <button onClick={back}>{s.back}</button></div>
  </section>;
}

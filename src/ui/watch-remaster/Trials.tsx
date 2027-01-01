import strategyText from '../../../content/localization/watch-strategy-ko.json';
import {Week} from './Strategy';
import type {Vault} from '../../engine/watch-strategy';
import {useState} from 'react';
import {ArrowLeft,ArrowRight,Award,Check,Infinity as Endless,LockKeyhole,Radar,Swords} from 'lucide-react';
import {contracts,formats,medals,recordId,rushLength,sealTime,type Dispatch,type Medal,type Service} from '../../engine/watch-trials';
import {missions} from '../../engine/watch-route';
import type {WestGate} from '../../engine/watch-remaster';
import {image,info,numberOf} from './RouteBoard';
import {CounterReport} from './Counter';
import levels from '../../../content/localization/survivors-challenge-ko.json';
import c from '../../../content/localization/watch-remaster-ko.json';
import x from '../../../content/localization/watch-trials-ko.json';
import './trials.css';

const icons={survival:Endless,rush:Swords,secret:Radar};
export function commander(g:WestGate){
  const a=g.trial;
  return a?.format==='secret'?x.boss[g.mission]:info(a?.commander??g.mission).boss;
}
export function Trials({g,vault,service,back,start,equip}:{g:WestGate;vault:Vault;service:Service;back:()=>void;start:(d:Dispatch)=>void;equip:(id?:Medal)=>void}){
  const [run,set]=useState<Dispatch>({format:g.trial?.format??'survival',contract:g.trial?.contract??'calm'});
  const [week,selectWeek]=useState(g.trial?.config.week!==undefined);
  const [shelf,show]=useState(false);
  const {format,contract}=run,id=g.mission,record=service.records[recordId(id,g.difficulty,run)];
  const title=service.title;
  return <section className="wx-room">
    <div className="wx-panel">
      <div className="wx-nav">
        <button onClick={back} aria-label={x.return}><ArrowLeft size={18}/></button>
        <button aria-pressed={!shelf&&!week} onClick={()=>{selectWeek(false);show(false)}}>{x.open}</button>
        <button aria-pressed={week} onClick={()=>{selectWeek(true);show(false)}}>{strategyText.weekly}</button>
        <button aria-pressed={shelf} onClick={()=>{selectWeek(false);show(true)}}><Award size={16}/>{x.collection}　{service.earned.length}/{medals.length}</button>
      </div>
      <div className="wx-banner">
        <i style={image(id)}/>
        <small>{numberOf(id)}　/　{levels[g.difficulty]}　·　{c.crew[g.operator][0]}</small>
        <h2>{shelf?x.collection:info(id).name}</h2>
        <b>{title?'◆ '+x.medals[title][0]+'　':''}{x.hunt}　{service.secrets.length}/{missions.length}</b>
      </div>
      {week?<Week vault={vault} start={start}/>:shelf?<><p>{x.wear} {x.target}</p><div className="wx-shelf">{medals.map(m=>{
        const earned=service.earned.includes(m);
        return <button key={m} disabled={!earned} aria-pressed={title===m} onClick={()=>equip(title===m?undefined:m)}>
          {earned?title===m?<Check/>:<Award/>:<LockKeyhole/>}<span>{x.medals[m][0]}<small>{x.medals[m][1]}</small></span>
        </button>;
      })}</div></>:<>
        <div className="wx-modes">{formats.map(f=>{
          const Icon=icons[f];
          return <button key={f} aria-pressed={format===f} onClick={()=>set({...run,format:f})}>
            <Icon/><b>{x.modes[f]}</b><small>{x.duration[f]}</small>
          </button>;
        })}</div>
        <p>{x.rule[format]} {format==='secret'&&<b>{service.secrets.includes(id)?'✓ '+x.boss[id]:x.search}</b>}</p>
        <strong>{x.contract}</strong>
        <div className="wx-weather">{contracts.map(k=><button key={k} aria-pressed={contract===k}
          onClick={()=>set({...run,contract:k})}>{x.weather[k]}</button>)}</div>
        <p>{x.hazard[contract]}{contract!=='calm'&&<b> {x.pay} · {format==='survival'?x.five:x.win} {x.bonus}</b>}</p>
        <div className="wx-foot">
          <span>{c.record}<b>{record?(format==='survival'?record.progress+x.wave:record.progress+(format==='rush'?'/12':'/4'))+' · '+record.score.toLocaleString():'—'}</b></span>
          <button className="wx-go" onClick={()=>start(run)}>{x.dispatch}<ArrowRight size={18}/></button>
        </div>
      </>}
    </div>
  </section>;
}

export function TrialHud({g}:{g:WestGate}){
  const a=g.trial!,s=a.seal,wait=a.until-g.time;
  return <div className="wr-order wx-order">
    <b>{a.format==='survival'?x.wave+' '+Math.max(1,a.round):a.format==='rush'?x.kills+' '+a.bossWins+'/'+rushLength:
      s?x.trace+' '+s.index+'/3':x.hunt}</b>
    {s?x.seals[s.action]:g.boss?commander(g)+(g.strategy.rage?' Ⅲ':g.secondPhase?' Ⅱ':''):wait>0?x.rest+' '+Math.ceil(wait)+'s':
      a.format==='survival'?x.left+' '+(a.reserves+g.drones.length):x.start}
    {a.contracted&&<em>　{x.weather[a.contract]}{a.gust>0?' →':a.gust<0?' ←':''}</em>}
    {g.boss&&<progress aria-label={commander(g)} max={g.bossCapacity} value={g.boss.hp}/>}
    {s?.action==='hold'&&<progress aria-label={x.trace} max={sealTime} value={a.hold}/>}
  </div>;
}

export function TrialReport({g,paused,go,back,extract,title}:{g:WestGate;paused:boolean;go:()=>void;back:()=>void;extract:()=>void;title?:Medal}){
  const a=g.trial!;
  return <section className="wr-end wx-report">
    <small>{a.config.week!==undefined&&strategyText.weekly+' · '}{x.modes[a.format]} · {x.weather[a.contract]} {title&&'◆ '+x.medals[title][0]}</small>
    <h2>{paused||g.status==='active'?c.pause:g.status==='clear'&&a.format==='survival'?x.evacuated:c[g.status]}</h2>
    <p>{a.format==='survival'?a.completed+x.wave:a.format==='rush'?a.bossWins+'/'+rushLength+' '+x.kills:a.progress+'/4'}　{c.score} {g.score.toLocaleString()}　{a.record&&x.new} {a.paid&&x.complete}</p>
    <CounterReport g={g} paused={paused}/>
    <div className="wr-row">
      <button className="wr-go" onClick={go}>{paused?c.resume:c.retry}</button>
      {paused&&a.canExtract&&<button onClick={extract}>{x.extract}</button>}
      <button onClick={back}>{paused?x.abandon:x.open}</button>
    </div>
  </section>;
}

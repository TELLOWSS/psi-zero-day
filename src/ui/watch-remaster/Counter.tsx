import strategyText from '../../../content/localization/watch-strategy-ko.json';
import {StrategyReport} from './Strategy';
import {Rewards} from './Locker';
import {comboWindow} from '../../engine/watch-tactics';
import {Debrief} from './Tactics';
import tac from '../../../content/localization/watch-tactics-ko.json';
import {Cpu,Check} from 'lucide-react';
import {amount,catalog,collection,outputs,pairs,triggers,type Chip} from '../../engine/watch-counter';
import {inGap} from '../../engine/watch-counter';
import type {WestGate} from '../../engine/watch-remaster';
import c from '../../../content/localization/watch-counter-ko.json';
import './counter.css';

const key='psi.watch.remaster.circuit.v1';
export function loadCircuits(){
  try{return collection(JSON.parse(localStorage.getItem(key)??'[]'))}catch{return []}
}
export function recordCircuits(g:WestGate){
  const next=collection([...loadCircuits(),...g.counter.unlocked]);
  localStorage.setItem(key,JSON.stringify(next));
}
function benefit(chip:Chip,linked:boolean){
  return c.outputs[chip.output]+amount(chip,linked)+c.units[chip.output];
}
export function ChipLabel({g,index}:{g:WestGate;index:number}){
  const chip=g.counter.offers(g)[index];
  const trait=g.strategy.offer(index);
  const label=trait&&<small className="ws-trait">{strategyText.trait} · {strategyText.traits[trait]}</small>;
  if(!chip)return label?<em className="wc-chip">{label}</em>:null;
  const linked=g.counter.linked(chip);
  return <em className="wc-chip" data-grade={chip.tier} title={c.rule}>
    <Cpu size={13}/>{c.grade[chip.tier]} {linked?' · '+c.link+' ×1.5':''}
    <small>{c.triggers[chip.trigger]} → {benefit(chip,linked)}</small>{label}
  </em>;
}
export function CircuitBook({back}:{back:()=>void}){
  const known=loadCircuits();
  return <section className="wc-book">
    <div><button onClick={back}>{c.back}</button>
      <h2>{c.book}　{catalog.filter(id=>known.includes(id)).length}/30</h2>
      <p>{c.collect}</p>
      <table><thead><tr><th>{c.circuit}</th>{outputs.map(o=><th key={o}>{c.outputs[o].split(' ')[0]}</th>)}</tr></thead>
        <tbody>{triggers.map(t=><tr key={t}><th>{c.triggers[t]}</th>{outputs.map(o=>
          <td key={o}>{known.includes(t+'-'+o)?<Check size={16}/>:<span aria-label={c.unknown}>·</span>}</td>)}</tr>)}</tbody>
      </table>
      <p>{c.detail}</p>
      <h3>{c.link}　{pairs.filter(id=>known.includes(id)).length}/15</h3>
      <p>{c.rule}</p>
      <div>{pairs.map(id=><span key={id} data-lit={known.includes(id)}>{known.includes(id)?
        triggers.filter(t=>id.split('-').includes(t)).map(t=>c.triggers[t]).join(' + '):c.closed}</span>)}</div>
      <p>{c.guide} {c.timing}</p>
    </div>
  </section>;
}
export function CounterHud({g}:{g:WestGate}){
  const a=g.counter,r=a.ring,left=a.danger(g),time=a.remaining(g.time);
  const ready=left<=a.window&&!g.dash;
  const wave=r&&!r.resolved;
  const proc=a.proc&&a.procUntil>g.time?a.proc:undefined;
  const a5=g.tactics;
  const text=ready?c.dodge:time?c.perfect+' ×'+a.chain+'  /  '+c.ready+' '+time.toFixed(1):
    wave?(inGap(r,g.player)?c.warning:c.ring):a5.squad?tac.trap:
    g.time-a5.lastReturn<.95?tac.hit+' ×'+a.chain:
    a5.combo>=2&&g.time-a5.lastKill<1.15?tac.combo+' ×'+a5.combo:proc?benefit(proc,a.linked(proc)):g.time<5?c.hint:'';
  return text?<div className="wc-action" data-state={ready?'ready':time?'return':wave?'wave':g.time-a5.lastReturn<.95?'return':'tip'}>{text}</div>:null;
}
export function CounterReport({g,paused}:{g:WestGate;paused:boolean}){
  const a=g.counter;
  return <>{!paused&&<><Debrief g={g}/><Rewards g={g}/></>}<StrategyReport g={g} paused={paused}/><div className="wc-report">
    {paused?<>{c.hint}<br/>{c.timing}<br/>{tac.combo} · {comboWindow}{tac.comboRule}</>:<>{c.perfect} {a.count}　{c.chain} ×{a.peak}　{c.bonus} +{Math.round(a.points*g.rules.reward*(g.trial?.multiplier??1))}</>}
    {paused&&a.chips.map(k=><div key={k.trigger}>{c.triggers[k.trigger]} → {benefit(k,a.linked(k))} {a.linked(k)?c.link:''}</div>)}
  </div></>;
}

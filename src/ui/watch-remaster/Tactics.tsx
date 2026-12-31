import {ArrowRight,Crosshair,RadioTower,ShieldCheck,Trophy} from 'lucide-react';
import {comboWindow,distinction,secureRadius,type Assignment} from '../../engine/watch-tactics';
import type {WestGate} from '../../engine/watch-remaster';
import c from '../../../content/localization/watch-tactics-ko.json';
import copy from '../../../content/localization/watch-remaster-ko.json';
import './tactics.css';

export function Transmission({g,reply}:{g:WestGate;reply:(choice:Assignment|'pass')=>void}){
  const a=g.tactics,call=c.calls[g.mission],kit=c.gear[g.operator];
  return <section className="wt-radio" aria-label={c.choose}>
    <div>
      <small><RadioTower size={17}/>{c.radio}　/　{c.choose} · {a.duration}{c.seconds}</small>
      <h2>{call[0]}</h2>
      <div className="wt-choices">
        <button autoFocus onClick={()=>reply('secure')}>
          <b><ShieldCheck size={17}/>01　{c.secure}</b>
          <strong>{call[1]}</strong>
          <span>{c.pad} {a.spec.hold}{c.seconds}</span>
          <em>{c.guard}</em>
        </button>
        <button onClick={()=>reply('intercept')}>
          <b><Crosshair size={17}/>02　{c.intercept}</b>
          <strong>{c.enemy} {a.quota}{c.destroy}</strong>
          <span>{c.after}</span>
          <em>{c.boost}</em>
        </button>
      </div>
      <div className="wt-kit">{c.unlock}　<b>{kit[0]}</b> · {kit[1]}<br/>{c.reuse.replace("{seconds}",String(g.moduleCooldown))}</div>
      <footer>{c.freeze}<button onClick={()=>reply('pass')}>{c.pass}<ArrowRight size={15}/></button></footer>
    </div>
  </section>;
}

export function RadioHud({g,yaw,open}:{g:WestGate;yaw:number;open:()=>void}){
  const a=g.tactics,left=Math.ceil(a.until-g.time);
  if(a.state==='offer')return <button className="wt-offer" onClick={open}><RadioTower size={17}/>{c.radio} · {left}s <kbd>R</kbd></button>;
  const dx=a.point.x-g.player.x,dz=a.point.z-g.player.z;
  const secure=a.order==='secure',distance=Math.hypot(dx,dz);
  if(a.state==='active')return <div className="wt-route">
    {secure&&distance>secureRadius&&<ArrowRight size={17} style={{transform:'rotate('+(Math.atan2(dz,dx)+yaw)+'rad)'}}/>}
    {secure?c.secure+' '+Math.ceil(distance)+'m':c.intercept+' '+Math.round(a.progress(g)*a.quota)+'/'+a.quota} · {left}s
    <progress max={1} value={a.progress(g)}/>
  </div>;
  if(g.time-a.activated<2.2)return <div className="wt-route">{c.gear[g.operator][0]} · {c.online}</div>;
  if(a.state==='expired'&&a.order&&g.time-a.until<1.6)return <div className="wt-route">{c.expired}</div>;
  return null;
}

export function Debrief({g}:{g:WestGate}){
  const a=g.tactics,medal=distinction(g);
  return <div className="wt-report" aria-label={c.analysis}>
    {medal&&<div className="wt-mvp">
      <Trophy size={22}/><strong>{c.mvp}　{copy.crew[g.operator][0]} · {c.medal[medal][0]}</strong>
      <small>{c.medal[medal][1]}</small>
    </div>}
    <div><span title={comboWindow+c.comboRule}>{c.max} ×{a.peak}</span>　{c.return} {g.counter.count?a.returns+'/'+g.counter.count:'—'}　{c.hits} {g.hits}</div>
    {!!a.accepted&&<div>{c.choose} {a.completed}/{a.accepted}　{c.gear[g.operator][0]} ×{a.uses}</div>}
  </div>;
}

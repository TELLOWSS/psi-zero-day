import { useMemo, useState } from 'react';
import type { SurvivorsGameState } from '../domain/patrol-survivors';
import { WORLD_HEIGHT, WORLD_WIDTH } from '../engine/patrol-survivors-engine';
import { Cross, Zap, RadioTower, Check, MoveRight } from 'lucide-react';
import type { RelayState } from '../domain/survivors-relay';
import { openRelay, relayRoute } from '../engine/survivors-relay';
import copy from '../../content/localization/survivors-relay-ko.json';

export function RelayBrief({stage, night, choose}: {
  stage:number; night:boolean; choose:(night:boolean)=>void;
}) {
  return <section className="night-brief">
    <div className="night-switch" role="group" aria-label={copy.operation}>
      <button type="button" aria-pressed={night} onClick={()=>choose(true)}><RadioTower size={16}/>{copy.night}</button>
      <button type="button" aria-pressed={!night} onClick={()=>choose(false)}>{copy.classic}</button>
    </div>
    {night ? <>
      <p>{copy.choice} <span>{copy[relayRoute(stage).id]}</span></p>
      <div className="night-choices">
        <span><Cross size={16}/><b>{copy.aid}</b><small>{copy.aidDetail}</small></span>
        <span><Zap size={16}/><b>{copy.power}</b><small>{copy.powerDetail}</small></span>
      </div>
    </> : <p>{copy.classicBrief}</p>}
  </section>;
}

export function RelayTracker({relay:r, time}: {relay:RelayState; time:number}) {
  const completed = r.step==='done';
  const remaining = Math.ceil((r.step==='choose'?r.until:r.deadline)-time);
  const step = r.step==='return'?copy.returnTarget:r.step==='cross'?copy.crossTarget:copy.hold;
  const status = r.feedback==='retry' && time<r.feedbackUntil ? copy.retry : completed
    ? r.history.length===3 ? copy.active : r.selected==='aid'?copy.aidDetail:copy.powerDetail
    : step;
  return <aside className="night-tracker" data-step={r.step}>
    {completed?<Check size={16}/>:<RadioTower size={16}/>}
    <b>{copy.progress} {r.history.length}/3</b>
    <span role="status">{status}</span>
    {!completed && <strong>{Math.max(0,remaining)}s</strong>}
  </aside>;
}

export function RelayRecord({relay:r}: {relay:RelayState}) {
  return <div className="night-record">
    <b><RadioTower size={16}/> {copy.night} {r.history.length}/3</b>
    {[1,2,3].map(wave=>{
      const result=r.history.find(h=>h.wave===wave);
      return <span key={wave}>W{wave} <MoveRight size={14}/> {result ? copy[result.channel] : '—'}</span>;
    })}
    <small>{r.history.length===3 ? copy.active : copy.bonus}</small>
  </div>;
}

export function RelayMap({state, ground, night}: {
  state: SurvivorsGameState; ground: string; night: boolean;
}) {
  const [wave, setWave] = useState(1);
  const r = useMemo(()=>openRelay(state,wave),[state,wave]);
  const route = relayRoute(state.stage.stageNumber);
  return <section className="night-plan" aria-label={state.stage.name}>
    <div className="night-overview">
      <img className="survivors-stage-preview" src={ground} alt={state.stage.name}/>
      {night && (['aid','power'] as const).map(channel=>{
        const {x,y} = r.stations[channel];
        return <span key={channel} data-channel={channel} aria-label={copy[channel]}
          style={{left:x/WORLD_WIDTH*100+'%',top:y/WORLD_HEIGHT*100+'%'}}>
          {channel==='aid'?<Cross size={16}/>:<Zap size={16}/>}
        </span>;
      })}
    </div>
    {night && <div className="night-plan-copy">
      <b><RadioTower size={16}/>{copy.routes[route.id]}</b>
      <p>{copy[route.id]}</p>
      <div role="group" aria-label={copy.plan}>
        {[1,2,3].map(n=><button type="button" key={n} onClick={()=>setWave(n)} aria-pressed={n===wave}>{copy.wave} {n}</button>)}
      </div>
      <small>{copy.bonus}</small>
    </div>}
  </section>;
}

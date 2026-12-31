import tac from '../../../content/localization/watch-tactics-ko.json';
import shiftCopy from '../../../content/localization/watch-shift-ko.json';
import l from '../../../content/localization/watch-legacy-ko.json';
import {useState} from 'react';
import {Check,ChevronRight} from 'lucide-react';
import {resolveCharacterBrandingUri} from '../../app/character-branding';
import {challenge,difficulties,operators,type Loadout,type Operator} from '../../engine/watch-campaign';
import c from '../../../content/localization/watch-remaster-ko.json';
import levels from '../../../content/localization/survivors-challenge-ko.json';

const portrait=(id:Operator)=>id==='safety_monitor'?'/assets/survivors/safety-monitor-v2.webp':
  resolveCharacterBrandingUri('/assets/episode01/characters/'+id.replace('_','-')+'-portrait.webp');

export function CrewButton({value,open}:{value:Loadout;open:()=>void}){
  const {operator:id,difficulty}=value;
  return <button className="wr-crew-button" onClick={open}>
    <img src={portrait(id)} alt=""/>
    <span><small>{c.setup}</small><b>{c.crew[id][0]} · {levels[difficulty]}</b></span>
    <em>{c.change}</em><ChevronRight size={16}/>
  </button>;
}

export function Crew({value,apply,harbor}:{harbor?:boolean;value:Loadout;apply:(v:Loadout)=>void}){
  const [id,setId]=useState(value.operator);
  const [level,setLevel]=useState(value.difficulty);
  const rules=challenge[level];
  return <section className="wr-crew" aria-label={c.setup}>
    <div className="wr-crew-inner">
      <div className="wr-roster">
        {operators.map((key,i)=><button key={key} aria-pressed={id===key} onClick={()=>setId(key)}>
          <img src={portrait(key)} alt=""/>
          <small>0{i+1}</small>{key===id&&<Check size={17}/>}
          <b>{c.crew[key][0]}</b>
        </button>)}
      </div>
      <div className="wr-profile">
        <div aria-live="polite"><h2>{c.crew[id][0]} <small>{c.crew[id][1]}</small></h2>
          <p>{harbor&&(id==='player'||id==='safety_monitor')?shiftCopy.passive[id]+' / '+shiftCopy.classic+' · '+c.crew[id][2]:c.crew[id][2]}</p><p className="wl-trait">Q · {l.skill[id][0]}　{l.skill[id][1]}</p>
          <p className="wt-gear">{tac.gear[id][0]} · {tac.gear[id][1]}</p></div>
        <div className="wr-levels" role="group" aria-label={c.level}>
          {difficulties.map(key=><button key={key} aria-pressed={level===key} onClick={()=>setLevel(key)}>
            {levels[key]}<small>×{challenge[key].reward.toFixed(1)}</small>
          </button>)}
        </div>
        <p className="wr-stats">{c.enemyHP} {Math.round(rules.boss*100)}% · {c.damage} {Math.round(rules.damage*100)}% · {c.scoreRate} ×{rules.reward}</p>
        <small>{c.separate}</small>
        <button className="wr-go" onClick={()=>apply({operator:id,difficulty:level})}>{c.apply}<ChevronRight/></button>
      </div>
    </div>
  </section>;
}

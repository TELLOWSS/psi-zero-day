import levels from '../../../content/localization/survivors-challenge-ko.json';
import type {Difficulty} from '../../engine/watch-campaign';
import {useState} from 'react';
import {ChevronRight,Check,Star} from 'lucide-react';
import {isOuter,missionNo,missions,outer,type Mission,type Tour} from '../../engine/watch-route';
import type {WestGate} from '../../engine/watch-remaster';
import c from '../../../content/localization/watch-remaster-ko.json';
import r from '../../../content/localization/watch-route-ko.json';
import lens from '../../../content/localization/watch-field-ko.json';
import './route.css';

export const numberOf=(id:Mission)=>String(missionNo(id)).padStart(2,'0');
export function info(id:Mission){
  if(isOuter(id)){
    const [name,code,story,first,second,danger,boss,song,after,device,effect]=r.outer[id];
    return {name,code,story,first,second,danger,boss,song,after,device,effect};
  }
  const [name,code,,danger,first,song,boss]=c.sites[id];
  return {name,code,story:r.sites[id][0],first,second:undefined,danger,boss,song,after:r.sites[id][1],
    device:lens.site[id][0],effect:lens.site[id][1]};
}
export const panelName=(g:WestGate)=>g.machinery?.linked?info(g.mission).second!:info(g.mission).first!;
export function Medals({value}:{value:number}){
  return <span className="rt-medals" aria-label={value+'/3'}>{[1,2,3].map(n=><Star size={13} key={n} fill={value>=n?'currentColor':'none'}/>)}</span>;
}
export function image(id:Mission){
  if(!isOuter(id))return {backgroundImage:'url(/watch-remaster/'+id+'.webp)',backgroundSize:'cover',backgroundPosition:'center'};
  const i=outer.indexOf(id);
  return {backgroundImage:'url(/watch-remaster/grid-two.webp)',backgroundSize:'202% 303%',backgroundPosition:(i%2?99.6:.4)+'% '+[.3,50,99.7][Math.floor(i/2)]+'%'};
}
export function RouteBoard({id,tour,select,short,difficulty}:{
  id:Mission;tour:Tour;select:(id:Mission)=>void;difficulty:Difficulty;
  short:Partial<Record<Mission,{best:number;stars:number}>>
}){
  const [tab,setTab]=useState(Number(isOuter(id)));
  const total=missions.reduce((s,k)=>s+(tour[k]?.stars??0),0);
  const count=missions.filter(k=>tour[k]).length;
  return <section className="rt-board">
    <div className="rt-heading"><h2>{r.map}</h2><b>{levels[difficulty]} · {r.long} {count}/12　★ {total}/36</b></div>
    <nav>{r.chapters.map((name,i)=><button key={name} aria-pressed={tab===i} onClick={()=>setTab(i)}>
      <small>{i?'07 – 12':'01 – 06'}</small>{name}
    </button>)}</nav>
    <p>{r.arc[tab]}</p>
    <div className="rt-grid">{missions.slice(tab*6,tab*6+6).map(k=>{
      const data=info(k),record=tour[k],score=record?.best;
      return <button key={k} data-mission={k} aria-pressed={id===k} onClick={()=>select(k)}>
        <i style={image(k)}/><small>{numberOf(k)}　{data.code}{score? <Check size={14}/>:null}</small>
        <b>{data.name}<ChevronRight size={17}/></b>
        <span>{data.danger}</span><div className="rt-stats"><Medals value={record?.stars??0}/>
          <small>{r.long} {score||'—'}　{r.short} {short[k]?.best||'—'}{short[k]?' ★'+short[k]!.stars:''}</small></div>
      </button>;
    })}</div>
    <footer>{r.long} {r.starGoal}　{r.safe}　/　{r.intact}　/　{r.field}</footer>
  </section>;
}

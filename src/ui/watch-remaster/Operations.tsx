import {missions,type Mission} from '../../engine/watch-route';
import {info} from './RouteBoard';
import {useState} from 'react';
import lens from '../../../content/localization/watch-field-ko.json';
import routeCopy from '../../../content/localization/watch-expedition-ko.json';
import {fieldRules} from '../../engine/watch-field';
import l from '../../../content/localization/watch-legacy-ko.json';
import {Activity,ArrowRight,BatteryCharging,ChevronsRight,Crosshair,Headphones,Heart,RadioTower,Scan,ShieldCheck,Star,Zap} from 'lucide-react';
import type {ReactNode} from 'react';
import levels from '../../../content/localization/survivors-challenge-ko.json';
import {type Difficulty,mastery,sites,type Site,type Records} from '../../engine/watch-campaign';
import type {WestGate} from '../../engine/watch-remaster';
import c from '../../../content/localization/watch-remaster-ko.json';
import type {Bus,Mix} from './score';

const icons={split:Crosshair,boots:ChevronsRight,boost:Zap,capacitor:BatteryCharging,scanner:Scan,shield:ShieldCheck};
export const numberOf=(site:Site)=>'0'+(sites.indexOf(site)+1);
export {Draft} from './Draft';

export function SiteMenu({site,records,select,difficulty,dispatch}:{difficulty:Difficulty;site:Site;records:Records;select:(s:Site)=>void;dispatch?:Partial<Record<Site,number>>}){
  const stats=mastery(records);
  return <section className="wr-sites">
    <small>{c.series} / {c.tag}</small>
    <h2>{dispatch?routeCopy.campaign:c.mission} · {levels[difficulty]}</h2>
    <div>{sites.map(id=><button key={id} aria-pressed={id===site} onClick={()=>select(id)}
      style={{backgroundImage:'linear-gradient(0deg,#030e19fa,transparent 93%),url(/watch-remaster/'+id+'.webp)'}}>
      <small>{numberOf(id)} / {c.sites[id][1]}</small>
      <b>{c.sites[id][0]}</b><span>{dispatch?(dispatch[id]?routeCopy.cleared+' · '+dispatch[id]:routeCopy.awaiting):[1,2,3].map(i=><Star key={i} size={15} fill={(records[id]?.stars??0)>=i?'currentColor':'none'}/>)}</span>
    </button>)}</div>
    <p><b>{c.growth}　★ {stats.stars}/18</b>　{c.health} {stats.health}　{c.startCharge} {stats.charge}%</p>
    <footer>{dispatch?routeCopy.routeHint:c.objectives+'　'+c.bonus}</footer>
  </section>;
}

type Arrangement=keyof typeof l.arrange;
export function MixPanel({site,enabled,mix,update,toggle,close,listen,demo}:{
  listen:(id:Mission,scene:Arrangement)=>void;demo:()=>void;
  site:Mission;enabled:boolean;mix:Mix;update:(m:Mix)=>void;toggle:()=>void;close:()=>void
}){
  const [song,setSong]=useState(site);
  const [section,setSection]=useState<Arrangement>();
  return <section className="wr-mix"  aria-label={c.mix}>
    <strong><Headphones size={19}/>{c.mix}</strong>
    <p>{l.listenTrack}</p>
    <select aria-label={l.listenTrack} value={song} disabled={!enabled} onChange={e=>{
      const id=e.target.value as Mission;setSong(id);setSection(section??'field');listen(id,section??'field');
    }}>{missions.map(id=><option value={id} key={id}>{info(id).name} · {info(id).song}</option>)}</select>
    <nav>{(Object.keys(l.arrange) as Arrangement[]).map(id=><button key={id} disabled={!enabled} aria-pressed={id===section}
      onClick={()=>{setSection(id);listen(song,id)}}>{l.arrange[id]}</button>)}</nav>
    {(['music','effects','world','voice'] as Bus[]).map(k=><label key={k}>
      {c[k]}<input type="range" min="0" max="100" value={mix[k]} onChange={e=>update({...mix,[k]:Number(e.target.value)})}/>
      <output>{Math.round(mix[k])}</output>
    </label>)}
    <div><button onClick={()=>{setSection(undefined);toggle()}}>{enabled?c.mute:c.listen}</button><button disabled={!enabled} onClick={demo}>{l.demo}</button><button onClick={close}>{c.done}</button></div>
  </section>;
}
export function Badges({g}:{g:WestGate}){
  return <div className="wr-badges">
    {g.loot.map(id=>{const Icon=icons[id];return <span title={c.gear[id][0]} key={id}><Icon size={15}/></span>})}
    {!!g.guard&&<ShieldCheck size={17}/>}
    {g.combo&&<b>{(g.final?c.final[g.final]:c.evo[g.combo]).split(' · ')[0]}</b>}
    {g.rescue==='safe'&&<Heart size={16} fill="currentColor"/>}
    {g.switched&&<Activity size={17}/>}
  </div>;
}

export function Brief({site,best,showMenu,start,crew,relayTime}:{crew:ReactNode;relayTime:number;site:Site;best:number;showMenu:()=>void;start:()=>void}){
  const text=c.sites[site];
  return <section className="wr-brief">
    <small><RadioTower size={16}/>{c.series} <b>{c.tag}</b></small>
    <h1>{text[0]}</h1>
    <strong>{numberOf(site)} / {text[1]}</strong>
    <p>{c.rule.replace('{time}',String(relayTime))}<br/>{text[2]}</p>
    <p className="wr-field-preview"><b>{lens.site[site][0]}</b> · {lens[fieldRules[site].trigger]}</p>
    {crew}
    <div className="wr-row">
      <button className="wr-go" onClick={start}>{c.start}<ArrowRight/></button>
      <button className="wr-select" onClick={showMenu}>{c.mission}　{numberOf(site)}/06</button>
    </div>
    <footer>{c.independent}{best>0?'  /  '+c.best+' '+best:''}</footer>
  </section>;
}

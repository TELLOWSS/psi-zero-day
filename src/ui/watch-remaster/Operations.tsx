import {Activity,ArrowRight,BatteryCharging,ChevronsRight,Crosshair,Headphones,Heart,RadioTower,Scan,ShieldCheck,Star,Zap} from 'lucide-react';
import {evolution,mastery,sites,type Gear,type Site,type Records} from '../../engine/watch-campaign';
import type {WestGate} from '../../engine/watch-remaster';
import c from '../../../content/localization/watch-remaster-ko.json';
import type {Bus,Mix} from './score';

const icons={split:Crosshair,boots:ChevronsRight,boost:Zap,capacitor:BatteryCharging,scanner:Scan,shield:ShieldCheck};
export const numberOf=(site:Site)=>'0'+(sites.indexOf(site)+1);
export function Draft({g,pick}:{g:WestGate;pick:(item:Gear)=>void}){
  return <section className="wr-draft">
    <small>{c.wave} 0{g.wave} / 03</small>
    <h2>{c.pick}</h2>
    <div>{g.choices.map((item,i)=>{
      const Icon=icons[item],combo=!g.combo&&evolution([...g.loot,item]);
      return <button key={item} data-evolution={!!combo} onClick={()=>pick(item)}>
        <em>0{i+1}</em><Icon/><b>{c.gear[item][0]}</b><span>{c.gear[item][1]}</span>
        {combo&&<strong>{c.evolve} · {c.evo[combo]}</strong>}
      </button>;
    })}</div>
    <p>{c.pickHelp}</p>
  </section>;
}

export function SiteMenu({site,records,select}:{site:Site;records:Records;select:(s:Site)=>void}){
  const stats=mastery(records);
  return <section className="wr-sites">
    <small>{c.series} / {c.tag}</small>
    <h2>{c.mission}</h2>
    <div>{sites.map(id=><button key={id} aria-pressed={id===site} onClick={()=>select(id)}
      style={{backgroundImage:'linear-gradient(0deg,#030e19fa,transparent 93%),url(/watch-remaster/'+id+'.webp)'}}>
      <small>{numberOf(id)} / {c.sites[id][1]}</small>
      <b>{c.sites[id][0]}</b><span>{[1,2,3].map(i=><Star key={i} size={15} fill={(records[id]?.stars??0)>=i?'currentColor':'none'}/>)}</span>
    </button>)}</div>
    <p><b>{c.growth}　★ {stats.stars}/18</b>　{c.health} {stats.health}　{c.startCharge} {stats.charge}%</p>
    <footer>{c.objectives}　{c.bonus}</footer>
  </section>;
}

export function MixPanel({site,enabled,mix,update,toggle,close}:{
  site:Site;enabled:boolean;mix:Mix;update:(m:Mix)=>void;toggle:()=>void;close:()=>void
}){
  return <section className="wr-mix" aria-label={c.mix}>
    <strong><Headphones size={19}/>{c.mix}</strong>
    <p>{c.music}　/　{c.sites[site][5]}</p>
    {(['music','effects','world'] as Bus[]).map(k=><label key={k}>
      {c[k]}<input type="range" min="0" max="100" value={mix[k]} onChange={e=>update({...mix,[k]:Number(e.target.value)})}/>
      <output>{Math.round(mix[k])}</output>
    </label>)}
    <div><button onClick={toggle}>{enabled?c.mute:c.listen}</button><button onClick={close}>{c.done}</button></div>
  </section>;
}
export function Badges({g}:{g:WestGate}){
  return <div className="wr-badges">
    {g.loot.map(id=>{const Icon=icons[id];return <span title={c.gear[id][0]} key={id}><Icon size={15}/></span>})}
    {!!g.guard&&<ShieldCheck size={17}/>}
    {g.combo&&<b>{c.evo[g.combo].split(' · ')[0]}</b>}
    {g.rescue==='safe'&&<Heart size={16} fill="currentColor"/>}
    {g.switched&&<Activity size={17}/>}
  </div>;
}

export function Brief({site,best,showMenu,start}:{site:Site;best:number;showMenu:()=>void;start:()=>void}){
  const text=c.sites[site];
  return <section className="wr-brief">
    <small><RadioTower size={16}/>{c.series} <b>{c.tag}</b></small>
    <h1>{text[0]}</h1>
    <strong>{numberOf(site)} / {text[1]}</strong>
    <p>{c.rule}<br/>{text[2]}</p>
    <div className="wr-row">
      <button className="wr-go" onClick={start}>{c.start}<ArrowRight/></button>
      <button className="wr-select" onClick={showMenu}>{c.mission}　{numberOf(site)}/06</button>
    </div>
    <footer>{c.independent}{best>0?'  /  '+c.best+' '+best:''}</footer>
  </section>;
}

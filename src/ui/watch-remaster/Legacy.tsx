import {info,image} from './RouteBoard';
import type {Mission} from '../../engine/watch-route';
import {useState} from 'react';
import {Check,ChevronRight,Headset,RadioTower,ShieldCheck,Lock,Orbit} from 'lucide-react';
import {sites,operators,type Site,type Records,type Difficulty} from '../../engine/watch-campaign';
import {finaleOpen,rank,labs,type Legacy} from '../../engine/watch-legacy';
import type {WestGate} from '../../engine/watch-remaster';
import c from '../../../content/localization/watch-remaster-ko.json';
import l from '../../../content/localization/watch-legacy-ko.json';
import levels from '../../../content/localization/survivors-challenge-ko.json';
import './legacy.css';
const picture=(site:Site)=>({backgroundImage:'linear-gradient(90deg,#031321fa,#041321a8),url(/watch-remaster/'+site+'.webp)'});
export function Archive({book,records,site,level,assign,go,launch}:{
  book:Legacy;records:Records;site:Mission;level:Difficulty;assign:(v?:Site)=>void;go:(id:Site)=>void;launch:()=>void
}){
  const [tab,setTab]=useState(0);
  const ready=finaleOpen(book,records);
  return <section className="wl-hq">
    <div className="wl-top"><b>{l.hub}　/　{levels[level]}</b><small>{l.support}　{book.support?l.team[book.support][0]:'—'}</small></div>
    <nav>{l.tabs.map((name,i)=><button key={name} aria-pressed={i===tab} onClick={()=>setTab(i)}>{name}</button>)}</nav>
    <article key={tab}>
      {tab===0&&<>
        <p>{l.teamTip}</p><div className="wl-grid">{sites.map(id=>{
          const open=book.team.includes(id),active=id===book.support;
          return <button key={id} style={picture(id)} aria-pressed={active}
            onClick={()=>open?assign(active?undefined:id):go(id)}>
            <small>{open?<Headset size={15}/>:<Lock size={14}/>} {c.sites[id][0]} · {active?l.support:open?l.ready:l.locked}</small>
            <b>{l.team[id][0]}</b><span>{l.team[id][1]}</span>
            <em>{active?l.none:open?l.ready:l.pick} <ChevronRight size={15}/></em>
          </button>
        })}</div>
      </>}
      {tab===1&&<>
        <p>{l.labTip} {l.labRule}</p><p>{l.partTip}</p>
        <div className="wl-grid">{labs.map((form,i)=>{
          const grade=rank(book,form),material=sites[i]!,owned=book.parts.includes(material),list=book.plans[form]??[];
          return <button key={form} data-grade={grade} onClick={()=>go(owned?sites.find(k=>!list.includes(k))??material:material)}>
            <small><Orbit size={16}/>{c.final[form].split(' · ')[0]}　/　{l.rank[grade]}</small>
            <b>{l.labs[i]}</b><span>{l.labFx[i]}</span>
            <span>{owned?'✓':'○'} {c.sites[material][0]} · {l.part[i]}</span>
            <div className="wl-track">{sites.map(k=><i key={k} data-on={list.includes(k)}/>)}</div>
            <span>{l.plans} {list.length}/6　{list.map(k=>c.sites[k][0]).join(' · ')}</span>
          </button>
        })}</div>
      </>}
      {tab===2&&<>
        <p>{l.traceHint} {l.training}</p>
        <div className="wl-training">{operators.map(id=><span key={id} data-on={book.trained.includes(id)}>{book.trained.includes(id)?'✓ ':'○ '}{c.crew[id][0]}</span>)}</div>
        <div className="wl-grid">{sites.map((id,i)=><button key={id} style={picture(id)} onClick={()=>go(id)}>
          <small><RadioTower size={15}/>{c.sites[id][0]} · ★ {records[id]?.stars??0}/3</small>
          <span>{book.signals.includes(id)?l.traces[i]:l.traceHint}</span>
          <div className="wl-training">{[book.team,book.signals,book.parts,book.untouched,book.perfect].map((v,j)=>
            <span key={j} data-on={v.includes(id)}>{v.includes(id)?'✓ ':''}{l.badges[j]}</span>)}</div>
        </button>)}</div>
      </>}
      {tab===3&&<div className="wl-final" style={image(site)}>
        <small>{info(site).name}　/　{levels[level]}</small>
        <h2>{book.ending?l.complete:l.crisis}</h2>
        <p>{book.ending?l.epilogue:l.finalRule}</p>
        <div className="wl-training">{[sites.filter(id=>records[id]?.stars===3),book.team,book.signals].map((list,i)=>
          <span key={i} data-on={list.length===6}>{[l.badges[4],l.tabs[0],l.record][i]} {list.length}/6</span>)}</div>
        <p>{l.finalGoal}</p>
        <button className="wr-go" disabled={!ready} onClick={launch}>{ready?<ShieldCheck/>:<Lock/>}{l.finalStart}</button>
      </div>}
    </article>
  </section>;
}
export function Report({g,book}:{g:WestGate;book:Legacy}){
  if(g.status!=='clear')return <p>{l.nextTry} · {g.boss&&!g.broken?l.partTip:l.skillHelp}</p>;
  if(g.finale&&g.stars===3)return <p className="wl-epilogue">{l.epilogue}</p>;
  const id=g.site,index=sites.indexOf(id);
  const items=[g.rescue==='safe'&&!g.book.team.includes(id)&&l.team[id][0]+' '+l.unlocked,
    g.broken&&l.part[index]+' '+l.salvaged,g.found&&l.discovered,!g.hits&&l.badges[3],
    g.usedSkill&&g.stars===3&&l.skills,g.final&&l.rank[rank(book,g.final)]].filter(Boolean);
  return <>{items.length>0&&<p className="wl-gains"><Check size={14}/>{items.join(' · ')}</p>}
    {g.found&&<p>{l.traces[index]}</p>}</>;
}

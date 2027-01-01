import {Partner,Workshop} from './Strategy';
import x from '../../../content/localization/watch-trials-ko.json';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,Check,ChevronLeft,ChevronRight,ChevronsUp,LockKeyhole,Package,Rotate3D,Trophy} from 'lucide-react';
import {link,awakened,level,bonuses,branches,options,prices,milestones,relicStats,dayKST,challengeFor,
  boardKey,modes,runMode,type Pilot,type RecordMode,type Career,type Change} from '../../engine/watch-career';
import {operators,difficulties,type Operator,type Loadout,type Difficulty} from '../../engine/watch-campaign';
import {missions,type Mission} from '../../engine/watch-route';
import type {WestGate} from '../../engine/watch-remaster';
import {numberOf,info} from './RouteBoard';
import type {useCareer} from './careerStore';
import c from '../../../content/localization/watch-career-ko.json';
import text from '../../../content/localization/watch-remaster-ko.json';
import tac from '../../../content/localization/watch-tactics-ko.json';
import levels from '../../../content/localization/survivors-challenge-ko.json';
import './locker.css';

const pages=['skills','gear','relics','goals','ranks'] as const;
type Page=typeof pages[number];
type Rig=ReturnType<typeof import('./Fitting').fitting>;
type Edit=(action:Change)=>void;
const day=()=>dayKST(Date.now());
const score=(n:number)=>n.toLocaleString('ko-KR');

function Model({id,p,relic,back}:{id:Operator;p:Pilot;relic?:Mission;back:boolean}){
  const el=useRef<HTMLCanvasElement>(null),rig=useRef<Rig|null>(null);
  const [ready,setReady]=useState(false),[error,fail]=useState(false);
  const drag=useRef<number|undefined>(undefined);
  useEffect(()=>{
    let left=false;
    import('./Fitting').then(mod=>{
      if(left)return;
      rig.current=mod.fitting(el.current!);setReady(true);
    }).catch(()=>{if(!left)fail(true)});
    return ()=>{left=true;rig.current?.dispose();rig.current=null};
  },[]);
  useEffect(()=>{rig.current?.display(id,{...p,relic})},[ready,id,p,relic]);
  useEffect(()=>{rig.current?.turn(back)},[ready,back,relic]);
  return <div className="lc-model">
    <canvas ref={el} aria-label={c.preview}
      onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current=e.clientX}}
      onPointerMove={e=>{if(drag.current!==undefined){rig.current?.rotate((e.clientX-drag.current)*.018);drag.current=e.clientX}}}
      onLostPointerCapture={()=>drag.current=undefined}/>
    {error&&<span role="alert">{c.failed}</span>}
    <div><button aria-label={c.front} onClick={()=>rig.current?.turn(false)}>{c.front}</button>
      <Rotate3D size={16}/><button aria-label={c.rear} onClick={()=>rig.current?.turn(true)}>{c.rear}</button></div>
  </div>;
}

function Training({id,p,edit}:{id:Operator;p:Pilot;edit:Edit}){
  const lv=level(p),skill=c.skills[id];
  return <>
    <h2>{c.tree}</h2>
    <p>{c.pick}</p>
    <div className="lc-tree">
      {branches.map((key,i)=><button key={key} disabled={lv<2} onClick={()=>edit({type:'path',value:key})} aria-pressed={p.path===key}>
        <b>{c[key]} {p.path===key?<Check size={16}/>:lv<2?<LockKeyhole size={14}/>:<ChevronRight size={16}/>}</b>
        <strong>Lv.2　{skill[i*2]}</strong><span>{skill[i*2+1]}</span>
        <em data-lit={lv>=4&&p.path===key}>Lv.4　{key==='drive'?c.drivePlus:c.guardPlus}</em>
      </button>)}
    </div>
    <div className="lc-line" data-lit={awakened(p)}>Lv.5　{x.skills[id][0]} · {awakened(p)?x.skills[id][1]:x.evolve}</div>
    <div className="lc-line" data-lit={lv>=6}><ChevronsUp size={16}/> Lv.6　{c.expert}</div>
    <p>{c.grow}</p>
  </>;
}
function Equipment({id,p,scrap,edit}:{id:Operator;p:Pilot;scrap:number;edit:Edit}){
  const cost=prices[p.tier],kit=tac.gear[id],stats=bonuses({...p,relic:undefined});
  return <>
    <h2>{kit[0]} <i data-tier={p.tier}>{c.grade[p.tier]} +{p.tier}</i></h2>
    <p>{kit[1]} · {c.gearRule}</p>
    <div className="lc-line">{c.pulse} +{stats.pulse}%　{c.cooldown} {stats.cooldown}{c.s}</div>
    {cost!==undefined?<button className="lc-buy" disabled={scrap<cost} onClick={()=>edit({type:'upgrade'})}>
      <ChevronsUp size={18}/>{c.grade[p.tier+1]} {c.upgrade}　{c.scrap} {scrap}/{cost}</button>:<b>{c.max}</b>}
    <p>{c.earn}</p>
    <h3>{c.options}</h3>
    <div className="lc-options">{options.map(k=><button key={k} aria-pressed={p.option===k} disabled={!p.tier}
      onClick={()=>edit({type:'option',value:k})}>{c.option[k]}</button>)}</div>
    <p>{c.optionRule}</p>
  </>;
}
function Relics({id,view,p,profile,edit}:{id:Mission;view:(m:Mission)=>void;p:Pilot;profile:Career;edit:Edit}){
  const owned=profile.unlocked.includes(id),on=id===p.relic,stage=info(id);
  const [hp,charge,skill]=relicStats[id],pair=link(profile,id);
  return <>
    <h2>{c.items[id]} <i>{c.rare}　{profile.unlocked.length}/12</i></h2>
    <p>{stage.name} · {stage.boss} {c.clear}</p>
    <div className="lc-line">{[hp&&c.health+" +"+hp,charge&&c.pulse+" +"+charge+"%",skill&&c.focus+" +"+skill+"%"].filter(Boolean).join("　")}</div>
    <div className="lc-line" data-lit={on&&pair.ready}>{x.link}　{x.sets[pair.key]} {on&&pair.ready&&<Check size={16}/>}</div>
    <p>{x.partner} · {c.items[pair.other]}　{x.setHint}</p>
    <button disabled={!owned} className="lc-buy"  onClick={()=>edit({type:'relic',value:on?undefined:id})}>
      {owned?on?c.remove:c.wear:<><LockKeyhole size={14}/>{c.locked} · {c.try}</>}</button>
    <div className="lc-grid">{missions.map(m=><button key={m} aria-pressed={id===m} onClick={()=>view(m)}>
      <small>{numberOf(m)} {p.relic===m?c.wearing:!profile.unlocked.includes(m)?<LockKeyhole size={12}/>:<Check size={12}/>}</small>{c.items[m]}
    </button>)}</div>
  </>;
}
function Goals({profile}:{profile:Career}){
  const [today,set]=useState(day);
  useEffect(()=>{const timer=setInterval(()=>set(day()),1000);return ()=>clearInterval(timer)},[]);
  return <>
    {(['day','week'] as const).map(period=>{
      const q=challengeFor(profile,period,today);
      return <div className="lc-goal" key={period}>
        <small>{c[period]}　/　{q.value===q.need?c.done:c.reward+' · '+c.scrap+' +'+q.reward}</small>
        <h3>{c.goal[q.goal]} <b>{q.value} / {q.need}</b></h3>
        <progress aria-label={c[period]} value={q.value} max={q.need}/>
      </div>;
    })}
    <p>{c.reset}</p>
  </>;
}
function Rankings({profile,g}:{profile:Career;g:WestGate}){
  const [id,select]=useState(g.mission),[mode,choose]=useState<RecordMode>(runMode(g)),[d,set]=useState(g.difficulty);
  const b=profile.boards[boardKey(id,d,mode)];
  return <>
    <div className="lc-filters">
      <select aria-label={c.stage} value={id} onChange={e=>select(e.target.value as Mission)}>{missions.map(m=><option key={m} value={m}>{numberOf(m)} {info(m).name}</option>)}</select>
      <select aria-label={c.rankMode} value={mode} onChange={e=>choose(e.target.value as RecordMode)}>{modes.map(m=><option key={m} value={m}>{c.mode[m]}</option>)}</select>
      <select aria-label={c.difficulty} value={d} onChange={e=>set(e.target.value as Difficulty)}>{difficulties.map(m=><option key={m} value={m}>{levels[m]}</option>)}</select>
    </div>
    <h2><Trophy size={21}/> {c.record}　{b?score(b.best):'—'}</h2>
    <table aria-label={c.ranking}>
      <thead><tr>{[c.rank,c.unit,c.score,c.time,c.date].map(t=><th key={t}>{t}</th>)}</tr></thead>
      <tbody>{b?.rows.map((r,i)=><tr key={i}><td>{i+1}</td><td>{text.crew[r.operator][0]}</td><td>{score(r.score)}</td>
        <td>{Math.floor(r.seconds/60)}:{String(r.seconds%60).padStart(2,'0')}</td><td>{new Date(r.day*86400000).toISOString().slice(2,10).replaceAll('-','.')}</td></tr>)}</tbody>
    </table>
    {!b?.rows.length&&<p>{b?c.history:c.empty}</p>}
    <p>{c.local}</p>
  </>;
}

export function Locker({store,g,loadout,back,apply}:{store:ReturnType<typeof useCareer>;g:WestGate;loadout:Loadout;back:()=>void;apply:(v:Loadout)=>void}){
  const [id,select]=useState(loadout.operator),[page,set]=useState<Page>('skills');
  const {profile}=store,p=profile.pilots[id],lv=level(p),next=milestones[lv];
  const [item,view]=useState<Mission>(p.relic??g.mission);
  const preview=page==='relics'?item:p.relic;
  const edit:Edit=a=>store.edit(id,a);
  function cycle(n:number){
    const key=operators[(operators.indexOf(id)+n+operators.length)%operators.length]!;
    select(key);view(profile.pilots[key].relic??g.mission);
  }
  return <section className="lc" aria-label={c.locker}>
    <div className="lc-top">
      <button autoFocus onClick={back}><ArrowLeft size={17}/>{c.back}</button>
      <b>{c.locker}</b>
      <span><Package size={17}/>{c.scrap} {profile.scrap}</span>
    </div>
    <div className="lc-body">
      <div className="lc-studio">
        <div className="lc-name">
          <button aria-label={text.crew[operators[(operators.indexOf(id)+5)%6]!][0]} onClick={()=>cycle(-1)}><ChevronLeft/></button>
          <div><small>{text.crew[id][1]}　/　0{operators.indexOf(id)+1}</small><h2>{text.crew[id][0]}</h2></div>
          <button aria-label={text.crew[operators[(operators.indexOf(id)+1)%6]!][0]} onClick={()=>cycle(1)}><ChevronRight/></button>
        </div>
        <Model id={id} p={p} relic={preview} back={page==='relics'||page==='gear'}/>
        <div className="lc-meta">
          <small>{preview?c.items[preview]+' · ':''}{preview!==p.relic?c.try:c.preview}</small>
          <b>Lv.{lv}<span>{next?score(p.xp)+' / '+score(next)+' XP':c.max}</span></b>
          <progress value={p.xp} max={next??p.xp} aria-label={c.tabs.skills}/>
          <button onClick={()=>id===loadout.operator?back():apply({...loadout,operator:id})}>{id===loadout.operator?c.current:c.choose}<ChevronRight size={16}/></button>
        </div>
      </div>
      <div className="lc-sheet">
        <nav>{pages.map(k=><button key={k} aria-pressed={page===k} onClick={()=>set(k)}>{c.tabs[k]}</button>)}</nav>
        <div className="lc-scroll" key={page+id}>
          {store.failed&&<p role="alert">{c.offline}</p>}
          {page==='skills'?<><Training id={id} p={p} edit={edit}/><Partner id={id} profile={profile} edit={edit}/></>:
            page==='gear'?<><Equipment id={id} p={p} scrap={profile.scrap} edit={edit}/><Workshop id={id} profile={profile} edit={edit}/></>:
            page==='relics'?<Relics id={item} view={view} p={p} profile={profile} edit={edit}/>:
            page==='goals'?<Goals profile={profile}/>:<Rankings profile={profile} g={g}/>}
        </div>
      </div>
    </div>
  </section>;
}

export function Rewards({g}:{g:WestGate}){
  const a=g.payout;
  if(!a)return null;
  return <div className="lc-reward">
    <strong>+{a.xp} XP　{c.scrap} +{a.scrap}</strong>
    {a.levelUp&&<span>{c.up}</span>}{a.unlock&&<span>{c.items[a.unlock]} {c.unlock}</span>}
    {a.medals.map(k=><span key={k}>◆ {x.medals[k][0]}</span>)}
    {a.day&&<span>{c.day} {c.done}</span>}{a.week&&<span>{c.week} {c.done}</span>}
    {!!a.rank&&<span>{c.ranking} {a.rank}{c.place} {a.record&&c.new}</span>}
  </div>;
}

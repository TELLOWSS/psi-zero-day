import {rank} from '../../engine/watch-legacy';
import l from '../../../content/localization/watch-legacy-ko.json';
import {ArrowRight,ChevronRight,Check,ChevronsUp} from 'lucide-react';
import {alternates,evolution,finalEvolution,partnerFor,type Gear,type Final} from '../../engine/watch-campaign';
import type {WestGate} from '../../engine/watch-remaster';
import c from '../../../content/localization/watch-remaster-ko.json';
import './draft.css';

const hues:Record<Gear|Final,string>={
  split:'#69e3ff',boost:'#ffad58',boots:'#86f5b4',shield:'#83aeff',scanner:'#b89aff',capacitor:'#ffe174',
  storm:'#67e4ff',nova:'#e697ff',aegis:'#6dffc1',salvo:'#ff995c',stasis:'#7dbeff',repulse:'#ffe37b'
};
function diagram(id:Gear|Final){
  const shield=id==='shield'||id==='aegis'||id==='repulse'||id==='stasis';
  const pulse=id==='nova'||id==='capacitor'||id==='scanner'||id==='stasis'||id==='repulse';
  const count=id==='salvo'?4:id==='storm'?3:id==='split'?2:id==='boost'?1:0;
  const targets=Array.from({length:count},(_,i)=>({
    x:100+(i-(count-1)/2)*(count===4?47:53),y:17+Math.abs(i-(count-1)/2)*8
  }));
  return <svg className="wd-art" viewBox="0 0 200 102" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <g opacity=".25">
      {[23,42,63,87].map(r=><ellipse key={r} cx={100} cy={63} rx={r} ry={r*.39}/>)}
      <path d="M5 63H195 M100 19V101 M31 40L169 86 M31 86L169 40" strokeDasharray="3 5"/>
    </g>
    {pulse&&[0,1,2].map(i=><ellipse key={i} className="wd-pulse" cx="100" cy="55" rx={34+i*26} ry={17+i*11} style={{animationDelay:i*.25+'s'}}/>)}
    {count>0&&<>
      {targets.map(({x,y})=><g key={x}>
        <path className="wd-ray" d={'M100 78 Q'+(id==='salvo'?x:100)+' 58 '+x+' '+y} strokeWidth={id==='boost'?5:2}/>
        <g transform={'translate('+x+' '+y+')'} fill="#11202f">
          <path d="M-15 -6h10l5 6 5-6h10M-11-8v6M11-8v6"/>
          <path d="M-8-3H8L4 5H-4Z"/><path d="M-2 0H2" stroke="white"/>
        </g>
      </g>)}
      <path d="M78 88L100 66L122 88L100 82Z" fill="currentColor" fillOpacity=".5" stroke="white"/>
    </>}
    {id==='boots'&&[0,1,2].map(i=><path key={i} className="wd-ray" transform={'translate('+(i*24)+' 0)'} d="M57 23L93 52L57 81L67 52Z" fill="currentColor" fillOpacity=".35"/>)}
    {id==='scanner'&&<g><path d="M100 55L145 23L174 48Z" fill="currentColor" opacity=".48"/><circle cx="58" cy="43" r="4" fill="currentColor"/><circle cx="147" cy="61" r="4" fill="white"/></g>}
    {shield&&<g className="wd-core">
      <path d="M100 13L128 24V45Q128 69 100 84Q72 69 72 45V24Z" fill="#102e40" strokeWidth="3"/>
      <path d="M100 21L120 29V45Q120 62 100 74Q80 62 80 45V29Z" fill="currentColor" fillOpacity=".28"/>
      {id==='repulse'?<path d="M54 35L38 50L54 65M146 35L162 50L146 65" strokeWidth="4"/>:
        id==='stasis'?<path d="M94 35V58M106 35V58" stroke="white" strokeWidth="6"/>:
        <path d="M88 48H112M100 36V60" stroke="white" strokeWidth="4"/>}
    </g>}
    {(id==='nova'||id==='capacitor'||id==='aegis')&&<path className="wd-core" d="M110 15L81 56H98L91 84L121 42H103Z" stroke="white" fill="currentColor"/>}
  </svg>;
}
export function Draft({g,pick}:{g:WestGate;pick:(item:Gear)=>void}){
  const wave=g.wave-1;
  return <section className="wr-draft wr-forge">
    <div className="wd-heading">
      <div className="wd-steps">{[0,1,2].map((n)=><span key={n} data-state={n<wave?'done':n===wave?'now':'next'}>
        {n<wave?<Check size={14}/>:n+1}{g.loot[n]?c.gear[g.loot[n]!][0]:''}
      </span>)}</div>
      <h2>{c.draftTitle[wave]}</h2>
    </div>
    <div className="wd-cards">
      {g.choices.map((item,i)=>{
        const items=[...g.loot,item],pair=!g.combo&&evolution(items),final=finalEvolution(items);
        const {path,partner}=partnerFor(item);
        const id=final||pair||item;
        const [title,effect]=final?c.final[final].split(' · '):pair?c.evo[pair].split(' · '):c.gear[item];
        const level=final?rank(g.book,final):0;
        const tier=level?l.rank[level]!.split(' · ')[0]:final?c.ultimate:pair?c.evolve:g.wave===1?c.basic:c.extra;
        return <button type="button" key={item} className="wd-card" data-evolution={!!pair||!!final} data-final={!!final}
          style={{'--tone':hues[id]} as React.CSSProperties} onClick={()=>pick(item)}>
          <div className="wd-index"><span>{(final||pair)&&<ChevronsUp size={15}/>}{tier}</span><kbd>0{i+1}</kbd></div>
          {diagram(id)}
          <div className="wd-data">
            <b>{title}</b>
            <span>{effect}</span>
          </div>
          <div className="wd-route">
            {final||pair?<><strong>+ {c.gear[item][0]}</strong><span>{c.gear[item][1]}</span></>:
              wave<2?<><strong>{c.routeHint} <ChevronRight size={13}/>{c.gear[partner][0]}</strong><span>{c.routeNames[path]}</span></>:
              <strong>{c.continue}<ArrowRight size={15}/></strong>}
          </div>
        </button>;
      })}
    </div>
    <footer>{g.combo?c.routeNames[g.combo]+' → '+c.final[g.combo].split(' · ')[0]+' / '+c.final[alternates[g.combo].form].split(' · ')[0]:c.draftTip[wave]}<span>{c.pickHelp}</span></footer>
  </section>;
}

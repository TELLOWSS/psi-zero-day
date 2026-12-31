import x from '../../../content/localization/watch-trials-ko.json';
import kitText from '../../../content/localization/watch-gear-ko.json';
import {kitStyle} from '../watch-gear-index';
import {ChipLabel} from './Counter';
import {rank} from '../../engine/watch-legacy';
import l from '../../../content/localization/watch-legacy-ko.json';
import {RadioTower} from 'lucide-react';
import {alternates,catalysts,evolution,finalEvolution,partnerFor,type Gear,type Final} from '../../engine/watch-campaign';
import type {WestGate} from '../../engine/watch-remaster';
import c from '../../../content/localization/watch-remaster-ko.json';
import r from '../../../content/localization/watch-route-ko.json';
import {UpgradeCard} from './UpgradeCard';

const hues:Record<Gear|Final,string>={
  split:'#69e3ff',boost:'#ffad58',boots:'#86f5b4',shield:'#83aeff',scanner:'#dbaaff',capacitor:'#ffe174',
  storm:'#67e4ff',nova:'#ff97ef',aegis:'#6dffc1',salvo:'#ff995c',stasis:'#7dbeff',repulse:'#ffe37b'
};
export function RelayArt({id,pair=false}:{id:Gear|Final;pair?:boolean}){
  return <i aria-hidden="true" className="ls-art rt-gear kit-art" style={kitStyle((pair?'evo_':'relay_')+id)}/>;
}
export function Draft({g,pick}:{g:WestGate;pick:(item:Gear)=>void}){
  const wave=g.wave-1;
  return <section className="ls-draft rt-draft" data-special={!!g.combo}>
    <small><RadioTower size={16}/>{g.trial?x.modes[g.trial.format]:r.relay}　{g.wave}/3　·　{r.freeze}</small>
    <h2>{g.trial?x.open:r.short}　{wave===2&&!g.combo?c.draftTitle[1]:c.draftTitle[wave]}</h2>
    <p>{g.echoReady?r.echoReady:g.loot.length?g.loot.map(k=>c.gear[k][0]).join(' + ')+'　·　'+r.freeze:r.forge}<span className="kit-keys">　·　{kitText.keys}</span></p>
    <div>{g.choices.map((item,i)=>{
      const items=[...g.loot,item],pair=!g.combo&&evolution(items),final=finalEvolution(items);
      const {path,partner}=partnerFor(item);
      const id=final||pair||item;
      const [title,effect]=final?c.final[final].split(' · '):pair?c.evo[pair].split(' · '):c.gear[item];
      const level=final?rank(g.book,final):0;
      const tier=level?l.rank[level]!.split(' · ')[0]:final?c.ultimate:pair?c.evolve:g.wave===1?c.basic:c.extra;
      const hint=pair&&wave===1?c.gear[catalysts[pair]][0]+' / '+c.gear[alternates[pair].item][0]+' → '+c.ultimate:
        final||pair?'＋ '+c.gear[item][0]+' · '+c.gear[item][1]:wave<2?
        '＋ '+c.gear[partner][0]+' → '+c.routeNames[path]:r.noEvolution;
      return <UpgradeCard chip={<ChipLabel g={g} index={i}/>} key={item} item={item} index={i} slot={id} tone={hues[id]} art={<RelayArt id={id} pair={!!pair&&!final}/>}
        tier={tier!} name={title!} effect={effect!} hint={hint!} choose={pick}/>;
    })}</div>
  </section>;
}

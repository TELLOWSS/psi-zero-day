import {gear,alternates,partnerFor,catalysts,evolutions,type Evolution} from '../../engine/watch-campaign';
import {modules} from '../../engine/watch-arsenal';
import {weapons} from '../../engine/watch-shift';
import type {KitEntry} from '../WatchKit';
import s from '../../../content/localization/watch-shift-ko.json';
import c from '../../../content/localization/watch-remaster-ko.json';
import w from '../../../content/localization/watch-gear-ko.json';
export const remasterKit:KitEntry[]=[];
for(const k of gear){
 const [name,detail]=s.gear[k];
 remasterKit.push({id:`shift_${k}`,name:name!,detail:detail!,group:w.shift,note:weapons.some(x=>x===k)?s.select:s.upgrade});
}
for(const k of modules){
 const [name,detail,note]=s.kit[k];remasterKit.push({id:`kit_${k}`,name:name!,detail:detail!,note:note!,group:w.shift});
}
for(const k of weapons){
 const [name,detail,note]=s.ultimate[k];remasterKit.push({id:`legend_${k}`,name:name!,detail:detail!,note:note!,group:w.shift,related:[`shift_${k}`]});
}
for(const k of gear){
 const [name,detail]=c.gear[k],{partner,path}=partnerFor(k);
 remasterKit.push({id:`relay_${k}`,name:name!,detail:detail!,note:'+ '+c.gear[partner][0]+' → '+c.evo[path].split(' · ')[0],group:w.relay,related:[`relay_${partner}`,`evo_${path}`]});
}
for(const k of Object.keys(evolutions) as Evolution[]){
 const [name,...text]=c.evo[k].split(' · '),alt=alternates[k];
 remasterKit.push({id:`evo_${k}`,name:name!,detail:text.join(' · '),note:evolutions[k].map(x=>c.gear[x][0]).join(' + '),group:w.relay,related:[`relay_${k}`,`relay_${alt.form}`]});
 for(const f of [k,alt.form]){
   const [title,...effect]=c.final[f].split(' · '),part=f===k?catalysts[k]:alt.item;
   remasterKit.push({id:`relay_${f}`,name:title!,detail:effect.join(' · '),note:w.final+'　'+name+' + '+c.gear[part][0],group:w.relay,related:[`evo_${k}`,`relay_${part}`]});
 }
}

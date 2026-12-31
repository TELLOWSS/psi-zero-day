import {equipmentAppearance,PICKUP_ART} from './survivors-equipment-art';
import {kitStyle} from './watch-gear-index';
import { PERK_CATALOG } from '../engine/patrol-survivors-engine';
import type { PerkId } from '../domain/patrol-survivors';

export function SurvivorsEquipmentIcon({id,level}:{id:PerkId;level:number}) {
 const art=equipmentAppearance(id,level),meta=PERK_CATALOG[id];
 const style=kitStyle(id);
 const rank=art?.evolved?5:Math.min(5,level);
 return <span className={`survivors-equipment-icon ${art?.evolved?'is-evolved':''}`} style={style} role="img" aria-label={`${meta.name} Lv.${level}`} data-equipment-cell={art?.cell} data-equipment-level={level}>
  {art?.module&&<span className="survivors-equipment-module" style={{backgroundImage:'url('+PICKUP_ART+')',backgroundPosition:art.base==='cone_trap'?'66.6667% 100%':'100% 0'}}/>}
  <span className="survivors-equipment-pips" aria-hidden="true">{Array.from({length:rank},(_,i)=><i key={i}/>)}</span>
 </span>;
}

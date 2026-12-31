import type {CSSProperties,ReactNode} from 'react';
import type {Gear} from '../../engine/watch-campaign';
import './draft.css';

export function UpgradeCard({chip,index,item,art,tone,tier,name,effect,hint,slot,choose}:{
  chip:ReactNode;index:number;item:Gear;art:ReactNode;tone:string;tier:string;name:string;effect:string;hint:string;
  slot:number|string;choose:(item:Gear)=>void
}){
  return <button type="button" autoFocus={index===0} aria-keyshortcuts={String(index+1)} onKeyDown={e=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
      const cards=Array.from(e.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>('button[data-gear]'));
      e.preventDefault();
      cards[(index+cards.length+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1))%cards.length]?.focus();
    }} data-gear={item} data-art={slot} style={{'--arc':tone} as CSSProperties}
    onClick={()=>choose(item)}>
    <small>0{index+1}　/　{tier}</small>
    {art}
    <strong>{name}</strong>
    <b>{effect}</b>
    <span>{hint}</span>
    {chip}
  </button>;
}

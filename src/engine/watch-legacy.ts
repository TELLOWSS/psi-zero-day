import {sites,operators,type Site,type Operator,type Final,type Records} from './watch-campaign';
import type {WestGate,Point} from './watch-remaster';
export const labs=['storm','salvo','nova','stasis','aegis','repulse'] as const;
export interface Legacy {
  team:Site[];support?:Site;signals:Site[];parts:Site[];perfect:Site[];untouched:Site[];
  trained:Operator[];plans:Partial<Record<Final,Site[]>>;ending:boolean
}
function subset<T extends string>(all:readonly T[],raw:unknown){
  return all.filter(k=>Array.isArray(raw)&&raw.includes(k));
}
export function readLegacy(raw?:unknown):Legacy{
  const row=(raw&&typeof raw==='object'?raw:{}) as Partial<Legacy>;
  const team=subset(sites,row.team),plans:Legacy['plans']={};
  for(const key of labs)plans[key]=subset(sites,row.plans?.[key]);
  return {team,support:row.support&&team.includes(row.support)?row.support:undefined,
    signals:subset(sites,row.signals),parts:subset(sites,row.parts),perfect:subset(sites,row.perfect),
    untouched:subset(sites,row.untouched),trained:subset(operators,row.trained),plans,ending:row.ending===true};
}
export function rank(book:Legacy,form:Final){
  const n=book.plans[form]?.length??0;
  return n>=3&&book.parts.includes(sites[labs.indexOf(form)]!)?2:n>=1?1:0;
}
export function finaleOpen(book:Legacy,records:Records){
  return sites.every(site=>records[site]?.stars===3&&book.signals.includes(site)&&book.team.includes(site));
}
export function settle(book:Legacy,g:WestGate){
  if(g.status!=='clear')return book;
  const next=readLegacy(book);
  function add<T>(values:T[],id:T){if(!values.includes(id))values.push(id)}
  const id=g.site;
  if(g.rescue==='safe'){
    add(next.team,id);
    if(!book.team.length)next.support=id;
  }
  if(g.found)add(next.signals,id);
  if(g.broken)add(next.parts,id);
  if(!g.hits)add(next.untouched,id);
  if(g.stars===3){
    add(next.perfect,id);
    if(g.usedSkill)add(next.trained,g.operator);
    if(g.finale)next.ending=true;
  }
  if(g.final)add(next.plans[g.final]!,id);
  return next;
}
export interface Zone extends Point {w:number;h:number;site:Site;age:number;dir:number}
export function incident(site:Site,seed:number,turn:number,p:Point):Zone{
  const dir=(seed+turn)%2?1:-1,lane=(seed+3*turn)%5-2;
  const rect=(x:number,z:number,w:number,h:number)=>({site,dir,x,z,w,h,age:0});
  switch(site){
    case 'harbor':return rect(-11*dir,lane*2,5,2);
    case 'tunnel':return rect(lane*2,0,3,20);
    case 'tower':return rect(dir*6,lane*2,5,3);
    case 'plant':return rect(p.x,p.z,2,2);
    case 'demolition':return rect(lane*3,dir*4,3,7);
    case 'offshore':return rect(0,-9*dir,24,3);
  }
}
export function advanceZone(a:Zone,dt:number){
  a.age+=dt;
  const f=Math.min(1,Math.max(0,(a.age-1)/3));
  if(a.site==='harbor')a.x=(22*f-11)*a.dir;
  if(a.site==='offshore')a.z=(18*f-9)*a.dir;
  if(a.site==='plant')a.w=a.h=2+6*f;
}
export function inside(a:Zone,p:Point){
  return a.age>=1&&Math.abs(a.x-p.x)<a.w/2&&Math.abs(a.z-p.z)<a.h/2;
}

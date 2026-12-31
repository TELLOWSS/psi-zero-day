import {useRef,useState} from 'react';
import {readRecords,difficulties,sites,type Difficulty,type Operator} from '../../engine/watch-campaign';
import {missions,readTour} from '../../engine/watch-route';
import {shiftJournalKey} from '../../engine/watch-expedition';
import {journal} from '../../engine/watch-shift';
import {change,dayKST,inheritClear,readCareer,settleCareer,type Career,type Change} from '../../engine/watch-career';
import type {WestGate} from '../../engine/watch-remaster';

export const careerKey='psi.watch.remaster.career.v1';
export const recordKey='psi.watch.remaster.west.v1';
export function keyFor(level:Difficulty){
  const key='psi.watch.remaster.campaign.v2';
  return level==='standard'?key:key+'.'+level;
}
function load(){
  let failed=false;
  function read(key:string){
    try{return JSON.parse(localStorage.getItem(key)??'null')}catch{failed=true;return null}
  }
  const c=readCareer(read(careerKey));
  for(const level of difficulties){
    const key=keyFor(level),records=readRecords(read(key));
    const long=readTour(read(key+'.tour.v1')),short=readTour(read(key+'.districts.v1'));
    for(const id of sites){
      const row=records[id];
      if(row?.stars)inheritClear(c,id,level,'relay',row.best);
    }
    for(const id of missions){
      if(short[id])inheritClear(c,id,level,'relay',short[id].best);
      const best=Math.max(long[id]?.best??0,journal(read(shiftJournalKey(key,id))).best);
      if(best||long[id])inheritClear(c,id,level,'defense',best);
    }
  }
  const first=read(recordKey);
  if(Number.isSafeInteger(first)&&first>0)inheritClear(c,'harbor','standard','relay',first);
  return {c,failed};
}

// Keep the in-session profile across stage/crew changes even if storage is full.
export function useCareer(){
  const [state,set]=useState(load);
  const ref=useRef(state);
  function latest(){
    if(ref.current.failed)return ref.current.c;
    const stored=load();
    return stored.failed?ref.current.c:stored.c;
  }
  function save(c:Career){
    let failed=false;
    try{localStorage.setItem(careerKey,JSON.stringify(c))}catch{failed=true}
    ref.current={c,failed};set(ref.current);
  }
  return {
    profile:state.c,failed:state.failed,
    current:()=>ref.current.c,
    edit:(id:Operator,action:Change)=>save(change(latest(),id,action)),
    finish:(g:WestGate)=>{
      if(g.payout)return;
      const next=settleCareer(latest(),g,dayKST(Date.now()));
      if(next)save(next);
    }
  };
}

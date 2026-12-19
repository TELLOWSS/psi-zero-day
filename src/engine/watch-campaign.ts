export const sites=['harbor','tunnel','tower','plant','demolition','offshore'] as const;
export type Site=typeof sites[number];
export const gear=['split','boost','capacitor','shield','boots','scanner'] as const;
export type Gear=typeof gear[number];
export const evolutions={storm:['split','boost'],nova:['capacitor','scanner'],aegis:['boots','shield']} as const;
export const ranks=[3,6,9,12,15,18];
export type Records=Partial<Record<Site,{stars:number;best:number}>>;

export function readRecords(data:unknown):Records{
  const result:Records={};
  if(!data||typeof data!=='object')return result;
  for(const key of sites){
    const row=(data as Records)[key];
    if(row&&Number.isSafeInteger(row.stars)&&row.stars>=0&&row.stars<=3&&Number.isSafeInteger(row.best)&&row.best>=0)
      result[key]={stars:row.stars,best:row.best};
  }
  return result;
}

export function mastery(records:Records){
  const stars=sites.reduce((n,id)=>n+(records[id]?.stars??0),0);
  const level=ranks.filter(s=>s<=stars).length;
  return {stars,level,health:100+5*Math.ceil(level/2),charge:50+10*Math.floor(level/2)};
}

export function saveClear(records:Records,id:Site,stars:number,score:number):Records{
  const old=records[id];
  return {...records,[id]:{stars:Math.max(stars,old?.stars??0),best:Math.max(score,old?.best??0)}};
}

// Seeded run variation. The second draft always offers a matching pair.
export function draft(seed:number,owned:Gear[]){
  let state=seed>>>0;
  const deck=gear.filter(g=>!owned.includes(g));
  for(let n=deck.length-1;n>0;n--){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    const i=state%(n+1);
    [deck[i],deck[n]]=[deck[n]!,deck[i]!];
  }
  // Keep the random alternatives, but never hide the last component of a build.
  if(!owned.length){
    return deck.filter((item,i)=>deck.indexOf(partnerFor(item).partner)>i);
  }
  const pair=evolution(owned);
  if(pair&&owned.length===2){
    const a=catalysts[pair],b=alternates[pair].item;
    const other=deck.find(item=>item!==a&&item!==b)!;
    return deck.filter(item=>item===a||item===b||item===other);
  }
  if(owned.length===2){
    const completions=deck.filter(item=>evolution([...owned,item]));
    return [...completions,...deck.filter(item=>!completions.includes(item))].slice(0,3);
  }
  const match=deck.find(g=>evolution([...owned,g]));
  if(match&&deck.includes(match)&&!deck.slice(0,3).includes(match))deck[1]=match;
  return deck.slice(0,3);
}

export function evolution(list:Gear[]){
  return (Object.keys(evolutions) as (keyof typeof evolutions)[]).find(k=>evolutions[k].every(g=>list.includes(g)));
}

export const patterns=[
  [[-5,1],[5,1],[7,-6],[-7,-6],[-6,6],[6,6]],
  [[-4,-3],[4,-3],[8,4],[-8,4],[-5,-7],[5,-7]],
  [[6,3],[-6,3],[-8,-4],[8,-4],[0,7],[0,-8]],
  [[-6,0],[7,3],[5,-7],[-8,-5],[8,5],[-6,7]],
  [[0,-4],[-7,4],[-9,-6],[8,1],[1,7],[6,-7]],
  [[-5,2],[6,0],[9,-6],[-9,-6],[-9,6],[9,6]]
] as const;

export const operators=['player','kang_taesik','yoon_sungho','lee_jaehoon','lim_junho','safety_monitor'] as const;
export type Operator=typeof operators[number];
export const difficulties=['story','standard','hard','extreme'] as const;
export type Difficulty=typeof difficulties[number];
export type Loadout={operator:Operator;difficulty:Difficulty};
export const defaultLoadout:Loadout={operator:'player',difficulty:'standard'};

export function readLoadout(value:unknown):Loadout{
  const data=value as Partial<Loadout>|null;
  return {
    operator:operators.find(id=>id===data?.operator)??defaultLoadout.operator,
    difficulty:difficulties.find(id=>id===data?.difficulty)??defaultLoadout.difficulty
  };
}

export const challenge={
  story:    {damage:.65,boss:.8,interval:1.25,reward:.8},
  standard: {damage:1,boss:1,interval:1,reward:1},
  hard:     {damage:1.2,boss:1.2,interval:.88,reward:1.3},
  extreme:  {damage:1.45,boss:1.45,interval:.76,reward:1.6}
} as const;

export type Evolution=keyof typeof evolutions;
export function partnerFor(item:Gear){
  const path=(Object.keys(evolutions) as Evolution[]).find(k=>evolutions[k].some(id=>id===item))!;
  return {path,partner:evolutions[path].find(id=>id!==item)!};
}
export const catalysts:Record<Evolution,Gear>={storm:'scanner',nova:'boost',aegis:'capacitor'};
export const alternates={
  storm:{item:'capacitor',form:'salvo'},
  nova:{item:'shield',form:'stasis'},
  aegis:{item:'scanner',form:'repulse'}
} as const;
export type Final=Evolution|typeof alternates[Evolution]['form'];
export function finalEvolution(items:Gear[]):Final|undefined{
  const pair=evolution(items);
  if(!pair)return;
  if(items.includes(catalysts[pair]))return pair;
  if(items.includes(alternates[pair].item))return alternates[pair].form;
}

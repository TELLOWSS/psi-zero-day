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
  const match=deck.find(g=>evolution([...owned,g])&&!evolution(owned));
  if(match&&!deck.slice(0,3).includes(match))deck[1]=match;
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

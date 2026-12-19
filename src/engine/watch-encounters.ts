import type {Difficulty,Site} from './watch-campaign';

export type Role='scout'|'lancer'|'mortar'|'armor';
export const maxEscorts=24;
export const maxWarnings=32;
export const capacity:Record<Difficulty,number>={story:8,standard:10,hard:16,extreme:maxEscorts};

const squads:Record<Site,Role[]>={
  harbor:['lancer','scout','armor','scout','mortar','lancer'],
  tunnel:['armor','lancer','scout','armor','scout','mortar'],
  tower:['lancer','mortar','scout','lancer','lancer','scout'],
  plant:['mortar','scout','lancer','mortar','scout','scout'],
  demolition:['armor','armor','scout','lancer','mortar','scout'],
  offshore:['mortar','lancer','scout','mortar','scout','lancer']
};

// The seed selects the opening approach. Later sorties turn, split or encircle.
export function sortie(site:Site,level:Difficulty,wave:number,serial:number,seed:number,reinforce=false){
  const elite=level==='extreme',hard=level==='hard';
  const count=reinforce?(elite?6:3):serial===0||level==='story'?1:
    elite?[2,3,4,5][wave]!:hard?[2,2,3,2][wave]!:1;
  const start=seed+serial*5+wave;
  const style=(serial+seed)%3;
  return Array.from({length:count},(_,i)=>{
    const role:Role=serial===0||level==='story'||(!elite&&!hard&&serial%4!==0)?'scout':squads[site][(start+i)%6]!;
    const spread=style===0?i*2*Math.PI/count:style===1?i*.41:(i%2)*Math.PI+Math.floor(i/2)*.5;
    return {role,angle:(seed%101)*.11+serial*2.39996+spread};
  });
}

export type Pattern='cross'|'rail'|'spiral'|'gas'|'cascade'|'broadside'|'pincer'|'sweep'|'ring'|'fork'|'trail'|'fan';
const rotations:Record<Site,Pattern[]>={
  harbor:['cross','pincer','ring'],
  tunnel:['rail','fork','sweep'],
  tower:['spiral','ring','fan'],
  plant:['gas','trail','pincer'],
  demolition:['cascade','sweep','trail'],
  offshore:['broadside','fan','fork']
};
export function bossPattern(site:Site,level:Difficulty,sequence:number,seed:number,phaseTwo:boolean){
  const moves=rotations[site];
  if(level==='story'||sequence===0)return moves[0]!;
  const count=level==='extreme'||phaseTwo?3:2;
  // Always open with the site's signature, then vary the order without repeats.
  const turn=sequence%count;
  return moves[turn===0?0:count===3&&seed%2?3-turn:turn]!;
}

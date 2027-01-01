import {canBuild,readVault,recipes,settleWeek,type Legend,type Vault} from './watch-strategy';
import {decorate,readService,type Service,type Medal} from './watch-trials';
import {operators,difficulties,type Difficulty,type Operator} from './watch-campaign';
import {missions,type Mission} from './watch-route';
import type {WestGate} from './watch-remaster';

export const milestones=[0,100,250,500,900,1500];
export const prices=[3,8,16];
export const branches=['drive','guard'] as const;
export const options=['cell','kit','scan'] as const;
export type Branch=typeof branches[number];
export type Option=typeof options[number];
export type Pilot={xp:number;tier:number;path?:Branch;option?:Option;relic?:Mission;set?:SetKey;legend?:Legend;partner?:Operator};
export type Entry={score:number;operator:Operator;seconds:number;day:number};
export type Board={best:number;rows:Entry[]};
type Period={key:number;value:number};
export type Career={
  service:Service;vault:Vault;
  pilots:Record<Operator,Pilot>;scrap:number;unlocked:Mission[];
  boards:Record<string,Board>;day:Period;week:Period;
};
export const modes=['relay','defense','finale'] as const;
export type RecordMode=typeof modes[number];
export const boardKey=(id:Mission,difficulty:Difficulty,mode:RecordMode)=>[id,difficulty,mode].join('/');
export const runMode=(g:WestGate):RecordMode=>g.shift?'defense':g.finale?'finale':'relay';
export const level=(p:Pilot)=>milestones.filter(n=>n<=p.xp).length;
export const dayKST=(ms:number)=>Math.floor((ms+9*3600000)/86400000);
const weekKey=(day:number)=>Math.floor((day+3)/7); // 1970-01-01 was Thursday.
const count=(n:unknown,max=99999999)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0?Math.min(n,max):0;
const contains=<T extends string>(all:readonly T[],n:unknown)=>all.find(v=>v===n);
const compare=(a:Entry,b:Entry)=>b.score-a.score||a.seconds-b.seconds||a.day-b.day;

export function readCareer(value?:unknown):Career{
  const data=(value&&typeof value==='object'?value:{}) as Partial<Career>;
  const unlocked=missions.filter(id=>Array.isArray(data.unlocked)&&data.unlocked.includes(id));
  const vault=readVault(data.vault);
  const pilots={} as Career['pilots'];
  for(const id of operators){
    const raw=data.pilots?.[id],xp=count(raw?.xp),tier=count(raw?.tier)<=prices.length?count(raw?.tier):0;
    pilots[id]={xp,tier,legend:contains(vault.owned,raw?.legend),
      partner:raw?.partner===id?undefined:contains(operators,raw?.partner),path:xp>=milestones[1]!?contains(branches,raw?.path):undefined,
      option:tier?contains(options,raw?.option):undefined,relic:contains(unlocked,raw?.relic)};
  }
  const boards:Career['boards']={};
  if(data.boards)for(const m of missions)for(const d of difficulties)for(const mode of modes){
    const k=boardKey(m,d,mode),raw=data.boards[k];
    if(!raw)continue;
    const rows:Entry[]=[];
    if(Array.isArray(raw.rows))for(const r of raw.rows.slice(0,5)){
      if(r&&count(r.score)&&contains(operators,r.operator)&&count(r.seconds)&&r.seconds<=345)
        rows.push({operator:r.operator,score:r.score,seconds:r.seconds,day:count(r.day,100000)});
    }
    rows.sort(compare);
    boards[k]={best:Math.max(count(raw.best),rows[0]?.score??0),rows};
  }
  const period=(p?:Period)=>({key:count(p?.key,100000),value:count(p?.value)});
  return {pilots,unlocked,vault,service:readService(data.service),boards,scrap:count(data.scrap),day:period(data.day),week:period(data.week)};
}

// Historical scores have no operator, time or date. Keep the best, never invent a ranked run.
export function inheritClear(c:Career,id:Mission,d:Difficulty,mode:RecordMode,score:number){
  const k=boardKey(id,d,mode);
  if(!c.unlocked.includes(id))c.unlocked.push(id);
  const old=c.boards[k];
  c.boards[k]={best:Math.max(count(score),old?.best??0),rows:old?.rows??[]};
}

export type Change={type:'build';value:Legend}|{type:'legend';value?:Legend}|{type:'partner';value:Operator}|
  {type:'title';value?:Medal}|{type:'path';value:Branch}|{type:'option';value:Option}|
  {type:'upgrade'}|{type:'relic';value?:Mission};
export function change(c:Career,id:Operator,action:Change):Career{
  const p={...c.pilots[id]};
  let scrap=c.scrap;
  switch(action.type){
    case 'build':{
      const k=action.value;
      if(!canBuild(c.vault,c.unlocked,scrap,k))return c;
      return {...c,scrap:scrap-recipes[k].parts,vault:{...c.vault,owned:[...c.vault.owned,k]}};
    }
    case 'legend':
      if(action.value&&!c.vault.owned.includes(action.value))return c;
      p.legend=action.value;break;
    case 'partner':
      if(action.value===id||!operators.includes(action.value))return c;
      p.partner=action.value;break;
    case 'title':
      if(action.value&&!c.service.earned.includes(action.value))return c;
      return {...c,service:{...c.service,title:action.value}};
    case 'path':
      if(level(p)<2||!branches.includes(action.value))return c;
      p.path=action.value;break;
    case 'upgrade':{
      const cost=prices[p.tier];
      if(cost===undefined||scrap<cost)return c;
      scrap-=cost;p.tier++;p.option??='cell';break;
    }
    case 'option':
      if(!p.tier||!options.includes(action.value))return c;
      p.option=action.value;break;
    case 'relic':
      if(action.value&&!c.unlocked.includes(action.value))return c;
      p.relic=action.value;break;
  }
  return {...c,scrap,pilots:{...c.pilots,[id]:p}};
}

// Each recovered rig trades starting durability against pulse and ultimate power.
export const relicStats={
  harbor:[6,8,0],tunnel:[0,12,3],tower:[3,0,8],plant:[8,0,4],
  demolition:[10,3,0],offshore:[5,5,4],rail:[0,5,9],solar:[0,0,12],
  wind:[4,11,0],cryo:[12,0,0],forge:[0,16,0],dam:[7,3,3]
} as const satisfies Record<Mission,readonly [number,number,number]>;
const pairs=[
  ['harbor','tunnel','hull'],['tower','plant','focus'],['demolition','offshore','shield'],
  ['rail','solar','pulse'],['wind','cryo','step'],['forge','dam','engine']
] as const;
type SetKey=typeof pairs[number][2];
export function link(c:Career,id:Mission){
  const [a,b,key]=pairs.find(([a,b])=>a===id||b===id)!;
  return {key,other:a===id?b:a,ready:c.unlocked.includes(a)&&c.unlocked.includes(b)};
}
export function deployed(c:Career,id:Operator):Pilot{
  const p=c.pilots[id],pair=p.relic&&link(c,p.relic);
  return {...p,set:pair?.ready?pair.key:undefined};
}
export const awakened=(p:Pilot)=>!!p.path&&level(p)>=5;
export function awaken(g:WestGate){
  if(!awakened(g.pilot))return;
  switch(g.operator){
    case 'player':g.guard=1;g.charge=100;break;
    case 'kang_taesik':g.player.hp=Math.min(g.maxHP,g.player.hp+25);g.guard=1;break;
    case 'yoon_sungho':
      for(const d of g.drones)if(!(d.heavy&&g.shields)&&Math.hypot(d.x-g.player.x,d.z-g.player.z)<=10){
        d.hp-=12;d.hit=.35;g.cue('beam',d,g.player);
      }
      break;
    case 'lee_jaehoon':g.counter.accelerate(g.time+6);break;
    case 'lim_junho':g.skillTime+=2;g.immune=Math.max(g.immune,2);break;
    case 'safety_monitor':
      for(const d of g.drones)if(!d.heavy){d.frozen=3;d.aim=undefined}
      g.weak+=3;break;
  }
}
export function bonuses(p:Pilot){
  const [hp,pulse,focus]=p.relic?relicStats[p.relic]:[0,0,0];
  return {hp:hp+(p.set==='hull'?12:0),pulse:pulse+p.tier*5+(p.set==='pulse'?25:0),
    focus:focus+(level(p)>=6?5:0)+(p.set==='focus'?15:0),cooldown:15-p.tier-(p.set==='engine'?3:0)};
}

// Two mutually exclusive branches. Level 4 extends the selected trigger.
export function technique(g:WestGate,trigger:Branch){
  const p=g.pilot;
  if(p.path!==trigger||level(p)<2)return;
  const deep=level(p)>=4;
  if(trigger==='guard'){
    if(deep)g.skill=Math.min(100,g.skill+6);
    switch(g.operator){
      case 'player':g.skill=Math.min(100,g.skill+8);break;
      case 'kang_taesik':g.player.hp=Math.min(g.maxHP,g.player.hp+5);break;
      case 'yoon_sungho':g.weak=Math.max(g.weak,1.6);break;
      case 'lee_jaehoon':g.counter.accelerate(g.time+1.6);break;
      case 'lim_junho':g.immune=Math.max(g.immune,1.2);break;
      case 'safety_monitor':for(const s of g.strikes){s.delay+=.35;s.duration+=.35}break;
    }
  }else{
    if(deep)g.charge=Math.min(100,g.charge+25);
    switch(g.operator){
      case 'player':g.skillTime+=.65;break;
      case 'kang_taesik':g.player.hp=Math.min(g.maxHP,g.player.hp+12);break;
      case 'yoon_sungho':g.guard=1;break;
      case 'lee_jaehoon':g.skillTime+=1;break;
      case 'lim_junho':g.skillTime+=1.2;break;
      case 'safety_monitor':g.weak+=2;g.skillTime+=2;break;
    }
  }
}
export function onModule(g:WestGate){
  switch(g.pilot.option){
    case 'kit':g.player.hp=Math.min(g.maxHP,g.player.hp+6);break;
    case 'cell':g.skill=Math.min(100,g.skill+8);break;
    case 'scan':g.weak+=3;break;
  }
}

const daily=[['clear',1],['kills',25],['calls',1]] as const;
const weekly=[['clear',5],['calls',6],['evade',8]] as const;
export function challengeFor(c:Career,period:'day'|'week',day:number){
  const short=period==='day',cycle=short?daily:weekly;
  const old=c[period],key=Math.max(old.key,short?day:weekKey(day));
  const [goal,need]=cycle[key%cycle.length]!;
  return {key,goal,need,value:old.key===key?Math.min(need,old.value):0,reward:short?2:7};
}
export type Payout={seasonPay:number;medals:Medal[];xp:number;scrap:number;unlock?:Mission;rank:number;record:boolean;day:boolean;week:boolean;levelUp:boolean};
export function settleCareer(old:Career,g:WestGate,day:number){
  if(g.status==='active'||g.payout)return;
  const c=readCareer(old),p=c.pilots[g.operator],before=level(p),clear=g.status==='clear';
  const trial=g.trial;
  const base=trial?Math.min(200,trial.progress*8)+(trial.fulfilled?50:0):clear?(g.shift?175:100):0;
  const scrap=trial?Math.min(10,trial.progress)+(trial.paid?5:0):clear?(g.shift?5:3):0;
  const xp=base+Math.min(50,g.kills*2)+25*g.tactics.completed;
  const seasonPay=settleWeek(c.vault,g,day);
  const reward:Payout={xp,seasonPay,medals:decorate(c.service,g),scrap:scrap+g.tactics.completed+seasonPay,
    rank:0,record:false,day:false,week:false,levelUp:false};
  p.xp=count(p.xp+xp);reward.levelUp=level(p)>before;
  const earned={clear:Number(trial?.fulfilled??clear),kills:g.kills,calls:g.tactics.completed,evade:g.counter.count};
  for(const period of ['day','week'] as const){
    const q=challengeFor(c,period,day);
    const value=Math.min(q.need,q.value+earned[q.goal]);
    if(q.value<q.need&&value===q.need){reward[period]=true;reward.scrap+=q.reward}
    c[period]={key:q.key,value};
  }
  c.scrap=count(c.scrap+reward.scrap);
  if(clear&&!trial){
    if(!c.unlocked.includes(g.mission)){c.unlocked.push(g.mission);reward.unlock=g.mission}
    const key=boardKey(g.mission,g.difficulty,runMode(g)),board=c.boards[key]??{best:0,rows:[]};
    const entry={operator:g.operator,score:g.score,seconds:Math.max(1,Math.ceil(g.time)),day};
    reward.record=entry.score>board.best;
    board.best=Math.max(board.best,entry.score);
    board.rows=[...board.rows,entry].sort(compare).slice(0,5);
    reward.rank=board.rows.indexOf(entry)+1;
    c.boards[key]=board;
  }
  g.payout=reward;
  return c;
}

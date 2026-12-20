import {expect,it} from 'vitest';
import {WestGate,type Flyer} from '../src/engine/watch-remaster';
import {Shift} from '../src/engine/watch-shift';
import {amount,catalog,collection,inGap,pairs,type Chip} from '../src/engine/watch-counter';
const idle={x:0,z:0,dash:false,pulse:false};
function boss(g:WestGate){
  const target:Flyer={heavy:true,id:100,x:0,z:0,hp:300,hit:0,cooldown:5};
  g.drones.push(target);g.wave=3;
  return target;
}
function alarm(g:WestGate,delay:number){
  g.strikes.push({x:g.player.x,z:g.player.z,delay,duration:1,radius:2});
}
it('limits precision credit to one per dash and lets a charged return reach a distant boss once',()=>{
  const g=new WestGate(),d=boss(g);
  alarm(g,.25);alarm(g,.23);
  g.step(.05,{...idle,z:1,dash:true});
  expect(g.counter.count).toBe(1);expect(g.charge).toBe(100);
  expect(g.counter.points).toBe(60);
  d.z=-9;
  const hp=d.hp;
  g.step(.05,{...idle,pulse:true,dash:true});
  expect(g.counter.count).toBe(1);
  expect(d.hp).toBe(hp-9);
  expect(g.counter.remaining(g.time)).toBe(0);
  g.charge=100;g.step(.05,{...idle,pulse:true});
  expect(d.hp).toBe(hp-9);
});
it('does not credit an early dodge, a remote strike, or a dash on cooldown',()=>{
  const g=new WestGate();
  alarm(g,.45);g.step(.1,{...idle,dash:true});
  alarm(g,.2);g.step(.1,{...idle,dash:true});
  expect(g.counter.count).toBe(0);
  g.dash=0;g.strikes.forEach(s=>s.x=10);g.step(.1,{...idle,dash:true});
  expect(g.counter.count).toBe(0);
});
it('resets a chain on damage, keeps it on guard, and caps the multiplier at three',()=>{
  const g=new WestGate();
  for(let i=0;i<4;i++){
    g.time+=3;g.dash=0;alarm(g,.29);g.step(.05,{...idle,dash:true});
  }
  expect(g.counter.chain).toBe(3);expect(g.counter.points).toBe(540);
  g.guard=1;g.immune=0;g.harm(1);expect(g.counter.chain).toBe(3);
  g.immune=0;g.harm(1);expect(g.counter.chain).toBe(0);expect(g.counter.peak).toBe(3);
  expect(g.counter.remaining(g.time)).toBe(0);
});
it('prevents a return and simultaneous pulse from bypassing an extreme shield',()=>{
  const g=new WestGate('plant',2,{},{operator:'player',difficulty:'extreme'}),d=boss(g);
  g.drones.push({...d,id:101,hp:14,heavy:false,relayGuard:true});
  alarm(g,.2);g.step(1/60,{...idle,dash:true,pulse:true});
  expect(d.hp).toBe(300);expect(g.shields).toBe(0);
});
it('allows the safe sector, precise dash or a single hit as the moving front passes',()=>{
  for(const method of ['move','dodge','idle']){
    const g=new WestGate();boss(g);
    for(let i=0;i<14;i++)g.step(.1,idle);
    const r=g.counter.ring!;
    expect(r.resolved).toBe(false);
    expect(inGap(r,g.player)).toBe(false);
    if(method==='move'){
      g.player.x=r.x+Math.cos(r.angle)*5;g.player.z=r.z+Math.sin(r.angle)*5;
      expect(inGap(r,g.player)).toBe(true);
    }
    for(let i=0;i<16;i++)g.step(.1,{...idle,dash:method==='dodge'&&g.counter.danger(g)<.29});
    expect(g.hits).toBe(method==='idle'?1:0);
    expect(g.counter.count).toBe(method==='dodge'?1:0);
    expect(r.resolved).toBe(true);
  }
});
it('keeps the story boss free of shockwaves and pauses incoming fronts during time stop',()=>{
  const story=new WestGate('harbor',1,{},{operator:'player',difficulty:'story'});
  boss(story);
  const g=new WestGate();boss(g);
  for(let i=0;i<10;i++){story.step(.1,idle);g.step(.1,idle)}
  expect(story.counter.ring).toBeUndefined();
  const radius=g.counter.ring!.radius;
  g.skill=100;g.step(.15,{...idle,skill:true});
  expect(g.counter.ring!.radius).toBe(radius);
});
it('rewards a matched circuit without changing the underlying gear or allowing duplicate choices',()=>{
  const seen=new Set<string>(),grades=new Set<number>();
  for(let seed=0;seed<300;seed++){
    const g=new WestGate('harbor',seed);
    for(let i=0;i<3;i++){
      g.choices=['boost','scanner','boots'];
      const draft=g.counter.offers(g);
      expect(g.counter.offers(g)).toEqual(draft);
      expect(new Set(draft.map(k=>k.trigger)).size).toBe(3);
      const pick=i?draft.findIndex(c=>g.counter.linked(c)):0;
      expect(pick).toBeGreaterThanOrEqual(0);
      const id=g.choices[pick]!;
      expect(g.equip(id)).toBe(true);expect(g.equip(id)).toBe(false);
      grades.add(draft[pick]!.tier);
    }
    expect(g.counter.chips).toHaveLength(3);
    g.counter.unlocked.forEach(k=>seen.add(k));
  }
  expect(grades.size).toBe(4);expect(seen.size).toBe(catalog.length+pairs.length);
  expect(collection(['bad',...seen,...seen])).toHaveLength(45);
  expect(collection({})).toEqual([]);
});
it('triggers the equipped effects with clamps and preserves the dash before applying a cooldown rebate',()=>{
  const g=new WestGate(),a=g.counter;
  const c:Chip={trigger:'evade',output:'heal',tier:0};
  a.chips.push(c,{...c,trigger:'pulse'},{trigger:'skill',output:'cool',tier:3});
  expect(amount(c,a.linked(c))).toBe(6);
  g.player.hp=93;g.skill=100;alarm(g,.2);
  g.step(.1,{...idle,skill:true,dash:true});
  expect(g.counter.count).toBe(0);
  expect(g.player.z).toBeCloseTo(3.1);
  g.step(.1,idle);expect(g.dash).toBeLessThan(1.3);
  g.charge=100;g.step(.01,{...idle,pulse:true});expect(g.player.hp).toBe(99);
  a.fire(g,'evade');expect(g.player.hp).toBe(100);
});
it('leaves the rescue weapon and module drafts intact while limiting circuits to three',()=>{
  const s=new Shift(1),g=new WestGate('harbor',1,{},undefined,undefined,false,s);
  s.main='split';s.arsenal.module='scanner';
  for(const level of [0,1,4,8,9]){
    s.level=level;g.choices=['boost','capacitor','scanner'];
    expect(g.counter.offers(g)).toHaveLength([0,4,8].includes(level)?3:0);
    expect(g.equip('boost')).toBe(level!==9);
  }
  expect(g.counter.chips).toHaveLength(3);
});
it('leads moving relay routes and does not blanket mobile rescue teams in additional warnings',()=>{
  const g=new WestGate(),s=new WestGate('harbor',1,{},undefined,undefined,false,new Shift(1));
  g.wave=1;
  for(let i=0;i<52;i++){
    const x=i<44?-1:1;
    g.step(.1,{...idle,x});s.step(.1,{...idle,x});
  }
  expect(g.strikes.length).toBeGreaterThanOrEqual(2);
  expect(s.strikes.filter(k=>k.source==='site')).toHaveLength(0);
});

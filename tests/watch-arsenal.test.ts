import {expect,it} from 'vitest';
import {WestGate,type Flyer} from '../src/engine/watch-remaster';
import {Shift,combinations,journal,saveShift,weapons} from '../src/engine/watch-shift';
import {modules} from '../src/engine/watch-arsenal';

const idle={x:0,z:0,dash:false,pulse:false};
const enemy=(x:number,z:number):Flyer=>({x,z,id:x*10+z,heavy:false,hp:100,hit:0,cooldown:1});
function battle(){
  const s=new Shift(42),g=new WestGate('harbor',42,{},undefined,undefined,false,s);
  return {g,s,h:s.arsenal};
}

it('offers the three active tools after the primary, then retains the selected tool',()=>{
  const {g,s,h}=battle();
  s.xp=s.need;g.step(.1,idle);expect(g.equip('boots')).toBe(true);
  s.xp=s.need;g.step(.1,idle);expect(g.choices).toEqual(modules);
  expect(g.equip('capacitor')).toBe(true);
  s.xp=s.need;g.step(.1,idle);expect(s.moduleDraft).toBe(false);
  expect(g.equip('boots')).toBe(true);expect(h.module).toBe('capacitor');
});
it('rail hits a column of enemies and rewards stopping before the shot',()=>{
  const {g,h}=battle();
  h.module='boost';const a=enemy(0,2),b=enemy(0,-4),c=enemy(3,-2);
  h.tick(g,.3);g.drones=[a,b,c];h.tick(g,.1);
  expect([a.hp,b.hp,c.hp]).toEqual([76,76,100]);expect(h.hits).toBe(2);
});
it('signals the rail shot before it fires, including when overdrive ends mid-cycle',()=>{
  const {g,h}=battle();h.module='boost';g.drones=[enemy(0,2)];
  h.tick(g,.1);expect(h.rails[0]?.charged).toBe(false);
  h.hotUntil=1;
  expect(h.untilShot(0)).toBeCloseTo(1.3);
  g.time=.9;g.player.moving=true;h.tick(g,.9);
  expect(h.railSignal(g.time)).toBe('brace');
  g.time=1.2;g.player.moving=false;h.tick(g,.3);
  expect(h.railSignal(g.time)).toBe('charged');
  g.time=1.5;h.tick(g,.3);expect(h.rails[0]?.charged).toBe(true);
});
it('mine waits for close enemies and interrupts their charge',()=>{
  const {g,h}=battle();h.module='scanner';h.tick(g,.1);
  expect(h.mines).toHaveLength(1);
  const a=enemy(0,4);a.aim={x:3,z:0};g.drones=[a];h.tick(g,.1);
  expect(a.aim).toBeUndefined();expect(a.frozen).toBeGreaterThan(1);expect(a.hp).toBe(84);
});
it('rockets track moving targets and detonate after travel without piercing the escort shield',()=>{
  const {g,h}=battle();h.module='capacitor';
  const a=enemy(0,-3),boss={...enemy(0,2),heavy:true},guard={...enemy(0,2),relayGuard:true};
  g.drones=[a,guard,boss];h.tick(g,.1);expect(h.rockets).toHaveLength(3);
  a.z=2;g.time=.4;h.tick(g,.1);expect(h.rockets[0]?.to.z).toBe(2);expect(a.hp).toBe(100);
  g.time=.55;h.tick(g,.1);expect(a.hp).toBeLessThan(100);expect(boss.hp).toBe(100);
});
it('counts a leader drop only on pickup and limits splitter children to available slots',()=>{
  const {g,h}=battle();
  g.drones=Array.from({length:23},(_,i)=>enemy(i,0));
  const d=enemy(0,5);d.special='splitter';h.defeat(g,d);expect(h.recovered).toBe(0);
  expect(g.drones).toHaveLength(24);h.tick(g,.1);expect(h.recovered).toBe(1);
  h.defeat(g,d);g.time=8;h.tick(g,.1);expect(h.recovered).toBe(1);
});
it('leaving the sniper line avoids damage, and a frozen jammer no longer cuts range',()=>{
  const {g,h}=battle(),a=enemy(0,0);a.special='sniper';a.cooldown=0;
  h.advance(g,a,.1,5);expect(a.aim).toBeDefined();g.player.x=3;h.advance(g,a,1.5,6);
  expect(g.hits).toBe(0);a.special='jammer';g.drones=[a];h.tick(g,.1);
  expect(h.jammed).toBe(true);a.frozen=.5;h.tick(g,.1);expect(h.jammed).toBe(false);
});
it('requires sustained hold to spend three cores and never spawns the final boss twice',()=>{
  const {g,s,h}=battle();g.time=190;g.rescue='safe';g.switched=true;
  s.level=12;s.mini=s.miniDone=true;s.legend='split';h.recovered=3;
  // Jumping the clock queues all three prior gate attacks. Resolve each before calling.
  for(let i=0;i<3;i++){
    g.step(.05,idle);expect(s.raider).toBeDefined();expect(s.canCall(g)).toBe(false);
    const carrier=s.raider!;s.defeated(g,carrier);g.drones=g.drones.filter(d=>d!==carrier);
  }
  Object.assign(g.player,s.callPoint);
  expect(s.canCall(g)).toBe(true);
  g.step(.15,idle);g.step(.1,{...idle,x:1});expect(s.callProgress).toBe(0);
  for(let i=0;i<11;i++)g.step(.15,idle);
  expect(h.spent).toBe(3);expect(h.upgraded).toBe(false);expect(s.early).toBe(true);
  expect(s.final).toBe(true);g.time=266;g.step(.1,idle);
  expect(g.drones.filter(d=>d.heavy)).toHaveLength(1);
});
it('tracks exactly nine distinct complete pairings and migrates older saves',()=>{
  const {g,s,h}=battle();let log=journal({best:50,wins:['shield'],builds:['wrong']});
  expect(log.builds).toBeUndefined();expect(log.best).toBe(50);
  for(const w of weapons)for(const m of modules){
    s.legend=w;h.module=m;g.status='clear';log=saveShift(log,g);
  }
  expect(journal(saveShift(log,g)).builds).toEqual(combinations);
});

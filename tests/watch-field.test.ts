import {it,expect} from 'vitest';
import {sites} from '../src/engine/watch-campaign';
import {WestGate,type Flyer} from '../src/engine/watch-remaster';
import {CameraRig,localDirection,views} from '../src/ui/watch-remaster/camera';

it.each(sites)('requires the %s interaction and applies its counter only once per enemy',site=>{
  const g=new WestGate(site,4),op=g.operation;
  g.time=12;op.tick(g,.05);const pad=op.pad!;
  expect(pad).toBeDefined();
  Object.assign(g.player,{x:pad.x,z:pad.z});
  op.tick(g,.1);expect(op.total).toBe(0);
  if(op.rule.trigger==='dash')g.dash=g.dodgePeriod;
  if(op.rule.trigger==='pair'){
    expect(pad.step).toBe(1);Object.assign(g.player,{x:pad.x,z:pad.z});
  }
  if(op.rule.trigger==='hold'){
    g.player.moving=true;op.tick(g,.1);expect(pad.hold).toBe(0);g.player.moving=false;
  }
  for(let i=0;i<9&&!op.action;i++){g.time+=.1;op.tick(g,.1)}
  expect(op.total).toBe(1);expect(op.pad).toBeUndefined();
  const shape=op.shape(g)!;
  const enemy:Flyer={id:1,x:shape.x+.4,z:shape.z,hp:20,heavy:false,cooldown:1,hit:0};
  g.drones=[enemy];g.player.hp=75;
  g.strikes=[{x:0,z:shape.z,delay:2,radius:2,duration:2}];
  g.time+=.12;op.tick(g,.12);expect(enemy.hp).toBe(15);expect(op.bonus).toBe(170);
  g.time+=.12;op.tick(g,.12);expect(enemy.hp).toBe(15);
  if(site==='plant'){expect(enemy.frozen).toBe(2.5);g.time+=.36;op.tick(g,.1);expect(g.player.hp).toBe(77)}
  if(site==='offshore')expect(g.strikes).toHaveLength(0);
  if(site==='tower')expect(enemy.x).toBeGreaterThan(shape.x+2);
  if(site==='demolition')expect(op.shape(g)!.width).toBeGreaterThan(shape.width);
  if(site==='harbor')expect(op.shape(g)!.x).not.toBe(shape.x);
  if(site==='tunnel'){g.player.z=4;expect(op.shape(g)!.z).toBe(4)}
  g.time+=6;op.tick(g,.1);expect(op.action).toBeUndefined();
});
it('does not hit a shielded commander, award an expired pad or repeat during extraction',()=>{
  const g=new WestGate('tower'),op=g.operation;
  g.time=13;op.tick(g,.1);g.time=26;op.tick(g,.1);expect(op.pad).toBeUndefined();expect(op.bonus).toBe(0);
  const boss={id:3,heavy:true,x:0,z:5,hp:50,cooldown:1,hit:0};
  g.drones=[boss,{...boss,id:4,heavy:false,relayGuard:true,x:11}];
  op.action={x:0,z:5,start:g.time,side:1,next:0};
  op.tick(g,.1);expect(boss.hp).toBe(50);
  g.drones=[];g.wave=3;op.tick(g,.1);expect(op.action).toBeUndefined();
});
it('keeps input in screen coordinates as the camera sweeps and widens under pressure',()=>{
  const rig=new CameraRig(),g=new WestGate();
  for(const id of views)for(let i=0;i<45;i++){
    rig.update(g,id,1/60,false,false,false);
    const {x,z}=localDirection(1,0,rig.yaw);
    expect(x*Math.cos(rig.yaw)-z*Math.sin(rig.yaw)).toBeCloseTo(1);
    expect(x*Math.sin(rig.yaw)+z*Math.cos(rig.yaw)).toBeCloseTo(0);
  }
  expect(rig.yaw).toBeGreaterThan(.5);
  rig.update(g,'auto',1,false,false,true);
  const height=rig.height;
  g.strikes=[{x:1,z:1,radius:2,duration:1,delay:.7}];
  rig.update(g,'auto',.2,false,false,false);expect(rig.height).toBeGreaterThan(height);
  rig.update(g,'overhead',.02,false,true,false);expect(rig.yaw).toBeCloseTo(0);
});
it('can actually deflect a high-rise ambush despite the starting auto-fire',()=>{
  const g=new WestGate('tower',1);
  for(let i=0;i<200;i++){
    if(g.choices.length)g.equip(g.choices[0]!);
    const t=g.operation.pad??(g.objective==='relay'?g.targets[1]:undefined);
    const move=t&&Math.hypot(t.x-g.player.x,t.z-g.player.z)>.45;
    g.step(.1,{x:move?t.x-g.player.x:0,z:move?t.z-g.player.z:0,pulse:false,dash:false});
  }
  expect(g.operation.total).toBe(1);expect(g.operation.hits).toBeGreaterThan(0);
});

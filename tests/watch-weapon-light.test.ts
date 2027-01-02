import {expect,it,vi} from 'vitest';
import * as T from 'three';
import {Shift} from '../src/engine/watch-shift';
import {WestGate} from '../src/engine/watch-remaster';
import {weaponLight,lightLimit} from '../src/ui/watch-remaster/WeaponLight';
import {discharge,weaponFlight,equipmentLight} from '../src/ui/survivors-weapon-light';
import type {ProjectileKind} from '../src/domain/patrol-survivors';
import {createInitialSurvivorsState} from '../src/engine/patrol-survivors-engine';

it('batches live rails, blade wakes, missile trails and impacts without mutating combat',()=>{
  const s=new Shift(2,'split'),g=new WestGate('harbor',2,{},undefined,undefined,false,s);
  const parent=new T.Group(),render=weaponLight(parent,false),origin=new T.Vector3(0,1,2);
  g.time=2;s.legend='shield';
  const target={x:3,z:1,hp:40,hit:0,id:2,heavy:false,cooldown:1};
  const shot={time:1.9,from:{x:1,z:0},to:{x:6,z:7}};
  s.arsenal.rails.push({...shot,charged:true});s.arsenal.rockets.push({...shot,side:-1,target});
  for(let i=0;i<8;i++)s.blades.push({x:i,z:i});
  for(let i=0;i<60;i++){
    s.arcs.push({a:shot.from,b:shot.to,kind:'split',start:1.9});
    s.arsenal.bursts.push({x:i,z:i,time:1.9,size:2,color:0xabcdef});
    g.cue('beam',target,g.player);
  }
  const snapshot=JSON.stringify([g.effects,s,origin]);
  render(g,origin,false);expect(parent.children).toHaveLength(1);
  const mesh=parent.children[0] as T.Mesh;
  const geo=mesh.geometry;expect(geo.drawRange.count).toBe(lightLimit*6);
  for(const attr of Object.values(geo.attributes))expect(attr.array.every(Number.isFinite)).toBe(true);
  render(g,origin,true);expect(geo.drawRange.count).toBeLessThanOrEqual(180*6);
  expect(JSON.stringify([g.effects,s,origin])).toBe(snapshot);
  render(g,origin,false,true);expect(mesh.visible).toBe(false);expect(geo.drawRange.count).toBe(0);
  // An idle run contains just the two foot arcs and the companion exhaust.
  const idle=new WestGate();render(idle,origin,false);
  expect(geo.drawRange.count).toBe(18*6);
  idle.player.moving=true;idle.cue('dash',idle.player);idle.player.x+=2;idle.time+=.1;
  idle.drones.push({...target,aim:{x:1,z:2},hit:.12});
  render(idle,origin,false);expect(geo.drawRange.count).toBeGreaterThan(18*6);
  idle.drones=[];idle.player.moving=false;idle.time+=.5;
  render(idle,origin,false);expect(geo.drawRange.count).toBe(18*6);
  const calm=new T.Group();weaponLight(calm,true)(g,origin,false);expect(calm.children[0]!.visible).toBe(false);
});
it('keeps launch, impact, worker, blocked, low-flash and evolution paths distinct',()=>{
  const call=vi.fn(),save=vi.fn(),restore=vi.fn();
  const ctx=new Proxy({save,restore},{get:(o,p)=>Reflect.get(o,p)??call}) as unknown as CanvasRenderingContext2D;
  const e={kind:'hunter_beam',projectileId:'1',phase:'impact',angle:1,radius:5,x:3,y:2} as const;
  discharge(ctx,{...e,worker:true},.3,1);discharge(ctx,{...e,blocked:true},.3,1);
  discharge(ctx,{...e,phase:'release'},.3,1);discharge(ctx,e,.3,0);
  const state=createInitialSurvivorsState();
  equipmentLight(ctx,state,0);expect(save).not.toHaveBeenCalled();
  vi.stubGlobal('document',{createElement:()=>({getContext:()=>null})});
  try{
    const kinds:ProjectileKind[]=['radio','extinguisher','cone_trap','drone_laser','grout_slug','emp_pulse',
      'satellite_wave','cryo_blast','tesla_bolt','emf_beam','hunter_beam','hydraulic_wave','plasma_arc'];
    for(const kind of kinds){
      const p=Object.freeze({kind,id:'a',x:1,y:1,radius:10,vx:0,vy:0,duration:.31,damage:10,pierce:1});
      weaponFlight(ctx,p,state.player,1,.7);
      discharge(ctx,{...e,kind,phase:'launch'},.3,1);discharge(ctx,{...e,kind},.4,1);
    }
    state.evolutionBanner={title:'',subtitle:'',icon:'',equipmentId:'plasma_grid',timer:3};
    equipmentLight(ctx,state,1);
    expect(save).toHaveBeenCalledTimes(40);expect(restore.mock.calls.length).toBe(save.mock.calls.length);
    expect(call.mock.calls.flat().filter(v=>typeof v==='number').every(Number.isFinite)).toBe(true);
  }finally{vi.unstubAllGlobals()}
});
it('keeps movement history local to a run and leaves guided workers free of destruction sparks',()=>{
  const draw=vi.fn(),fill=vi.fn(),save=vi.fn(),restore=vi.fn();
  const ctx=new Proxy({save,restore,fill},{get:(o,p)=>Reflect.get(o,p)??draw}) as unknown as CanvasRenderingContext2D;
  const g=createInitialSurvivorsState();g.phase='playing';g.hazards=[];
  const e={x:g.player.x,y:g.player.y,type:'UNHELMETED' as const};
  vi.stubGlobal('document',{createElement:()=>({getContext:()=>null})});
  try{
    g.lastKilledEvents=[e];equipmentLight(ctx,g,1);
    const start=fill.mock.calls.length;
    g.gameTime+=.03;g.player.x+=5;g.player.isDashing=true;
    g.lastKilledEvents=[{...e,type:'RUNAWAY_CART'}];
    const before=JSON.stringify(g);
    equipmentLight(ctx,g,1);expect(fill.mock.calls.length).toBe(start+1);
    expect(JSON.stringify(g)).toBe(before);
    g.gameTime+=.5;g.lastKilledEvents=[];equipmentLight(ctx,g,1);
    expect(fill.mock.calls.length).toBe(start+1);
    expect(save.mock.calls.length).toBe(restore.mock.calls.length);
  }finally{vi.unstubAllGlobals()}
});

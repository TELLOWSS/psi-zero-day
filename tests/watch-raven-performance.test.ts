// @vitest-environment node
import {it,expect} from 'vitest';
import {Group,Mesh,Texture} from 'three';
import {sculpt} from '../src/ui/watch-remaster/RavenFace';
import {Film,duration,expression,rehearsal,stroke,transformation} from '../src/ui/watch-remaster/RavenPerformance';

it('plays only a successful first awakening and does not re-arm on skip',()=>{
  const reel=new Film();
  expect(reel.trigger(-Infinity,-Infinity,false)).toBe(false);
  expect(reel.trigger(-Infinity,1,true)).toBe(false);
  expect(reel.trigger(-Infinity,1,false)).toBe(true);
  expect(reel.current?.kind).toBe('eclipse');
  reel.stop();
  expect(reel.trigger(1,10,false)).toBe(false);
  expect(reel.advance(.08)).toBe(false);
});
it('allows independent replays and ends cleanly on a long frame',()=>{
  const f=new Film();
  for(const kind of ['sword','eclipse','sword'] as const){
    f.start(kind);expect(f.advance(duration[kind]-.04)).toBe(false);
    expect(f.advance(.15)).toBe(true);expect(f.current).toBeUndefined();
  }
});
it('follows the same contact directions across five distinct attacks and a crescent',()=>{
  expect([0,1,2,3,4,5].map(i=>rehearsal(.69*i+.1).move)).toEqual([1,2,3,4,5,7]);
  expect(stroke(1,.2).y).toBeGreaterThan(stroke(1,.7).y);
  expect(stroke(2,.2).x).toBeGreaterThan(stroke(2,.7).x);
  expect(stroke(3,.41).z).toBeGreaterThan(.95);
  expect(stroke(4,.2).y).toBeLessThan(stroke(4,.7).y);
  expect(stroke(5,.11).y).toBeGreaterThan(.97);
  for(let i=1;i<=8;i++){
    expect(stroke(i,0).weight+stroke(i,1).weight).toBe(0);
    for(let j=0;j<=60;j++){
      const {x,y,z}=stroke(i,j/60);
      expect(Math.hypot(x,y,z)).toBeCloseTo(1,6);
    }
  }
});
it('closes the lids before ignition, then raises the guard and unfolds the vanes',()=>{
  const head=new Group(),act=sculpt(head,new Texture());
  const w=(head.children[0] as Mesh).morphTargetInfluences!;
  const shut=expression(0,0,0,1,.3);act(shut);
  expect(w[0]).toBe(1);expect(shut.light).toBe(0);
  const awake=expression(0,0,0,1,.91);act(awake);
  expect(w[0]).toBe(0);expect(awake.light).toBe(1);
  expect(transformation(1.42)).toMatchObject({guard:1,wings:0});
  expect(transformation(2.51)).toMatchObject({wings:1,guard:0,flare:0,power:1});
  act(expression(2.28,0,0,0));expect(w[0]).toBeCloseTo(1);
  act(expression(1,1,1,0));expect(w.slice(1)).toEqual([1,0,1]);
});

import {readFileSync,existsSync} from 'node:fs';
import {readCostume} from '../src/ui/watch-remaster/RavenAccess';
import {eventPack} from '../src/ui/watch-remaster/RavenEvent';
it('uses the separate game pack only while the event file ships',()=>{
  const path='src/ui/watch-remaster/raven-event.bin';
  expect(Boolean(eventPack)).toBe(existsSync(path));
  expect(()=>readCostume(new ArrayBuffer(12))).toThrow();
  if(!eventPack)return;
  const bytes=Uint8Array.from(readFileSync(path)),asset=readCostume(bytes.buffer);
  expect(asset.shape.length).toBeGreaterThan(8);
  expect(asset.shape.every(row=>row.length===4&&row.every(Number.isFinite))).toBe(true);
  URL.revokeObjectURL(asset.url);
});

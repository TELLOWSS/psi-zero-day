import {describe,it,expect} from 'vitest';
import {Group,Mesh,Scene} from 'three';
import {CrewMotion,legPose,pelvisHeight,strideLength,stance,thighLength,shinLength,ankleHeight} from '../src/ui/watch-remaster/CrewMotion';
import {BootContact} from '../src/ui/watch-remaster/BootContact';
import {officer} from '../src/ui/watch-remaster/models';
import {berthMist,northBerth} from '../src/ui/watch-remaster/HarborDepth';
import {Parts} from '../src/ui/watch-remaster/parts';

describe('remaster articulated gait',()=>{
  it.each([0,1])('keeps the planted sole level without sliding, dash %i',dash=>{
    for(let i=0;i<200;i++){
      const phase=i/200;
      const y=pelvisHeight(phase,1,dash);
      const {hip,knee,ankle}=legPose(phase,1,y,-1);
      const foot=y-thighLength*Math.cos(hip)-shinLength*Math.cos(hip+knee);
      const z=-thighLength*Math.sin(hip)-shinLength*Math.sin(hip+knee);
      const angle=hip+knee+ankle;
      for(const end of [-.08,.192])expect(foot-ankleHeight*Math.cos(angle)-end*Math.sin(angle)).toBeGreaterThan(-.0001);
      if(phase<=stance){
        expect(angle).toBeCloseTo(0);
        expect(foot).toBeCloseTo(ankleHeight);
        expect(z+phase*strideLength).toBeCloseTo(stance*strideLength/2);
      }
    }
  });
  it('scales the cadence by distance, freezes against a wall and resets at briefing',()=>{
    for(const scale of [1,1.24,.91]){
      const m=new CrewMotion();
      m.advance(0,0,scale,.016,false,false,false);
      for(let j=1;j<=16;j++)m.advance(j*strideLength*scale/32,0,scale,.02,true,false,false);
      expect(m.phase).toBeCloseTo(.5);
      m.advance(strideLength*scale/2,0,scale,.1,true,false,false);
      expect(m.phase).toBeCloseTo(.5);
      m.advance(0,5,scale,.02,false,false,true);
      expect([m.phase,m.blend,m.dash]).toEqual([0,0,0]);
    }
  });
  it('keeps the wake at the landing point rather than following the ankle',()=>{
    const c=new BootContact();
    c.ankle.set(0,.32,1);c.update(1,0,.03,true);
    c.ankle.set(1,ankleHeight,1);c.update(1,0,.03,true);
    expect(c.ripple.toArray()).toEqual([1,1.05,0,1]);
    c.ankle.x=3;c.update(1,0,.05,true);
    expect(c.ripple.toArray()).toEqual([1,1.05,.05,1]);
    c.update(1,0,.03,false);expect(c.ripple.w).toBe(0);
  });
  it.each(['player','kang_taesik','yoon_sungho','lee_jaehoon','lim_junho','safety_monitor'] as const)('builds a grounded rig for %s',id=>{
    const group=new Group(),contacts=[new BootContact(),new BootContact()];
    const animate=officer(group,id,undefined,contacts);
    const player={x:2,z:5,yaw:0,hp:100,moving:false};
    const state={player,dash:0,dodgePeriod:1,showWorker:false,skillTime:0,charge:0,rescue:'waiting' as const,shift:undefined};
    animate(state,0,.016,true);
    for(const contact of contacts)expect(contact.ankle.y).toBeCloseTo(ankleHeight*1.09);
    const batches=new Set<Mesh>();
    group.traverse(o=>{if(o instanceof Mesh&&o.userData.workwear)batches.add(o)});
    expect(batches.size).toBe(1);
    const panels=[...batches][0]!.userData.panels;
    expect(Object.keys(panels).sort()).toEqual([
      'spine','thigh.L','thigh.R','shin.L','shin.R','elbow.L','elbow.R','shoulder.L','shoulder.R'
    ].sort());
    expect(new Set(Object.values(panels)).size).toBe(9);
    player.moving=true;
    for(let i=0;i<48;i++){
      player.z+=.09;
      animate(state,i/60,1/60,false);
      for(const c of contacts)expect(c.ankle.y).toBeGreaterThanOrEqual(ankleHeight-.00001);
    }
    expect(contacts.some(c=>c.ripple.w===1)).toBe(true);
  });
  it('keeps the quay equipment beyond the gate, with one switchable shaft mesh',()=>{
    const scene=new Scene(),fixed=new Parts(),lit=new Parts();
    northBerth(fixed,lit,()=>{});
    for(const b of [fixed,lit]){
      const {geometry}=b.build(scene);
      geometry.computeBoundingBox();
      expect(geometry.boundingBox!.max.z).toBeLessThan(-11);
    }
    const mist=berthMist(scene);
    expect(scene.children).toHaveLength(3);
    mist(0,false);expect(scene.children[2]!.visible).toBe(false);
    mist(1,true);expect(scene.children[2]!.visible).toBe(true);
  });
});

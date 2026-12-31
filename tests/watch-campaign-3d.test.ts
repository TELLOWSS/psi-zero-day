import {describe,expect,it} from 'vitest';
import {Mesh} from 'three';
import {WORKFACE_SPECIES} from '../src/engine/survivors-workface-roster';
import {plant} from '../src/ui/west-gate/machinery';
import {PATROL_STAGES,SurvivorsEngine,createInitialSurvivorsState} from '../src/engine/patrol-survivors-engine';
import {stageArtProfile} from '../src/ui/survivors-stage-art';
import {NIGHT_GATE} from '../src/ui/signal-watch-art';

describe('Signal Watch campaign',()=>{
  it('opens all 50 distinct sites with the relay active',()=>{
    const maps=new Set<string>();
    for(const stage of Object.values(PATROL_STAGES)){
      const state=createInitialSurvivorsState('yoon',undefined,stage.id);
      new SurvivorsEngine(state).start();
      expect(state.stageId).toBe(stage.id);
      expect(state.relay?.stations.aid).toBeDefined();
      maps.add(stage.stageNumber===1?NIGHT_GATE:stageArtProfile(stage.id).ground);
    }
    expect(maps.size).toBe(50);
  });

  it.each([...WORKFACE_SPECIES,'hoist','transformer'] as const)('builds finite %s geometry',kind=>{
    const rig=plant(kind);
    expect(rig.body.children.length).toBeGreaterThan(0);
    rig.root.traverse(o=>{
      if(!(o instanceof Mesh))return;
      o.geometry.computeBoundingSphere();
      expect(o.geometry.boundingSphere.radius).toBeGreaterThan(0);
      expect(Number.isFinite(o.geometry.boundingSphere.radius)).toBe(true);
      o.geometry.dispose();o.material.dispose();
    });
  });
});

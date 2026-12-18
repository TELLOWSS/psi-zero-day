import { describe, expect, it } from 'vitest';
import { PATROL_STAGE_IDS } from '../src/domain/patrol-survivors';
import { SurvivorsEngine, createInitialSurvivorsState } from '../src/engine/patrol-survivors-engine';
import { openRelay, RELAY_HUB, RELAY_RADIUS, tickRelay } from '../src/engine/survivors-relay';
import { terrainContains } from '../src/engine/survivors-terrain';

function run(number = 1) {
  const s = createInitialSurvivorsState('player', undefined, PATROL_STAGE_IDS[number - 1]);
  s.phase = 'playing';
  s.relay = openRelay(s);
  return s;
}

describe('Signal Watch night relay', () => {
  it('keeps both choices reachable and away from terrain and site hazards on all 150 layouts', () => {
    for (let i = 1; i <= 50; i++) {
      const s = run(i);
      for (const wave of [1,2,3]) {
        const r = openRelay(s, wave);
        for (const p of Object.values(r.stations)) {
          expect(s.terrain?.some(o => terrainContains(o, p, RELAY_RADIUS))).toBe(false);
          expect(s.stage.hazards.some(h => Math.hypot(p.x-h.x, p.y-h.y) <= h.radius + RELAY_RADIUS)).toBe(false);
        }
        expect(r.stations.aid.x < 700).not.toBe(r.stations.power.x < 700);
      }
    }
  });

  it('uses real engine movement and simulation time, freezes on pause and leaves classic untouched', () => {
    const engine = new SurvivorsEngine(createInitialSurvivorsState(), 17);
    engine.start(true);
    const s = engine.state;
    const r = s.relay!;
    Object.assign(s.player, r.stations.aid, {hp: 60});
    const step = () => engine.update(.2, {moveX:0,moveY:0});
    step();
    const first = r.progress;
    expect(first).toBeGreaterThan(0);
    engine.setPaused(true);
    step();
    expect(r.progress).toBe(first);
    engine.setPaused(false);
    for(let i = 0; i < 8; i++) step();
    expect(s.player.hp).toBe(85);
    expect(s.fieldTactics?.supportCharges).toBe(3);
    expect(r.history).toHaveLength(1);
    const classic = new SurvivorsEngine(createInitialSurvivorsState(), 17);
    classic.start();
    expect(classic.state.relay).toBeUndefined();
  });

  it('requires continuous hold, awards once per wave and grants dash only for a perfect run', () => {
    const s = run();
    for (const t of [0,45,110]) {
      s.gameTime = t;
      tickRelay(s,.01);
      Object.assign(s.player, s.relay!.stations.aid);
      tickRelay(s,.8);
      Object.assign(s.player, s.relay!.stations.power);
      expect(tickRelay(s,.6)).toBeUndefined();
      expect(tickRelay(s,.6)).toBe('power');
      expect(tickRelay(s,2)).toBeUndefined();
    }
    expect(s.ultimateCharge).toBe(75);
    expect(s.fieldTactics?.lineCharges).toBe(5);
    expect(s.player.dashMaxCooldown).toBe(2);
    s.gameTime=135;
    tickRelay(s,.01);
    expect(s.relay?.step).toBe('closed');
  });

  it.each([11,21,31,41])('resolves the correct sequence on stage %i', number => {
    const s = run(number);
    const r = s.relay!;
    Object.assign(s.player, r.stations.aid);
    tickRelay(s,1.2);
    expect(r.step).toBe(number===11?'return':'cross');
    if (number >= 21) {
      Object.assign(s.player, r.stations.power);
      tickRelay(s,.1);
    }
    if (number===11 || number===41) {
      expect(r.step).toBe('return');
      Object.assign(s.player, RELAY_HUB);
      tickRelay(s,.1);
    }
    expect(r.history).toEqual([{wave:1,channel:'aid'}]);
  });

  it('permits retries but never pays expired links', () => {
    const s = run(41);
    Object.assign(s.player, s.relay!.stations.aid);
    tickRelay(s,1.2);
    s.gameTime=15;
    tickRelay(s,.1);
    expect(s.relay?.step).toBe('choose');
    s.gameTime=115;
    tickRelay(s,.1);
    expect(s.relay?.wave).toBe(3);
    expect(s.relay?.history).toEqual([]);
  });
});

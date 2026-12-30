import { describe, expect, it } from 'vitest';
import { legLength, stepLength, stride, turnTo, WestMotion } from '../src/ui/west-gate/motion';
import { impactType } from '../src/ui/west-gate/impact';
import type { ProjectileFeedback } from '../src/domain/survivors-projectile-feedback';

describe('West Gate movement', () => {
  it('keeps the planted sole level and fixed as the pelvis advances', () => {
    for (const phase of [.08, .18, .25]) {
      const { hip, knee, ankle, planted } = stride(phase, 1, .83, 0);
      const z = -legLength * (Math.sin(hip) + Math.sin(hip + knee));
      const y = legLength * (Math.cos(hip) + Math.cos(hip + knee));
      expect(planted).toBe(true);
      expect(y).toBeCloseTo(.83 - .09);
      expect(z + phase * stepLength).toBeCloseTo(.18 * stepLength);
      expect(hip + knee + ankle).toBeCloseTo(0);
    }
  });
  it('uses distance for gait and keeps dash and pause out of the stride', () => {
    const m = new WestMotion();
    m.advance(0, 0, .016, false, undefined, false);
    m.advance(12, 0, .08, false, -.7, true);
    expect(m.cycle).toBeCloseTo(12 / (stepLength * 48));
    expect(m.aim).toBe(-.7);
    expect(m.yaw).toBeGreaterThan(0);
    const cycle = m.cycle;
    m.advance(12, 0, 0, false, undefined, false);
    expect(m.hurt).toBe(1);
    m.advance(36, 0, .05, true, undefined, false);
    expect(m.cycle).toBe(cycle);
    expect(m.recoil).toBeLessThan(1);
    m.advance(36, 0, .4, false, undefined, false);
    expect(m.aim).toBe(m.yaw);
  });
  it('turns through the short arc across the angle boundary', () => {
    const yaw = turnTo(3.1, -3.1, 17, .06);
    expect(yaw).toBeGreaterThan(3.1);
    expect(yaw).toBeLessThan(3.2);
  });
});

it('distinguishes worker guidance, rescue, gas and physical contact', () => {
  const hit: ProjectileFeedback = {
    phase: 'impact', projectileId: 'p', kind: 'radio', x: 5, y: 8, angle: 0, radius: 2,
  };
  expect(impactType({ ...hit, phase: 'launch' })).toBeUndefined();
  expect(impactType(hit)).toBe('metal');
  expect(impactType({ ...hit, critical: true })).toBe('heavy');
  expect(impactType({ ...hit, blocked: true, critical: true })).toBe('blocked');
  expect(impactType({ ...hit, actorKind: 'GAS_LEAK', finishing: true })).toBe('gas');
  expect(impactType({ ...hit, worker: true })).toBe('guide');
  expect(impactType({ ...hit, actorKind: 'UNHELMETED', finishing: true })).toBe('rescue');
});

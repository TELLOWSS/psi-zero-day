import { describe, expect, it } from 'vitest';
import {
  computeJoystickMove,
  joystickRadius,
  nextAdaptiveScale,
} from '../src/ui/watch-remaster/joystick';
import { detectAutoGraphicsMode } from '../src/ui/survivors-graphics-settings';

describe('responsive floating joystick', () => {
  it('scales joystick radius cleanly for phones and tablets', () => {
    expect(joystickRadius(320)).toBe(40);
    expect(joystickRadius(390)).toBe(43);
    expect(joystickRadius(844)).toBe(62);
    expect(joystickRadius(0)).toBe(43);
  });

  it('suppresses tiny thumb jitter inside the deadzone', () => {
    const res = computeJoystickMove(100, 100, 103, 102, 390);
    expect(res.inputX).toBe(0);
    expect(res.inputZ).toBe(0);
    expect(res.originX).toBe(100);
    expect(res.originY).toBe(100);
  });

  it('normalizes movement smoothly past the deadzone', () => {
    const res = computeJoystickMove(100, 100, 125, 100, 390);
    expect(res.inputX).toBeGreaterThan(0.45);
    expect(res.inputX).toBeLessThan(0.6);
    expect(res.inputZ).toBeCloseTo(0);
    expect(res.thumbX).toBeCloseTo(25);
  });

  it('pulls the floating origin along when dragged past maxRadius so reversals react immediately', () => {
    const dragRight = computeJoystickMove(100, 100, 220, 100, 390);
    expect(dragRight.inputX).toBeCloseTo(1);
    expect(dragRight.originX).toBeCloseTo(220 - dragRight.maxRadius);

    // Reversing left by 20px from the extended thumb immediately turns toward left.
    const reverseLeft = computeJoystickMove(
      dragRight.originX,
      dragRight.originY,
      200,
      100,
      390,
    );
    expect(reverseLeft.inputX).toBeGreaterThan(0.35);
    expect(reverseLeft.inputX).toBeLessThan(0.6);
    expect(reverseLeft.thumbX).toBeCloseTo(dragRight.maxRadius - 20);
  });
});

describe('adaptive resolution scaling', () => {
  it('stays at full scale on fast frames', () => {
    let scale = 1;
    let slowCount = 0;
    for (let i = 0; i < 30; i++) {
      const next = nextAdaptiveScale(scale, slowCount, 0.016);
      scale = next.scale;
      slowCount = next.slowCount;
    }
    expect(scale).toBe(1);
    expect(slowCount).toBe(0);
  });

  it('steps down to 0.78 after 10 slow frames and 0.62 after 14 more', () => {
    let scale = 1;
    let slowCount = 0;
    for (let i = 0; i < 10; i++) {
      const next = nextAdaptiveScale(scale, slowCount, 0.05);
      scale = next.scale;
      slowCount = next.slowCount;
    }
    expect(scale).toBe(0.78);
    expect(slowCount).toBe(0);

    for (let i = 0; i < 14; i++) {
      const next = nextAdaptiveScale(scale, slowCount, 0.05);
      scale = next.scale;
      slowCount = next.slowCount;
    }
    expect(scale).toBe(0.62);
  });
});

describe('auto graphics preset detection', () => {
  it('selects smooth for reduced motion, software WebGL, and low/mid-end mobile profiles', () => {
    expect(detectAutoGraphicsMode({ reducedMotion: true })).toBe('smooth');
    expect(
      detectAutoGraphicsMode({
        renderer: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))',
      }),
    ).toBe('smooth');
    expect(detectAutoGraphicsMode({ renderer: 'Adreno (TM) 618' })).toBe('smooth');
    expect(detectAutoGraphicsMode({ renderer: 'Mali-G57 MC2' })).toBe('smooth');
    expect(detectAutoGraphicsMode({ coarsePointer: true, deviceMemory: 4 })).toBe('smooth');
    expect(detectAutoGraphicsMode({ hardwareConcurrency: 4 })).toBe('smooth');
    expect(detectAutoGraphicsMode({ deviceMemory: 3 })).toBe('smooth');
  });

  it('selects recommended for capable desktop and higher-memory mobile hardware', () => {
    expect(
      detectAutoGraphicsMode({
        coarsePointer: false,
        deviceMemory: 8,
        hardwareConcurrency: 8,
        renderer: 'ANGLE (NVIDIA GeForce RTX 4060)',
      }),
    ).toBe('recommended');
    expect(
      detectAutoGraphicsMode({
        coarsePointer: true,
        deviceMemory: 8,
        hardwareConcurrency: 8,
        renderer: 'Apple GPU',
      }),
    ).toBe('recommended');
  });
});

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { openHeight, seeded, stripTargets } from '../src/range-paint';

describe('the painted range', () => {
  it('draws from a seed, so every visit paints the same range', () => {
    const a = seeded(7);
    const b = seeded(7);
    const first = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(first);
    expect(first.every((n) => n >= 0 && n < 1)).toBe(true);
    expect(seeded(8)()).not.toBe(first[0]);
  });

  it('takes the open strip\'s height from the same numbers as the stylesheet\'s --open', () => {
    const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
    const [, min, cut, max] = /--open: clamp\((\d+)px, 100dvh - (\d+)px, (\d+)px\);/.exec(css)!.map(Number);
    for (const height of [400, 553, 698, 700, 740, 822, 844, 1024]) expect(openHeight(height), String(height)).toBe(Math.min(max, Math.max(min, height - cut)));
  });
});

describe('the targets', () => {
  const strip = (height: number) => ({ top: 56, bottom: 56 + 4 + openHeight(height) });

  it('stand the 200 and the 150 in a tall phone\'s open strip, the farther one higher and smaller', () => {
    const [far, near] = stripTargets(390, strip(844));
    expect([far.distance, near.distance]).toEqual([200, 150]);
    expect(far.y).toBeLessThan(near.y);
    expect(far.r).toBeLessThan(near.r);
    for (const t of [far, near]) {
      expect(t.x - t.r * 1.2).toBeGreaterThan(0);
      expect(t.x + t.r * 1.2).toBeLessThan(390);
    }
  });

  it('stand the 200 alone in a shorter strip, and none where the strip cannot hold one whole', () => {
    expect(stripTargets(390, { top: 56, bottom: 56 + 90 }).map((t) => t.distance)).toEqual([200]);
    for (const height of [553, 640, 664, 700]) expect(stripTargets(375, strip(height)), String(height)).toEqual([]);
  });

  it('keep every flag and board 4px clear of the strip, at every width', () => {
    for (const width of [320, 360, 390, 430, 768]) {
      for (const t of stripTargets(width, strip(844))) {
        expect(t.y - Math.max(16, t.r * 0.9)).toBeGreaterThanOrEqual(60);
        expect(t.y + t.r * 0.95 + 10).toBeLessThanOrEqual(56 + 4 + 132 - 4);
      }
    }
  });
});

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { horizonY, openHeight, seeded, stripTargets, targetExtent } from '../src/range-paint';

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

describe('the view from the bay (v4)', () => {
  const strip = (height: number) => ({ top: 56, bottom: 56 + 4 + openHeight(height) });

  it('lays the horizon across the open strip, the sky above it and the field below, on a tall phone', () => {
    const s = strip(844);
    const y = horizonY(s);
    expect(y).toBeGreaterThan(s.top + 40);
    expect(y).toBeLessThan(s.bottom - 50);
  });

  it('stands the 200 and the 150 on the field below the horizon, the farther one higher and smaller', () => {
    const s = strip(844);
    const [far, near] = stripTargets(390, s);
    expect([far.distance, near.distance]).toEqual([200, 150]);
    expect(far.y).toBeGreaterThan(horizonY(s));
    expect(near.y).toBeGreaterThan(far.y);
    expect(near.r).toBeGreaterThan(far.r);
  });

  it('keeps every flag and board whole in the strip and on the screen, 4px clear, at every width', () => {
    for (const width of [320, 360, 390, 430, 768]) {
      const s = strip(844);
      for (const t of stripTargets(width, s)) {
        const e = targetExtent(t);
        expect(e.top, `${width} ${t.distance} top`).toBeGreaterThanOrEqual(s.top + 4);
        expect(e.bottom, `${width} ${t.distance} bottom`).toBeLessThanOrEqual(s.bottom - 4);
        expect(e.left, `${width} ${t.distance} left`).toBeGreaterThanOrEqual(4);
        expect(e.right, `${width} ${t.distance} right`).toBeLessThanOrEqual(width - 4);
      }
    }
  });

  it('stands none where the strip cannot hold one whole: a short phone shows the sky only behind the bar', () => {
    for (const height of [553, 640, 664, 700]) expect(stripTargets(375, strip(height)), String(height)).toEqual([]);
    expect(horizonY(strip(553))).toBeLessThan(80);
  });
});

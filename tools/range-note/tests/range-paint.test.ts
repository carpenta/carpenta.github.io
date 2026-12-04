import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { openHeight, seeded, shownBoards, targets } from '../src/range-paint';

describe('the painted range', () => {
  it('draws from a seed, so every visit paints the same range', () => {
    const a = seeded(7);
    const b = seeded(7);
    const first = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(first);
    expect(first.every((n) => n >= 0 && n < 1)).toBe(true);
    expect(seeded(8)()).not.toBe(first[0]);
  });

  it('stands four greens from 200 down to 50, each farther one higher and smaller, all on the screen', () => {
    for (const [width, height] of [[390, 844], [375, 553], [360, 640], [768, 1024]]) {
      const greens = targets(width, height);
      expect(greens.map((t) => t.distance)).toEqual([200, 150, 100, 50]);
      for (let i = 1; i < greens.length; i++) {
        expect(greens[i].y).toBeGreaterThan(greens[i - 1].y);
        expect(greens[i].r).toBeGreaterThan(greens[i - 1].r);
      }
      for (const t of greens) {
        expect(t.x - t.r).toBeGreaterThan(0);
        expect(t.x + t.r).toBeLessThan(width);
      }
    }
  });
});

describe('the distance boards', () => {
  it('stand only where they are whole in the open strip above the ring: the 200 on a tall phone, none on a short one', () => {
    const strip = (height: number) => ({ top: 56, bottom: 56 + 4 + openHeight(height) });
    expect(shownBoards(390, 844, strip(844)).map((t) => t.distance)).toEqual([200]);
    expect(shownBoards(375, 553, strip(553))).toEqual([]);
    expect(shownBoards(390, 664, strip(664))).toEqual([]);
    expect(shownBoards(360, 640, strip(640))).toEqual([]);
  });

  it('take the open strip\'s height from the same numbers as the stylesheet\'s --open', () => {
    const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
    const [, min, cut, max] = /--open: clamp\((\d+)px, 100dvh - (\d+)px, (\d+)px\);/.exec(css)!.map(Number);
    for (const height of [400, 553, 698, 700, 740, 822, 844, 1024]) expect(openHeight(height), String(height)).toBe(Math.min(max, Math.max(min, height - cut)));
  });
});

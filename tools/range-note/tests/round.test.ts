import { describe, expect, it } from 'vitest';
import { isClub } from '../src/clubs';
import { isOrder, NINE, NINE_SHOTS, shuffle } from '../src/round';

describe('the virtual nine holes (v10)', () => {
  it('are par 36 in 23 shots, a driver from the tee of the 4s and 5s and an iron from the 3s, on the green in regulation', () => {
    expect(NINE).toHaveLength(9);
    expect(NINE.reduce((sum, hole) => sum + hole.par, 0)).toBe(36);
    expect(NINE_SHOTS).toBe(23);
    for (const hole of NINE) {
      expect(hole.shots.length).toBeGreaterThanOrEqual(1);
      expect(hole.shots.length).toBeLessThan(hole.par);
      expect(hole.shots.every((shot) => isClub(shot.club) && shot.meters > 0 && shot.aim.length > 0)).toBe(true);
      expect(hole.shots[0].club === 'dr').toBe(hole.par > 3);
    }
  });

  it('are played in an order shuffled for each lap, every hole once', () => {
    const steps = [0.9, 0.1, 0.5, 0.3, 0.7, 0.2, 0.8, 0.4];
    let k = 0;
    expect(isOrder(shuffle(9, () => steps[k++ % steps.length]), 9)).toBe(true);
    expect(shuffle(9, () => 0)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 0]);
    expect(isOrder([0, 0, 1], 3)).toBe(false);
    expect(isOrder([0, 1], 3)).toBe(false);
    expect(isOrder([0, 1, 3], 3)).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { beeps, DEFAULT_TEMPO, parseTempo, tempoLabel, tempoSeconds } from '../src/tempo';

describe('the tempo sound (v11)', () => {
  it('sounds the backswing\'s start, its top and impact, the backswing three times the downswing in a full swing', () => {
    const [start, top, impact] = beeps({ ratio: 3, pace: 'mid', every: 0 });
    expect(start).toBe(0);
    expect(top).toBeCloseTo(0.8);
    expect(impact - top).toBeCloseTo(0.8 / 3);
    for (const pace of ['fast', 'mid', 'slow'] as const) {
      const [, t, i] = beeps({ ratio: 3, pace, every: 0 });
      expect(t / (i - t)).toBeCloseTo(3);
    }
  });

  it('twice the downswing in the short game, each pace slower than the one before', () => {
    const tops = (['fast', 'mid', 'slow'] as const).map((pace) => beeps({ ratio: 2, pace, every: 0 }));
    for (const [, top, impact] of tops) expect(top / (impact - top)).toBeCloseTo(2);
    expect(tops[0][1]).toBeLessThan(tops[1][1]);
    expect(tops[1][1]).toBeLessThan(tops[2][1]);
  });

  it('is said in words and seconds, and read back from the settings strictly', () => {
    expect(tempoLabel(DEFAULT_TEMPO)).toBe('3:1 · 보통 · 10초마다');
    expect(tempoLabel({ ratio: 2, pace: 'slow', every: 0 })).toBe('2:1 · 느리게 · 한 번');
    expect(tempoSeconds(DEFAULT_TEMPO)).toBe('백스윙 0.8초 · 다운스윙 0.27초');
    expect(parseTempo({ ratio: 2, pace: 'fast', every: 5 })).toEqual({ ratio: 2, pace: 'fast', every: 5 });
    for (const bad of [{ ratio: 4, pace: 'mid', every: 5 }, { ratio: 3, pace: 'rushed', every: 5 }, { ratio: 3, pace: 'mid', every: 7 }, null, 'mid']) {
      expect(parseTempo(bad), JSON.stringify(bad)).toBeNull();
    }
  });
});

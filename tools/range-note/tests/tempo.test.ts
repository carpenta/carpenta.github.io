import { describe, expect, it } from 'vitest';
import { beeps, DEFAULT_TEMPO, METER_CELLS, meterFrame, nextSwing, parseTempo, PREVIEW_REST, previewTime, tempoLabel, tempoSeconds } from '../src/tempo';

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

describe('the tempo on its display (v24)', () => {
  const full = { ratio: 3, pace: 'mid', every: 10 } as const;
  const [, top, impact] = beeps(full);
  const head = (t: number, motion = true) => meterFrame(full, t, motion).cells.indexOf('on');
  const last = METER_CELLS - 1;

  it('runs the head from the ball out to the top over the backswing and back over the downswing, on the beeps', () => {
    expect(meterFrame(full, 0).phase).toBe('back');
    expect(head(0)).toBe(0);
    expect(Math.abs(head(top / 2) - last / 2)).toBeLessThanOrEqual(0.5);
    expect(meterFrame(full, top).phase).toBe('down');
    expect(head(top)).toBe(last);
    expect(Math.abs(head(top + (impact - top) / 2) - last / 2)).toBeLessThanOrEqual(0.5);
    // One head at a time, and the cells it lights stay on the bar.
    for (const t of [0.1, 0.3, 0.5, 0.79, 0.85, 1]) expect(meterFrame(full, t).cells.filter((c) => c === 'on')).toHaveLength(1);
    expect(meterFrame(full, 0.4).cells).toHaveLength(METER_CELLS);
  });

  it('crosses the bar three times as fast coming down in a full swing, twice in the short game', () => {
    const short = { ratio: 2, pace: 'mid', every: 5 } as const;
    for (const [tempo, ratio] of [[full, 3], [short, 2]] as const) {
      const [, t, i] = beeps(tempo);
      expect(t / (i - t)).toBeCloseTo(ratio);
      expect(meterFrame(tempo, i - 0.001).cells.indexOf('on')).toBe(0);
    }
  });

  it('leaves a dimmer trail behind the head, longer as it runs faster', () => {
    const dim = (t: number) => meterFrame(full, t).cells.filter((c) => c === 'dim').length;
    expect(dim(top / 2)).toBeGreaterThan(0);
    expect(dim(top + (impact - top) / 2)).toBeGreaterThanOrEqual(2 * dim(top / 2));
  });

  it('flashes the ball\'s cell at impact, and between swings keeps it dim and the rest out', () => {
    const flash = meterFrame(full, impact + 0.05);
    expect(flash.phase).toBe('rest');
    expect(flash.cells[0]).toBe('on');
    for (const t of [-0.05, impact + 0.5, 4, 9.9]) {
      const rest = meterFrame(full, t);
      expect(rest.phase, String(t)).toBe('rest');
      expect(rest.cells[0], String(t)).toBe('dim');
      expect(rest.cells.slice(1).every((c) => c === 'off'), String(t)).toBe(true);
    }
  });

  it('runs no head when motion is reduced: the ends stay dim and light with their beeps', () => {
    expect(meterFrame(full, top / 2, false).cells.filter((c) => c === 'on')).toEqual([]);
    expect(meterFrame(full, top / 2, false).cells[0]).toBe('dim');
    expect(meterFrame(full, top / 2, false).cells[last]).toBe('dim');
    expect(head(0.05, false)).toBe(0);
    expect(head(top + 0.05, false)).toBe(last);
    expect(head(impact + 0.05, false)).toBe(0);
    expect(meterFrame(full, top + 0.05, false).phase).toBe('down');
  });

  it('counts the whole seconds to the next swing, and loops a swing and a rest for the sheet\'s preview', () => {
    expect(nextSwing(full, 0)).toBe(10);
    expect(nextSwing(full, 0.5)).toBe(10);
    expect(nextSwing(full, 1.9)).toBe(9);
    expect(nextSwing(full, 9.2)).toBe(1);
    expect(nextSwing({ ...full, every: 0 }, 0.5)).toBeNull();
    expect(previewTime(full, 0.3)).toBeCloseTo(0.3);
    expect(previewTime(full, impact + PREVIEW_REST + 0.3)).toBeCloseTo(0.3);
    expect(PREVIEW_REST).toBeGreaterThan(0.5);
  });
});

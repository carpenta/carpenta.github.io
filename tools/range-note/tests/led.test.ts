import { describe, expect, it } from 'vitest';
import { ledText, SEGMENTS } from '../src/led';

describe('the display (v14)', () => {
  it('lights the segments a seven-segment digit lights', () => {
    expect(SEGMENTS['8']).toBe('abcdefg');
    expect(SEGMENTS['1']).toBe('bc');
    expect(SEGMENTS['7']).toBe('abc');
    expect(SEGMENTS[' ']).toBe('');
    // Every digit lights at least two segments, each named once, from the seven.
    for (let d = 0; d <= 9; d++) {
      const lit = SEGMENTS[String(d)];
      expect(lit.length).toBeGreaterThanOrEqual(2);
      expect(new Set(lit).size).toBe(lit.length);
      expect([...lit].every((s) => 'abcdefg'.includes(s))).toBe(true);
    }
  });

  it('sets a count right-aligned in its places, blanks before it, and a longer one whole', () => {
    expect(ledText(9, 3)).toBe('  9');
    expect(ledText(150, 3)).toBe('150');
    expect(ledText(0, 3)).toBe('  0');
    expect(ledText(1200, 3)).toBe('1200');
    expect(ledText(-2, 3)).toBe('  0');
  });
});

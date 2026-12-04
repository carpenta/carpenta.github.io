import { describe, expect, it } from 'vitest';
import { HINT_TEXT, missHint, showsAgain } from '../src/hints';
import { MISSES, type Block } from '../src/session';

const row = (b: Partial<Block>): Block => ({ club: '7i', balls: 0, left: 0, center: 0, right: 0, fat: 0, top: 0, shank: 0, ...b });

describe('mishit patterns (v12)', () => {
  it('say nothing on a row under 5 balls, under 3 of a mishit, or under a fifth of the row', () => {
    expect(missHint(row({ balls: 4, fat: 3 }))).toBeNull();
    expect(missHint(row({ balls: 10, fat: 2 }))).toBeNull();
    expect(missHint(row({ balls: 20, fat: 3 }))).toBeNull();
    expect(missHint(row({ balls: 15, fat: 3 }))).toEqual({ miss: 'fat', count: 3, of: 15 });
  });

  it('name the mishit tagged most, 뒤땅 first when even', () => {
    expect(missHint(row({ balls: 12, fat: 3, top: 4 }))).toEqual({ miss: 'top', count: 4, of: 12 });
    expect(missHint(row({ balls: 12, fat: 3, top: 3 }))?.miss).toBe('fat');
    expect(missHint(row({ balls: 10, shank: 5 }))?.miss).toBe('shank');
  });

  it('come back once closed only after 3 more of the same mishit', () => {
    const hint = { miss: 'fat', count: 5, of: 12 } as const;
    expect(showsAgain(hint, undefined)).toBe(true);
    expect(showsAgain(hint, 3)).toBe(false);
    expect(showsAgain({ ...hint, count: 6 }, 3)).toBe(true);
  });

  it('have a line for each mishit', () => {
    for (const miss of MISSES) expect(HINT_TEXT[miss].length, miss).toBeGreaterThan(30);
  });
});

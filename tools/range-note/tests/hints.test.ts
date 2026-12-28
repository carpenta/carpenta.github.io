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

  it('say how to check each mishit (v19): for 뒤땅 the feet together for ten balls, for 탑볼 and 생크 the right hand hung to find the distance from the ball', () => {
    // Pete Cowen's drill brings the low point back to one place.
    expect(HINT_TEXT.fat).toContain('발을 모으고 10구');
    // Butch Harmon's: hung, the right hand comes back where it held the club; over the left hand is too far, and too
    // far makes one stand up coming into the ball; down the shaft is too close.
    expect(HINT_TEXT.top).toContain('너무 멀리 서도 몸이 일어서요');
    expect(HINT_TEXT.top).toContain('왼손 위로');
    expect(HINT_TEXT.shank).toContain('샤프트 아래로');
    expect(HINT_TEXT.shank).not.toContain('너무 가까이 서지 않았는지');
  });
});

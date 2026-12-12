import { describe, expect, it } from 'vitest';
import { entryNines, holeList, nextHole, nineTotal } from '../src/quick-entry';

const holes = (n: number, done: (i: number) => boolean) => Array.from({ length: n }, (_, i) => done(i));

describe('where the next chip goes in 넣기 (v49)', () => {
  it('goes on hole by hole from hole 1', () => {
    expect(nextHole(holes(18, (i) => i === 0), 0)).toBe(1);
    expect(nextHole(holes(18, (i) => i < 9), 8)).toBe(9);
  });

  it('after an earlier hole is fixed, goes back to the first hole not entered after it', () => {
    // Holes 1–7 are in; hole 3 fixed again leads on to hole 8, not to hole 4.
    expect(nextHole(holes(18, (i) => i < 7), 2)).toBe(7);
  });

  it('comes round to a hole left out before the last one', () => {
    expect(nextHole(holes(18, (i) => i !== 3), 17)).toBe(3);
  });

  it('stays on the hole once every hole is in', () => {
    expect(nextHole(holes(18, () => true), 17)).toBe(17);
    expect(nextHole(holes(18, () => true), 4)).toBe(4);
  });

  it('counts a nine as nine holes', () => {
    expect(nextHole(holes(9, (i) => i < 3), 2)).toBe(3);
    expect(nextHole(holes(9, () => true), 8)).toBe(8);
  });
});

describe('the holes the question before saving names (v49)', () => {
  it('names one hole, two side by side, and a run of three or more as a range', () => {
    expect(holeList([4])).toBe('5번 홀');
    expect(holeList([4, 5])).toBe('5·6번 홀');
    expect(holeList([6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17])).toBe('7~18번 홀');
  });

  it('joins the runs in hole order', () => {
    expect(holeList([2, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17])).toBe('3·7~18번 홀');
    expect(holeList([0, 1, 2, 8, 17])).toBe('1~3·9·18번 홀');
  });
});

// v58 (the user's pick of A): 넣기's cells stand as a paper scorecard's do, the front nine and the back nine in a line each,
// under a head with the nine's name and what has been entered of it.
describe('the nines the cells stand in (v58)', () => {
  it('splits eighteen holes into 전반 and 후반 with the nines’ names', () => {
    expect(entryNines({ front: '새별', back: '레이크' }, 18)).toEqual([
      { label: '전반', name: '새별', from: 0, to: 9 },
      { label: '후반', name: '레이크', from: 9, to: 18 },
    ]);
  });

  it('makes one nine of a nine-hole round', () => {
    expect(entryNines({ front: '새별', back: '' }, 9)).toEqual([{ label: '9홀', name: '새별', from: 0, to: 9 }]);
  });

  it('says 전반 and 후반 alone where the course names no nines, or names them just that', () => {
    const bare = [{ label: '전반', name: '', from: 0, to: 9 }, { label: '후반', name: '', from: 9, to: 18 }];
    expect(entryNines({ front: '', back: '' }, 18)).toEqual(bare);
    expect(entryNines({ front: '전반', back: '후반' }, 18)).toEqual(bare);
  });
});

describe('what a nine’s head adds up (v58)', () => {
  it('counts the holes entered alone, against their own par', () => {
    expect(nineTotal([{ par: 4, strokes: 5, putts: 2 }, { par: 3, strokes: 3, putts: 1 }, { par: 5, strokes: 0, putts: 0 }])).toBe('8타 (+1) · 퍼트 3');
    expect(nineTotal([{ par: 4, strokes: 4, putts: 2 }])).toBe('4타 (E) · 퍼트 2');
  });

  it('leaves the putts out until some are given', () => {
    expect(nineTotal([{ par: 4, strokes: 5, putts: 0 }, { par: 3, strokes: 3, putts: 0 }])).toBe('8타 (+1)');
  });

  it('is empty with no hole entered', () => {
    expect(nineTotal([{ par: 4, strokes: 0, putts: 0 }])).toBe('');
  });
});

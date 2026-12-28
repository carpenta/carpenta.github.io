import { describe, expect, it } from 'vitest';
import { DEFAULT_COURSE, holesToPar, newRound, type Par, type Round } from '../src/round';

const PARS18 = [4, 5, 3, 4, 4, 3, 4, 5, 4, 4, 5, 3, 4, 4, 3, 4, 5, 4] as Par[];

/** A finished round, each hole at its par plus `over`; null leaves the hole empty. */
function played(over: (number | null)[], pars = PARS18.slice(0, over.length)): Round {
  const r = newRound(new Date('2026-12-21T08:00:00'), { course: DEFAULT_COURSE, pars });
  r.holes = r.holes.map((h, i) => {
    const d = over[i];
    if (d === null) return h;
    const n = h.par + d;
    return n === 1 ? { ...h, driver: 1 } : { ...h, driver: 1, approach: n - 2, putts: 1 };
  });
  r.current = over.length - 1;
  r.closed = true;
  return r;
}
const nine = (d: number | null) => Array.from({ length: 9 }, () => d);

describe('holesToPar: every hole against its par, a nine at a time, for the summary (v64)', () => {
  it('gives both nines in hole order, each hole its own number and score against par', () => {
    const over = [0, 1, 0, 1, 1, 0, 3, 1, 0, 1, -1, 1, 4, 1, 0, 2, 1, 1];
    const nines = holesToPar(played(over));
    expect(nines.map((n) => n.start)).toEqual([0, 9]);
    expect(nines.flatMap((n) => n.holes.map((h) => h.hole))).toEqual(over.map((_, i) => i + 1));
    expect(nines.flatMap((n) => n.holes.map((h) => h.toPar))).toEqual(over);
  });

  it('counts penalty strokes, and a hole in one from its single stroke', () => {
    const r = played([-2, ...nine(0).slice(1)], [3, 4, 4, 4, 4, 4, 4, 4, 4]);
    r.holes[1] = { ...r.holes[1], ob: 1, hazard: 1 };
    expect(holesToPar(r)[0].holes.slice(0, 2)).toEqual([{ hole: 1, strokes: 1, toPar: -2 }, { hole: 2, strokes: 6, toPar: 2 }]);
  });

  it('keeps an unrecorded hole in its place, with no score', () => {
    const [front] = holesToPar(played([0, null, 2, ...nine(0).slice(3), ...nine(0)]));
    expect(front.holes.slice(0, 3).map((h) => h.toPar)).toEqual([0, null, 2]);
    expect(front.holes[1]).toEqual({ hole: 2, strokes: null, toPar: null });
    expect(front.holes).toHaveLength(9);
  });

  it('leaves out a nine with nothing recorded, and a 9-hole round has one', () => {
    expect(holesToPar(played([...nine(1), ...nine(null)])).map((n) => n.start)).toEqual([0]);
    expect(holesToPar(played([...nine(null), ...nine(1)])).map((n) => n.start)).toEqual([9]);
    expect(holesToPar(played(nine(1)))).toHaveLength(1);
    expect(holesToPar(played([...nine(null), ...nine(null)]))).toEqual([]);
  });
});

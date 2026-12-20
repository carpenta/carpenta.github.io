import { describe, expect, it } from 'vitest';
import { monthGroups, type Entry } from '../src/history';
import { DEFAULT_COURSE, enteredRound, newRound, type Par, type Round } from '../src/round';

const PARS18 = Array.from({ length: 18 }, () => 4) as Par[];
const PARS9 = Array.from({ length: 9 }, () => 4) as Par[];

/** A round on `date` recorded hole by hole: every hole a par 4 in 4, the first `over` holes in 5. */
function recorded(date: string, over: number, { pars = PARS18, played = pars.length } = {}): Round {
  const r = newRound(new Date(`${date}T08:00:00`), { course: DEFAULT_COURSE, pars });
  r.holes = r.holes.map((h, i) => (i < played ? { ...h, driver: 1, approach: i < over ? 2 : 1, putts: 2 } : h));
  r.current = pars.length - 1;
  r.closed = true;
  return r;
}

let n = 0;
const kept = (round: Round): Entry => ({ id: `m${n++}`, endedAt: Date.parse(`${round.date}T18:00:00`), round });
const days = (list: Entry[]) => list.map((e) => e.round.date);

describe('monthGroups: the past rounds by the month they were played (v62)', () => {
  it('groups newest month first, each month newest round first, with its year and month', () => {
    const groups = monthGroups([
      kept(recorded('2026-11-08', 20)),
      kept(recorded('2026-12-14', 15)),
      kept(recorded('2026-11-29', 17)),
      kept(recorded('2026-12-06', 19)),
    ]);
    expect(groups.map((g) => [g.year, g.month])).toEqual([[2026, 12], [2026, 11]]);
    expect(days(groups[0].entries)).toEqual(['2026-12-14', '2026-12-06']);
    expect(days(groups[1].entries)).toEqual(['2026-11-29', '2026-11-08']);
  });

  it('keeps the same month of two years apart, the new year first', () => {
    const groups = monthGroups([kept(recorded('2026-12-20', 10)), kept(recorded('2027-01-03', 12)), kept(recorded('2025-12-21', 14))]);
    expect(groups.map((g) => [g.year, g.month])).toEqual([[2027, 1], [2026, 12], [2025, 12]]);
  });

  it('counts every round of the month and averages the strokes of the rounds with all 18 holes finished only', () => {
    const [g] = monthGroups([
      kept(recorded('2026-12-14', 15)),
      kept(recorded('2026-12-06', 17)),
      kept(recorded('2026-12-02', 3, { pars: PARS9 })),
      kept(recorded('2026-12-01', 2, { played: 12 })),
    ]);
    expect(g.rounds).toBe(4);
    expect(g.full).toBe(2);
    expect(g.average).toBe((87 + 89) / 2);
  });

  it('counts an entered round with all 18 holes toward the average, as the trends do', () => {
    const entered = enteredRound('2026-12-10', { course: DEFAULT_COURSE, pars: PARS18 }, PARS18.map(() => 5));
    const [g] = monthGroups([kept(entered), kept(recorded('2026-12-14', 15))]);
    expect(g.full).toBe(2);
    expect(g.average).toBe((90 + 87) / 2);
  });

  it('has no average for a month without a whole round, and one round alone makes a month', () => {
    const groups = monthGroups([kept(recorded('2026-12-14', 15)), kept(recorded('2026-11-02', 3, { pars: PARS9 }))]);
    expect(groups[0]).toMatchObject({ rounds: 1, full: 1, average: 87 });
    expect(groups[1]).toMatchObject({ rounds: 1, full: 0, average: null });
  });

  it('is empty with no rounds kept', () => {
    expect(monthGroups([])).toEqual([]);
  });
});

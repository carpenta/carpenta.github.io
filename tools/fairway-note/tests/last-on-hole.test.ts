import { describe, expect, it } from 'vitest';
import { lastOnHole, type Entry } from '../src/history';
import { DEFAULT_COURSE, enteredRound, newRound, type Par, type Round, type RoundCourse } from '../src/round';

const PARS18 = Array.from({ length: 18 }, () => 4) as Par[];
const PARS9 = Array.from({ length: 9 }, () => 4) as Par[];
const RAON: RoundCourse = { id: 'raon', name: '라온', front: '레이크', back: '마운틴' };
const MINE: RoundCourse = { id: null, name: '동네 골프장', front: '', back: '' };

/** A kept round of par 4s: every hole in `strokes` (a drive, the approaches, two putts), the holes in `blank` (by index) not recorded. */
function recorded(strokes: number, { course = DEFAULT_COURSE, date = '2026-10-01', pars = PARS18, blank = [] as number[] } = {}): Round {
  const r = newRound(new Date(`${date}T08:00:00`), { course, pars });
  r.holes = r.holes.map((h, i) => (blank.includes(i) ? h : { ...h, driver: 1, approach: strokes - 3, putts: 2 }));
  r.current = pars.length - 1;
  r.closed = true;
  return r;
}

/** The round being played, nothing recorded yet. */
const today = (course = DEFAULT_COURSE, pars = PARS18) => newRound(new Date('2026-12-21T08:00:00'), { course, pars });
const kept = (round: Round, i = 0): Entry => ({ id: `e${i}`, endedAt: Date.parse(`${round.date}T18:00:00`) + i, round });

describe('lastOnHole: the strokes the hole took last time on this course (v63)', () => {
  it('is the newest kept round on the course, by the day played, whatever order they were kept in', () => {
    const entries = [kept(recorded(6, { date: '2026-11-29' }), 0), kept(recorded(4, { date: '2026-09-01' }), 1), kept(recorded(5, { date: '2026-10-10' }), 2)];
    expect(lastOnHole(entries, today(), 4)).toBe(6);
  });

  it('is the later kept of two rounds on one day', () => {
    expect(lastOnHole([kept(recorded(6), 0), kept(recorded(5), 1)], today(), 0)).toBe(5);
  });

  it('passes over a round that left the hole empty, for the newest that recorded it', () => {
    const entries = [kept(recorded(6, { date: '2026-11-29', blank: [4] }), 0), kept(recorded(5, { date: '2026-10-10' }), 1)];
    expect(lastOnHole(entries, today(), 4)).toBe(5);
    expect(lastOnHole(entries, today(), 5)).toBe(6);
  });

  it('is null with no kept round, on another course, and on a hole no kept round recorded', () => {
    expect(lastOnHole([], today(), 0)).toBeNull();
    expect(lastOnHole([kept(recorded(5, { course: RAON }))], today(), 0)).toBeNull();
    expect(lastOnHole([kept(recorded(5, { blank: [7] }))], today(), 7)).toBeNull();
  });

  it('counts the penalties in, and entered rounds (strokes only) like any other', () => {
    const wet = recorded(5);
    wet.holes[2] = { ...wet.holes[2], ob: 1, hazard: 1 };
    expect(lastOnHole([kept(wet)], today(), 2)).toBe(7);
    const entered = enteredRound('2026-11-01', { course: DEFAULT_COURSE, pars: PARS18 }, PARS18.map((_, i) => (i === 3 ? 8 : 4)));
    expect(lastOnHole([kept(entered)], today(), 3)).toBe(8);
  });

  it('matches both nines, the number of holes and a typed course by its name', () => {
    expect(lastOnHole([kept(recorded(5, { course: { ...RAON, back: '밸리' } }))], today(RAON), 0)).toBeNull();
    expect(lastOnHole([kept(recorded(5, { pars: PARS9 }))], today(), 0)).toBeNull();
    expect(lastOnHole([kept(recorded(5, { pars: PARS9 }))], today(DEFAULT_COURSE, PARS9), 0)).toBe(5);
    expect(lastOnHole([kept(recorded(6, { course: MINE }))], today({ ...MINE }), 0)).toBe(6);
    expect(lastOnHole([kept(recorded(6, { course: MINE }))], today({ ...MINE, name: '옆 동네' }), 0)).toBeNull();
  });

  it('reads a round kept before courses could be chosen as the default course', () => {
    const old = recorded(6);
    delete old.course;
    expect(lastOnHole([kept(old)], today(), 0)).toBe(6);
  });

  it('never answers with this round itself, nor with one played after it', () => {
    const mine = recorded(5, { date: '2026-12-21' });
    expect(lastOnHole([kept(mine)], mine, 0)).toBeNull();
    expect(lastOnHole([kept(recorded(7, { date: '2026-12-22' }), 0), kept(recorded(6), 1)], today(), 0)).toBe(6);
  });
});

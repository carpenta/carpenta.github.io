import { describe, expect, it } from 'vitest';
import { courseRecord, type Entry } from '../src/history';
import { DEFAULT_COURSE, enteredRound, newRound, type Par, type Round, type RoundCourse } from '../src/round';

const PARS18 = Array.from({ length: 18 }, () => 4) as Par[];
const PARS9 = Array.from({ length: 9 }, () => 4) as Par[];
const RAON: RoundCourse = { id: 'raon', name: '라온', front: '레이크', back: '마운틴' };
const MINE: RoundCourse = { id: null, name: '동네 골프장', front: '', back: '' };

/** A round on `course` recorded hole by hole: every hole a par 4 in 4 (a drive, an approach, two putts), the first `over` holes in 5. */
function recorded(over: number, { course = DEFAULT_COURSE, date = '2026-10-01', pars = PARS18, played = pars.length } = {}): Round {
  const r = newRound(new Date(`${date}T08:00:00`), { course, pars });
  r.holes = r.holes.map((h, i) => (i < played ? { ...h, driver: 1, approach: i < over ? 2 : 1, putts: 2 } : h));
  r.current = pars.length - 1;
  r.closed = true;
  return r;
}

const kept = (round: Round, i = 0): Entry => ({ id: `e${i}`, endedAt: Date.parse(`${round.date}T18:00:00`) + i, round });

describe('courseRecord: the same course in the round summary (v61)', () => {
  it('counts this round after the kept rounds on its course, with the best and the average of the whole rounds, this one included', () => {
    const entries = [kept(recorded(18), 0), kept(recorded(12), 1), kept(recorded(16), 2)];
    expect(courseRecord(entries, recorded(15))).toEqual({ nth: 4, best: 84, average: (90 + 84 + 88 + 87) / 4, newBest: false });
  });

  it('says a new best only when this round beats every whole round before it, not when it ties', () => {
    expect(courseRecord([kept(recorded(12))], recorded(10))).toMatchObject({ best: 82, newBest: true });
    expect(courseRecord([kept(recorded(12, { date: '2026-09-01' }))], recorded(12))).toMatchObject({ best: 84, newBest: false });
  });

  it('is null on a course with no kept round yet, and when this round has a hole not recorded', () => {
    expect(courseRecord([], recorded(15))).toBeNull();
    expect(courseRecord([kept(recorded(12, { course: RAON }))], recorded(15))).toBeNull();
    expect(courseRecord([kept(recorded(12))], recorded(15, { played: 17 }))).toBeNull();
    expect(courseRecord([kept(recorded(12))], recorded(5, { played: 9 }))).toBeNull();
  });

  it('counts a kept round with holes missing toward the nth, but not toward the best or the average', () => {
    const entries = [kept(recorded(0, { played: 9 }), 0), kept(recorded(12), 1)];
    expect(courseRecord(entries, recorded(15))).toEqual({ nth: 3, best: 84, average: (84 + 87) / 2, newBest: false });
  });

  it('is null when every kept round on the course has holes missing: there is no best to compare with', () => {
    expect(courseRecord([kept(recorded(0, { played: 9 }))], recorded(15))).toBeNull();
  });

  it('counts entered rounds (strokes only) as whole rounds (the user: 센다)', () => {
    const entered = enteredRound('2026-09-01', { course: DEFAULT_COURSE, pars: PARS18 }, PARS18.map((_, i) => (i < 6 ? 5 : 4)));
    expect(courseRecord([kept(entered)], recorded(15))).toEqual({ nth: 2, best: 78, average: (78 + 87) / 2, newBest: false });
  });

  it('matches the course by id and both nines, so another pair of nines on the same club is another course', () => {
    const other = { ...RAON, back: '밸리' };
    expect(courseRecord([kept(recorded(12, { course: other }))], recorded(15, { course: RAON }))).toBeNull();
    expect(courseRecord([kept(recorded(12, { course: RAON }))], recorded(15, { course: { ...RAON, name: '라온 골프클럽' } }))).toMatchObject({ nth: 2 });
  });

  it('keeps 9-hole rounds apart from 18-hole rounds, and one nine apart from the other', () => {
    const saebyeol = { ...DEFAULT_COURSE, back: DEFAULT_COURSE.front };
    const lake = { ...DEFAULT_COURSE, front: DEFAULT_COURSE.back };
    const nine = (over: number, course: RoundCourse) => recorded(over, { course, pars: PARS9 });
    expect(courseRecord([kept(recorded(12))], nine(3, saebyeol))).toBeNull();
    expect(courseRecord([kept(nine(3, lake))], nine(3, saebyeol))).toBeNull();
    expect(courseRecord([kept(nine(5, saebyeol))], nine(3, saebyeol))).toEqual({ nth: 2, best: 39, average: 40, newBest: true });
  });

  it('matches a course typed in by hand by its name', () => {
    expect(courseRecord([kept(recorded(12, { course: MINE }))], recorded(15, { course: MINE }))).toMatchObject({ nth: 2 });
    expect(courseRecord([kept(recorded(12, { course: { ...MINE, name: '다른 골프장' } }))], recorded(15, { course: MINE }))).toBeNull();
  });

  it('reads a round kept before courses could be chosen as the default course', () => {
    const old = recorded(12);
    delete old.course;
    expect(courseRecord([kept(old)], recorded(15))).toMatchObject({ nth: 2, best: 84 });
  });

  it('never counts this round twice when it is already kept', () => {
    const now = recorded(15);
    expect(courseRecord([kept(recorded(12), 0), kept(structuredClone(now), 1)], now)).toEqual({ nth: 2, best: 84, average: (84 + 87) / 2, newBest: false });
  });
});

import { describe, expect, it } from 'vitest';
import { addBalls, addDirection, newSession, switchClub, type Session } from '../src/session';
import { clubTotals, clubTrends, monthSummary } from '../src/stats';
import type { ClubId } from '../src/clubs';
import type { Block } from '../src/session';

function session(id: string, day: number, month = 11): Session {
  const start = new Date(2026, month, day, 17, 0).getTime();
  let s = addBalls(newSession(new Date(start), '연습장', '7i', id), 100, start + 30 * 60_000);
  s = addDirection(switchClub(s, 'dr'), 'center', start + 60 * 60_000);
  return { ...s, endedAt: start + 60 * 60_000 };
}

describe('the month', () => {
  const history = [session('a', 3), session('b', 4), session('c', 28, 10)];

  it('counts its sessions, balls and minutes', () => {
    expect(monthSummary(history, '2026-12')).toEqual({ sessions: 2, balls: 202, minutes: 120 });
    expect(monthSummary(history, '2027-01')).toEqual({ sessions: 0, balls: 0, minutes: 0 });
  });

  it('adds balls by club, most first', () => {
    expect(clubTotals(history, '2026-12')).toEqual([
      { club: '7i', balls: 200, center: 0, checked: 0 },
      { club: 'dr', balls: 2, center: 2, checked: 2 },
    ]);
  });
});

describe('each club\'s trend (v9)', () => {
  const block = (club: ClubId, balls: number, extra: Partial<Block> = {}): Block => ({ club, balls, left: 0, center: 0, right: 0, fat: 0, top: 0, shank: 0, ...extra });
  const past = (id: string, day: number, blocks: Block[]): Session => ({ ...newSession(new Date(2026, 11, day, 17, 0), '연습장', '7i', id), blocks, endedAt: new Date(2026, 11, day, 18, 0).getTime() });

  it('gives each club its mishits per ball a session, oldest first, once two sessions of 5 balls or more count', () => {
    const history = [
      past('c', 5, [block('7i', 20, { fat: 1 }), block('dr', 4, { top: 1 })]),
      past('a', 1, [block('7i', 20, { fat: 3, top: 1 }), block('dr', 10, { fat: 2 })]),
      past('b', 3, [block('7i', 10, { fat: 1 }), block('7i', 10, { shank: 1 }), block('pw', 30)]),
    ];
    // The driver's 4 balls on the 5th do not count, so it has one session and no trend; the wedge has one session.
    expect(clubTrends(history, 'miss')).toEqual([
      { club: '7i', points: [{ date: '2026-12-01', value: 20 }, { date: '2026-12-03', value: 10 }, { date: '2026-12-05', value: 5 }] },
    ]);
  });

  it('gives the middle\'s share of 3 checked balls or more, the last ones only, the clubs hit most first', () => {
    const history = Array.from({ length: 10 }, (_, i) => past(`s${i}`, i + 1, [block('dr', 10, { left: 1, center: i % 2 ? 3 : 1, right: 1 }), block('pw', 40, { center: 3 })]));
    const trends = clubTrends([...history, past('few', 20, [block('dr', 10, { center: 2 })])], 'center', 8);
    expect(trends.map((t) => t.club)).toEqual(['pw', 'dr']);
    expect(trends[1].points).toHaveLength(8);
    expect(trends[1].points[0].date).toBe('2026-12-03');
    expect(trends[1].points.map((p) => p.value)).toEqual([33, 60, 33, 60, 33, 60, 33, 60]);
  });
});

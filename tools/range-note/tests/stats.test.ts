import { describe, expect, it } from 'vitest';
import { addBalls, addDirection, newSession, switchClub, type Session } from '../src/session';
import { clubTotals, monthSummary } from '../src/stats';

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

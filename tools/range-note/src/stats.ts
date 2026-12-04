// Past sessions summed by month and by club. Pure.
import { CLUBS, type ClubId } from './clubs';
import { minutes, totals, type Session } from './session';

export const monthOf = (date: string): string => date.slice(0, 7);

export interface MonthSummary {
  sessions: number;
  balls: number;
  minutes: number;
}

export function monthSummary(history: readonly Session[], month: string): MonthSummary {
  const sum = { sessions: 0, balls: 0, minutes: 0 };
  for (const session of history) {
    if (monthOf(session.date) !== month) continue;
    sum.sessions += 1;
    sum.balls += totals(session.blocks).balls;
    sum.minutes += minutes(session) ?? 0;
  }
  return sum;
}

export interface ClubTotal {
  club: ClubId;
  balls: number;
  center: number;
  checked: number;
}

/** Balls per club in the month, most first (the bag's order between equals); clubs not hit are left out. */
export function clubTotals(history: readonly Session[], month: string): ClubTotal[] {
  const byClub = new Map<ClubId, ClubTotal>();
  for (const session of history) {
    if (monthOf(session.date) !== month) continue;
    for (const block of session.blocks) {
      if (block.balls === 0) continue;
      const sum = byClub.get(block.club) ?? { club: block.club, balls: 0, center: 0, checked: 0 };
      sum.balls += block.balls;
      sum.center += block.center;
      sum.checked += block.left + block.center + block.right;
      byClub.set(block.club, sum);
    }
  }
  const order = new Map<ClubId, number>(CLUBS.map((club, i) => [club.id, i]));
  return [...byClub.values()].sort((a, b) => b.balls - a.balls || order.get(a.club)! - order.get(b.club)!);
}

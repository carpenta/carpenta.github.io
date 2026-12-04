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

// ---------- Each club's trend (v9) ----------

/** Mishits per ball, or the middle's share of the balls whose direction was checked. */
export type TrendMetric = 'miss' | 'center';

export interface ClubTrend {
  club: ClubId;
  /** One a session, oldest first: the session's date and the club's rate in it, a rounded percentage. */
  points: { date: string; value: number }[];
}

/**
 * Each club's rate over its last sessions, oldest first. A session counts for a club with 5 balls of it (for the
 * middle, 3 whose direction was checked), and a club shows once 2 sessions count; the clubs hit most come first.
 */
export function clubTrends(history: readonly Session[], metric: TrendMetric, last = 8): ClubTrend[] {
  const byClub = new Map<ClubId, { points: ClubTrend['points']; balls: number }>();
  for (const session of [...history].sort((a, b) => a.startedAt - b.startedAt)) {
    const sums = new Map<ClubId, { balls: number; miss: number; center: number; checked: number }>();
    for (const block of session.blocks) {
      const sum = sums.get(block.club) ?? { balls: 0, miss: 0, center: 0, checked: 0 };
      sum.balls += block.balls;
      sum.miss += block.fat + block.top + block.shank;
      sum.center += block.center;
      sum.checked += block.left + block.center + block.right;
      sums.set(block.club, sum);
    }
    for (const [club, sum] of sums) {
      const [count, of, least] = metric === 'miss' ? [sum.miss, sum.balls, 5] : [sum.center, sum.checked, 3];
      if (of < least) continue;
      const entry = byClub.get(club) ?? { points: [], balls: 0 };
      entry.points.push({ date: session.date, value: Math.round((count / of) * 100) });
      entry.balls += sum.balls;
      byClub.set(club, entry);
    }
  }
  const order = new Map<ClubId, number>(CLUBS.map((club, i) => [club.id, i]));
  return [...byClub.entries()]
    .filter(([, entry]) => entry.points.length >= 2)
    .sort(([a, x], [b, y]) => y.balls - x.balls || order.get(a)! - order.get(b)!)
    .map(([club, entry]) => ({ club, points: entry.points.slice(-last) }));
}

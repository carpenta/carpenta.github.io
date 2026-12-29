import { describe, expect, it } from 'vitest';
import { addDays, dayOf, daysBetween, dayTitle, isDay, isEvening } from '../src/days';

describe('days', () => {
  it('starts a day at four in the morning', () => {
    expect(dayOf(new Date(2026, 11, 30, 3, 59))).toBe('2026-12-29');
    expect(dayOf(new Date(2026, 11, 30, 4, 0))).toBe('2026-12-30');
    expect(dayOf(new Date(2027, 0, 1, 1, 30))).toBe('2026-12-31');
  });
  it('offers the evening from three in the afternoon until the day ends', () => {
    expect([3, 4, 14, 15, 23].map((h) => isEvening(new Date(2026, 11, 30, h)))).toEqual([true, false, false, true, true]);
  });
  it('counts and names calendar days over a new year', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3);
    expect(dayTitle('2026-12-29')).toBe('12월 29일 화요일');
    expect([isDay('2026-02-28'), isDay('2026-02-30'), isDay('x')]).toEqual([true, false, false]);
  });
});

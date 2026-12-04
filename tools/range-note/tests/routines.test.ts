import { describe, expect, it } from 'vitest';
import { findRoutine, isRoutineStep, routineBalls, ROUTINES } from '../src/routines';

describe('practice routines (v5)', () => {
  it('are each a named list of steps, a known club and a number of balls with a focus, ids unique', () => {
    expect(new Set(ROUTINES.map((r) => r.id)).size).toBe(ROUTINES.length);
    for (const routine of ROUTINES) {
      expect(routine.title.length, routine.id).toBeGreaterThan(0);
      expect(routine.steps.length, routine.id).toBeGreaterThanOrEqual(3);
      expect(routine.steps.every(isRoutineStep), routine.id).toBe(true);
    }
  });

  it('never ask for the club of the step just before, whose balls would count as the new step\'s', () => {
    for (const routine of ROUTINES) {
      routine.steps.forEach((step, i) => {
        if (i > 0) expect(step.club, `${routine.id} step ${i + 1}`).not.toBe(routine.steps[i - 1].club);
      });
    }
  });

  it('keep a session between 50 and 100 balls, as range coaches advise', () => {
    for (const routine of ROUTINES) {
      expect(routineBalls(routine), routine.id).toBeGreaterThanOrEqual(50);
      expect(routineBalls(routine), routine.id).toBeLessThanOrEqual(100);
    }
  });

  it('start and end the basic one with wedges, the driver in the middle', () => {
    const basic = findRoutine('basic-100')!;
    expect(routineBalls(basic)).toBe(100);
    expect(['aw', 'sw', 'pw']).toContain(basic.steps[0].club);
    expect(['aw', 'sw', 'pw']).toContain(basic.steps.at(-1)!.club);
    const driver = basic.steps.findIndex((s) => s.club === 'dr');
    expect(driver).toBeGreaterThan(0);
    expect(driver).toBeLessThan(basic.steps.length - 1);
    expect(findRoutine('nope')).toBeNull();
  });

  it('say their balls in their titles, which the picker shows with only the steps\' number', () => {
    for (const routine of ROUTINES) expect(routine.title, routine.id).toContain(`${routineBalls(routine)}구`);
  });

  it('give their own note examples, when they do, for both kinds', () => {
    for (const routine of ROUTINES.filter((r) => r.notes)) {
      expect(routine.notes!.feel, routine.id).toMatch(/^예: ./);
      expect(routine.notes!.fix, routine.id).toMatch(/^예: ./);
    }
  });

  it('make the low point one of its drills: a punch first, a towel behind and a coin ahead, the lead foot, full swings last', () => {
    const low = findRoutine('low-point-80')!;
    const focus = low.steps.map((s) => s.focus);
    expect(focus[0]).toContain('펀치');
    expect(focus.some((f) => f.includes('수건'))).toBe(true);
    expect(focus.some((f) => f.includes('동전'))).toBe(true);
    expect(focus.some((f) => f.includes('왼발'))).toBe(true);
    expect(focus.at(-1)).toContain('풀스윙');
    // Irons and the pitching wedge, the clubs hit off the mat, whose low point is ahead of the ball.
    expect(low.steps.every((s) => s.club.endsWith('i') || s.club === 'pw')).toBe(true);
    expect(low.notes?.fix).toContain('공 뒤');
  });
});

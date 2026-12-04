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
});

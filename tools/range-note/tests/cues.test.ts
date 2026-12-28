import { describe, expect, it } from 'vitest';
import { cueFor, parseCue, parseCues, splitSteps, togglePin, type Cue } from '../src/cues';

const cue = (over: Partial<Cue>): Cue => ({ id: 'c', title: '큐', steps: ['힘 빼기'], club: '', pinned: false, date: '2026-12-03', ...over });

describe('steps', () => {
  it('split at lines and arrows, numbers and bullets removed', () => {
    expect(splitSteps('어드레스를 견고히 → 힘을 빼고 -> 꼬임\n2. 어드레스로 돌아온다\n\n- 끝')).toEqual(['어드레스를 견고히', '힘을 빼고', '꼬임', '어드레스로 돌아온다', '끝']);
    expect(splitSteps('  ')).toEqual([]);
    expect(splitSteps(Array.from({ length: 12 }, (_, i) => `s${i}`).join('\n'))).toHaveLength(8);
  });
});

describe('the cue shown while practising', () => {
  const cues = [
    cue({ id: 'a', club: 'dr', date: '2026-12-01' }),
    cue({ id: 'b', club: 'dr', date: '2026-12-03' }),
    cue({ id: 'p', pinned: true }),
  ];

  it('is the newest for the club in hand', () => {
    expect(cueFor(cues, 'dr')?.id).toBe('b');
  });

  it('is the pinned one for another club or none, and nothing without one', () => {
    expect(cueFor(cues, '7i')?.id).toBe('p');
    expect(cueFor(cues, null)?.id).toBe('p');
    expect(cueFor([cue({ id: 'x' })], '7i')).toBeNull();
  });
});

describe('pinning', () => {
  it('pins one at a time and unpins on a second tap', () => {
    const list = [cue({ id: 'a', pinned: true }), cue({ id: 'b' })];
    expect(togglePin(list, 'b').map((c) => c.pinned)).toEqual([false, true]);
    expect(togglePin(list, 'a').map((c) => c.pinned)).toEqual([false, false]);
  });
});

describe('reading stored cues', () => {
  it('reads back what it wrote and refuses anything else', () => {
    expect(parseCue(cue({ club: 'dr' }))).toEqual(cue({ club: 'dr' }));
    expect(parseCue(cue({ steps: [] }))).toBeNull();
    expect(parseCue(cue({ club: 'zz' as never }))).toBeNull();
    expect(parseCues([cue({ id: 'a' }), cue({ id: 'a' })])).toBeNull();
    expect(parseCues([cue({ id: 'a', pinned: true }), cue({ id: 'b', pinned: true })])).toBeNull();
  });
});

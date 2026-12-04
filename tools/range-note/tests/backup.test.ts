import { describe, expect, it } from 'vitest';
import { backupName, backupText, mergeBackup, parseBackup, type BackupData } from '../src/backup';
import type { Cue } from '../src/cues';
import { addBalls, newSession, type Session } from '../src/session';

const done = (id: string, startedAt: number): Session => ({ ...addBalls(newSession(new Date(startedAt), '연습장', 'dr', id), 10, startedAt + 60_000), endedAt: startedAt + 60_000 });
const cue = (id: string, pinned = false): Cue => ({ id, title: id, steps: ['힘 빼기'], club: '', pinned, date: '2026-12-03' });
const now = new Date(2026, 11, 4, 9, 0);

describe('the backup file', () => {
  it('reads back what it wrote', () => {
    const data: BackupData = { history: [done('a', 1_000_000)], cues: [cue('c', true)] };
    expect(parseBackup(backupText(data, now))).toEqual(data);
    expect(parseBackup(`\uFEFF${backupText(data, now)}`)).toEqual(data);
  });

  it('is named by the local date', () => {
    expect(backupName(now)).toBe('range-note-backup-2026-12-04.json');
  });

  it('refuses another app\'s file, a newer version and broken entries', () => {
    expect(parseBackup('{"app":"fairway-note","version":1,"history":[],"cues":[]}')).toBeNull();
    expect(parseBackup('{"app":"range-note","version":3,"history":[],"cues":[]}')).toBeNull();
    expect(parseBackup('{"app":"range-note","version":1,"history":[{}],"cues":[]}')).toBeNull();
    expect(parseBackup('not json')).toBeNull();
  });
});

describe('importing', () => {
  it('adds only what is new, newest first, and never a second pinned cue', () => {
    const here: BackupData = { history: [done('a', 2_000_000)], cues: [cue('x', true)] };
    const file: BackupData = { history: [done('a', 2_000_000), done('b', 3_000_000), done('c', 1_000_000)], cues: [cue('x'), cue('y', true)] };
    const { data, added } = mergeBackup(here, file);
    expect(added).toEqual({ sessions: 2, cues: 1 });
    expect(data.history.map((s) => s.id)).toEqual(['b', 'a', 'c']);
    expect(data.cues.map((c) => [c.id, c.pinned])).toEqual([['x', true], ['y', false]]);
  });

  it('keeps a pinned cue from the file when none is pinned here', () => {
    const { data } = mergeBackup({ history: [], cues: [] }, { history: [], cues: [cue('y', true)] });
    expect(data.cues[0].pinned).toBe(true);
  });
});

describe('the backup file with notes (v3)', () => {
  it('is version 2 now, and a file written before notes (version 1) still imports', () => {
    const data: BackupData = { history: [done('a', 1_000_000)], cues: [] };
    expect(JSON.parse(backupText(data, now)).version).toBe(2);
    const older = JSON.stringify({ app: 'range-note', version: 1, history: data.history.map(({ notes: _notes, routine: _routine, ...s }) => ({ ...s, version: 1, blocks: s.blocks.map(({ fat: _f, top: _t, shank: _s, ...b }) => b) })), cues: [] });
    expect(parseBackup(older)).toEqual(data);
  });
});

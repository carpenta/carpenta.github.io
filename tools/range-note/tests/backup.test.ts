import { describe, expect, it } from 'vitest';
import { backupName, backupText, mergeBackup, parseBackup, type BackupData } from '../src/backup';
import type { Cue } from '../src/cues';
import type { Routine } from '../src/routines';
import { addBalls, newSession, type Session } from '../src/session';

const done = (id: string, startedAt: number): Session => ({ ...addBalls(newSession(new Date(startedAt), '연습장', 'dr', id), 10, startedAt + 60_000), endedAt: startedAt + 60_000 });
const cue = (id: string, pinned = false): Cue => ({ id, title: id, steps: ['힘 빼기'], club: '', pinned, date: '2026-12-03' });
const mine = (id: string): Routine => ({ id: `my-${id}`, title: id, summary: '', steps: [{ club: '7i', balls: 20, focus: '' }] });
const none = (): BackupData => ({ history: [], cues: [], routines: [] });
const now = new Date(2026, 11, 4, 9, 0);

describe('the backup file', () => {
  it('reads back what it wrote', () => {
    const data: BackupData = { history: [done('a', 1_000_000)], cues: [cue('c', true)], routines: [mine('r')] };
    expect(parseBackup(backupText(data, now))).toEqual(data);
    expect(parseBackup(`﻿${backupText(data, now)}`)).toEqual(data);
  });

  it('is named by the local date', () => {
    expect(backupName(now)).toBe('range-note-backup-2026-12-04.json');
  });

  it('refuses another app\'s file, a newer version and broken entries', () => {
    expect(parseBackup('{"app":"fairway-note","version":1,"history":[],"cues":[]}')).toBeNull();
    expect(parseBackup('{"app":"range-note","version":4,"history":[],"cues":[],"routines":[]}')).toBeNull();
    expect(parseBackup('{"app":"range-note","version":1,"history":[{}],"cues":[]}')).toBeNull();
    // Version 3 carries its routines, each readable.
    expect(parseBackup('{"app":"range-note","version":3,"history":[],"cues":[]}')).toBeNull();
    expect(parseBackup('{"app":"range-note","version":3,"history":[],"cues":[],"routines":[{"id":"my-r"}]}')).toBeNull();
    expect(parseBackup('not json')).toBeNull();
  });
});

describe('importing', () => {
  it('adds only what is new, newest first, and never a second pinned cue', () => {
    const here: BackupData = { history: [done('a', 2_000_000)], cues: [cue('x', true)], routines: [mine('r1')] };
    const file: BackupData = { history: [done('a', 2_000_000), done('b', 3_000_000), done('c', 1_000_000)], cues: [cue('x'), cue('y', true)], routines: [mine('r1'), mine('r2')] };
    const { data, added } = mergeBackup(here, file);
    expect(added).toEqual({ sessions: 2, cues: 1, routines: 1 });
    expect(data.history.map((s) => s.id)).toEqual(['b', 'a', 'c']);
    expect(data.cues.map((c) => [c.id, c.pinned])).toEqual([['x', true], ['y', false]]);
    expect(data.routines.map((r) => r.id)).toEqual(['my-r1', 'my-r2']);
  });

  it('keeps a pinned cue from the file when none is pinned here', () => {
    const { data } = mergeBackup(none(), { ...none(), cues: [cue('y', true)] });
    expect(data.cues[0].pinned).toBe(true);
  });

  it('stops adding routines at the twenty a phone keeps (v8)', () => {
    const here = { ...none(), routines: Array.from({ length: 19 }, (_, i) => mine(`h${i}`)) };
    const { data, added } = mergeBackup(here, { ...none(), routines: [mine('f1'), mine('f2')] });
    expect(added.routines).toBe(1);
    expect(data.routines).toHaveLength(20);
  });
});

describe('the backup file across versions', () => {
  it('is version 3 now, with the routines made on the phone (v8); version 2 and version 1 files still import, with none', () => {
    const data: BackupData = { history: [done('a', 1_000_000)], cues: [], routines: [] };
    expect(JSON.parse(backupText(data, now))).toMatchObject({ version: 3, routines: [] });
    expect(parseBackup(JSON.stringify({ app: 'range-note', version: 2, history: data.history, cues: [] }))).toEqual(data);
    const older = JSON.stringify({ app: 'range-note', version: 1, history: data.history.map(({ notes: _notes, routine: _routine, goal: _goal, round: _round, ...s }) => ({ ...s, version: 1, blocks: s.blocks.map(({ fat: _f, top: _t, shank: _s, ...b }) => b) })), cues: [] });
    expect(parseBackup(older)).toEqual(data);
  });
});

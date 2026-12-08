import { describe, expect, it } from 'vitest';
import { backupName, backupText, mergeBackup, parseBackup } from '../src/backup';
import { backupLine, NUDGE_DAYS, NUDGE_NOTES, nudgeText, shouldAskBackup } from '../src/backup-nudge';
import { emptyNote, type Note } from '../src/notes';

const note = (chapter: string, patch: Partial<Note> = {}): Note => ({ ...emptyNote(chapter), updatedAt: 1, ...patch });
const NOW = new Date(2026, 11, 8, 7, 30);

describe('the backup file', () => {
  it('carries every note and reads back the same', () => {
    const notes = [note('factoring', { understood: 'Area model.' }), note('square-roots', { status: 'reading', kept: ['One.'] })];
    expect(backupName(NOW)).toBe('math-note-backup-2026-12-08.json');
    const text = backupText(notes, NOW);
    expect(JSON.parse(text)).toMatchObject({ app: 'math-note', version: 1 });
    expect(parseBackup(text)).toEqual(notes);
    expect(parseBackup(`﻿${text}`)).toEqual(notes);
  });

  it('refuses a file of another app, another version, or one it cannot read whole', () => {
    expect(parseBackup('{"app":"quiet-note","version":1,"notes":[]}')).toBeNull();
    expect(parseBackup('{"app":"math-note","version":2,"notes":[]}')).toBeNull();
    expect(parseBackup('{"app":"math-note","version":1,"notes":[{"chapter":"x"}]}')).toBeNull();
    expect(parseBackup('not json')).toBeNull();
  });

  it('adds the notes missing here and never replaces words, saying how many it kept as they were', () => {
    const here = [note('a', { understood: 'here', kept: ['One.'] }), note('b', { status: 'reading' }), note('c', { why: 'same' })];
    const file = [note('a', { understood: 'there', kept: ['Two.'], status: 'understood' }), note('b', { wonder: 'new' }), note('c', { why: 'same' }), note('d', { understood: 'new chapter' })];
    const merged = mergeBackup(here, file);
    expect(merged.added).toBe(2);
    expect(merged.kept).toBe(1);
    const by = Object.fromEntries(merged.notes.map((n) => [n.chapter, n]));
    expect(by.a).toMatchObject({ understood: 'here', status: 'understood', kept: ['One.', 'Two.'] });
    expect(by.b).toMatchObject({ wonder: 'new', status: 'reading' });
    expect(by.d.understood).toBe('new chapter');
  });
});

describe('asking for a backup', () => {
  it('asks once two notes stand on the phone alone, then three notes or thirty days on', () => {
    expect(shouldAskBackup(0, null, '2026-12-08')).toBeNull();
    expect(shouldAskBackup(1, null, '2026-12-08')).toBeNull();
    expect(shouldAskBackup(2, null, '2026-12-08')).toBe('never');
    expect(shouldAskBackup(10, { at: '2026-12-01', count: 10 - NUDGE_NOTES + 1 }, '2026-12-08')).toBeNull();
    expect(shouldAskBackup(10, { at: '2026-12-01', count: 10 - NUDGE_NOTES }, '2026-12-08')).toBe('notes');
    expect(shouldAskBackup(10, { at: '2026-11-08', count: 10 }, '2026-12-08')).toBe(NUDGE_DAYS === 30 ? 'days' : null);
  });

  it('says why in words, and how long ago in the menu', () => {
    expect(nudgeText('notes', 12, { at: '2026-12-01', count: 4 }, '2026-12-08')).toMatch(/You have written 8 notes since the last one\.$/);
    expect(nudgeText('days', 12, { at: '2026-11-01', count: 12 }, '2026-12-08')).toMatch(/The last one was 37 days ago\.$/);
    expect(backupLine(3, null, '2026-12-08')).toEqual({ text: 'No backup yet. 3 notes only on this phone.', warn: true });
    expect(backupLine(0, null, '2026-12-08')).toEqual({ text: 'No backup yet.', warn: false });
    expect(backupLine(5, { at: '2026-12-07', count: 4 }, '2026-12-08')).toEqual({ text: 'Last backup yesterday (2026-12-07), 1 note since.', warn: false });
  });
});

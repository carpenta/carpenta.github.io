import { describe, expect, it } from 'vitest';
import { backupName, backupText, mergeBackup, parseBackup } from '../src/backup';
import { backupLine, NUDGE_DAYS, NUDGE_NOTES, nudgeText, shouldAskBackup } from '../src/backup-nudge';
import { emptyEntry, newPage, type Entry } from '../src/notes';

const entry = (date: string, meditation: string): Entry => ({ ...emptyEntry(date), meditation, updatedAt: 1 });
const NOW = new Date(2026, 11, 7, 6, 42);

describe('the backup file', () => {
  it('carries every note and page and reads back the same', () => {
    const data = { entries: [entry('2026-12-07', '사랑'), entry('2026-12-06', '빛')], pages: [newPage('동생과 화해', 'prayer', '2026-10-03', 1)] };
    expect(backupName(NOW)).toBe('quiet-note-backup-2026-12-07.json');
    const text = backupText(data, NOW);
    expect(JSON.parse(text)).toMatchObject({ app: 'quiet-note', version: 2 });
    expect(parseBackup(text)).toEqual(data);
    expect(parseBackup(`﻿${text}`)).toEqual(data);
  });

  it('refuses a file of another app, another version, or one it cannot read whole', () => {
    expect(parseBackup('{"app":"range-note","version":1}')).toBeNull();
    expect(parseBackup('{"app":"quiet-note","version":3,"entries":[],"pages":[]}')).toBeNull();
    expect(parseBackup('{"app":"quiet-note","version":1,"entries":[{"date":"x"}],"pages":[]}')).toBeNull();
    expect(parseBackup('not json')).toBeNull();
  });

  it('reads a version 1 file, its notes\' three fields as one 묵상', () => {
    const v1 = { date: '2026-12-05', passage: null, verse: '', seen: '먼저 사랑하심', todo: '전화하기', prayer: '', todoDone: null, updatedAt: 2 };
    const read = parseBackup(JSON.stringify({ app: 'quiet-note', version: 1, entries: [v1], pages: [] }));
    expect(read?.entries).toEqual([{ date: '2026-12-05', passage: null, meditation: '먼저 사랑하심\n\n전화하기', prayer: '', updatedAt: 2 }]);
  });

  it('adds the days and pages missing here and never replaces one, saying how many it kept as they were', () => {
    const here = { entries: [entry('2026-12-07', '이 기기'), entry('2026-12-05', '같음')], pages: [newPage('용서', 'topic', '2026-11-30', 1)] };
    const file = { entries: [entry('2026-12-07', '다른 기기'), entry('2026-12-06', '새 날'), { ...entry('2026-12-05', '같음'), updatedAt: 9 }], pages: [newPage('용서', 'prayer', '2026-11-30', 1), newPage('동생과 화해', 'prayer', '2026-10-03', 1)] };
    const merged = mergeBackup(here, file);
    expect(merged.added).toEqual({ entries: 1, pages: 1 });
    expect(merged.kept).toBe(1);
    expect(merged.data.entries.map((e) => [e.date, e.meditation])).toEqual([['2026-12-07', '이 기기'], ['2026-12-06', '새 날'], ['2026-12-05', '같음']]);
    expect(merged.data.pages.map((p) => [p.name, p.kind])).toEqual([['용서', 'topic'], ['동생과 화해', 'prayer']]);
  });
});

describe('asking for a backup', () => {
  it('asks once three notes stand on the phone alone, then a week of notes or thirty days on', () => {
    expect(shouldAskBackup(0, null, '2026-12-07')).toBeNull();
    expect(shouldAskBackup(2, null, '2026-12-07')).toBeNull();
    expect(shouldAskBackup(3, null, '2026-12-07')).toBe('never');
    expect(shouldAskBackup(10, { at: '2026-12-01', count: 10 - NUDGE_NOTES + 1 }, '2026-12-07')).toBeNull();
    expect(shouldAskBackup(10, { at: '2026-12-01', count: 10 - NUDGE_NOTES }, '2026-12-07')).toBe('notes');
    expect(shouldAskBackup(10, { at: '2026-11-07', count: 10 }, '2026-12-07')).toBe(NUDGE_DAYS === 30 ? 'days' : null);
  });

  it('says why in words, and how long ago in 메뉴', () => {
    expect(nudgeText('notes', 12, { at: '2026-12-01', count: 4 }, '2026-12-07')).toMatch(/마지막 백업 뒤 글 8개를 썼어요\.$/);
    expect(nudgeText('days', 12, { at: '2026-11-01', count: 12 }, '2026-12-07')).toMatch(/마지막 백업이 36일 전이에요\.$/);
    expect(backupLine(3, null, '2026-12-07')).toEqual({ text: '마지막 백업: 없음 · 글 3개가 이 기기에만 있어요', warn: true });
    expect(backupLine(0, null, '2026-12-07')).toEqual({ text: '마지막 백업: 없음', warn: false });
    expect(backupLine(5, { at: '2026-12-06', count: 3 }, '2026-12-07')).toEqual({ text: '마지막 백업: 2026-12-06 (어제) · 그 뒤 글 2개', warn: false });
  });
});

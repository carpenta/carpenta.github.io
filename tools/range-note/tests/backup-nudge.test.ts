import { describe, expect, it } from 'vitest';
import { backupLine, daysBetween, NUDGE_DAYS, NUDGE_SESSIONS, nudgeText, shouldAskBackup } from '../src/backup-nudge';

const BASE = '기록은 이 폰에만 있어요. 폰을 바꾸거나 브라우저가 기록을 지워도 이 파일로 되살릴 수 있어요.';

describe('asking for a backup file as a practice is saved (v23, as Fairway Note v43)', () => {
  it('counts whole days between local dates, across months and years', () => {
    expect(daysBetween('2026-12-01', '2026-12-06')).toBe(5);
    expect(daysBetween('2026-11-30', '2026-12-01')).toBe(1);
    expect(daysBetween('2025-12-31', '2026-01-01')).toBe(1);
    expect(daysBetween('2026-12-06', '2026-12-06')).toBe(0);
  });

  it('stays quiet with nothing kept, asks at the first practice kept, then five practices on or thirty days on', () => {
    expect([NUDGE_SESSIONS, NUDGE_DAYS]).toEqual([5, 30]);
    expect(shouldAskBackup(0, null, '2026-12-06')).toBeNull();
    expect(shouldAskBackup(1, null, '2026-12-06')).toBe('never');
    const mark = { at: '2026-12-01', count: 3 };
    expect(shouldAskBackup(7, mark, '2026-12-06')).toBeNull();
    expect(shouldAskBackup(8, mark, '2026-12-06')).toBe('sessions');
    expect(shouldAskBackup(4, mark, '2026-12-30')).toBeNull();
    expect(shouldAskBackup(4, mark, '2026-12-31')).toBe('days');
  });

  it('goes by the days alone for a backup made before v23, which did not count the practices', () => {
    expect(shouldAskBackup(40, { at: '2026-12-01', count: null }, '2026-12-06')).toBeNull();
    expect(shouldAskBackup(40, { at: '2026-11-06', count: null }, '2026-12-06')).toBe('days');
  });

  it('never counts below none when practices were deleted after the backup', () => {
    expect(shouldAskBackup(2, { at: '2026-12-05', count: 9 }, '2026-12-06')).toBeNull();
    expect(backupLine(2, { at: '2026-12-05', count: 9 }, '2026-12-06')).toEqual({ text: '마지막 백업: 2026-12-05 (어제)', warn: false });
  });

  it('says what the file is for, then why it asks now', () => {
    expect(nudgeText('never', 1, null, '2026-12-06')).toBe(BASE);
    expect(nudgeText('sessions', 8, { at: '2026-12-01', count: 3 }, '2026-12-06')).toBe(`${BASE} 마지막 백업 뒤 연습 5개를 저장했어요.`);
    expect(nudgeText('days', 4, { at: '2026-11-01', count: 3 }, '2026-12-06')).toBe(`${BASE} 마지막 백업이 35일 전이에요.`);
  });
});

describe('메뉴\'s line about the backup (v23)', () => {
  it('says how many practices are only on the phone until the first backup, a warning once there is one', () => {
    expect(backupLine(0, null, '2026-12-06')).toEqual({ text: '마지막 백업: 없음', warn: false });
    expect(backupLine(2, null, '2026-12-06')).toEqual({ text: '마지막 백업: 없음 · 지난 연습 2개가 이 폰에만 있어요', warn: true });
  });

  it('dates the last backup in days and counts the practices saved since, a warning once it is due again', () => {
    expect(backupLine(3, { at: '2026-12-06', count: 3 }, '2026-12-06')).toEqual({ text: '마지막 백업: 2026-12-06 (오늘)', warn: false });
    expect(backupLine(5, { at: '2026-12-02', count: 3 }, '2026-12-06')).toEqual({ text: '마지막 백업: 2026-12-02 (4일 전) · 그 뒤 연습 2개', warn: false });
    expect(backupLine(8, { at: '2026-12-02', count: 3 }, '2026-12-06')).toEqual({ text: '마지막 백업: 2026-12-02 (4일 전) · 그 뒤 연습 5개', warn: true });
    expect(backupLine(3, { at: '2026-11-01', count: null }, '2026-12-06')).toEqual({ text: '마지막 백업: 2026-11-01 (35일 전)', warn: true });
  });
});

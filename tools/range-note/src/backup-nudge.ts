// When to ask for a backup file, and 메뉴's line about it (v23, after Fairway Note's v43). The phone's browser may clear
// a site's storage (iPhone Safari after seven days of use with no visit), so the lasting copy of the practices is the
// backup file; the app asks as a practice is saved, without nagging.

/** Ask again once this many practices were saved since the last backup… */
export const NUDGE_SESSIONS = 5;
/** …or once the last backup is this many days old. */
export const NUDGE_DAYS = 30;

/** The last backup: its local date, and how many past practices were kept then (null for one made before v23). */
export interface BackupMark {
  at: string;
  count: number | null;
}

export type NudgeReason = 'never' | 'sessions' | 'days';

/** Whole days from one local date (YYYY-MM-DD) to another. */
export function daysBetween(from: string, to: string): number {
  const day = (s: string) => Date.UTC(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10)));
  return Math.round((day(to) - day(from)) / 86_400_000);
}

/** Practices saved since the backup, never below none; null when the backup did not count them (before v23). */
function savedSince(kept: number, mark: BackupMark): number | null {
  return mark.count === null ? null : Math.max(0, kept - mark.count);
}

/** Why to ask as a practice is saved, or null to stay quiet. `kept`: the past practices kept now, the new one among them. */
export function shouldAskBackup(kept: number, mark: BackupMark | null, today: string): NudgeReason | null {
  if (kept === 0) return null;
  if (!mark) return 'never';
  const since = savedSince(kept, mark);
  if (since !== null && since >= NUDGE_SESSIONS) return 'sessions';
  if (daysBetween(mark.at, today) >= NUDGE_DAYS) return 'days';
  return null;
}

/** The ask's words: what the file is for, then why it asks now. */
export function nudgeText(reason: NudgeReason, kept: number, mark: BackupMark | null, today: string): string {
  const base = '기록은 이 폰에만 있어요. 폰을 바꾸거나 브라우저가 기록을 지워도 이 파일로 되살릴 수 있어요.';
  if (reason === 'sessions' && mark) return `${base} 마지막 백업 뒤 연습 ${savedSince(kept, mark)}개를 저장했어요.`;
  if (reason === 'days' && mark) return `${base} 마지막 백업이 ${daysBetween(mark.at, today)}일 전이에요.`;
  return base;
}

const ago = (days: number) => (days <= 0 ? '오늘' : days === 1 ? '어제' : `${days}일 전`);

/** 메뉴's line under 백업과 복원; `warn` while practices are on the phone alone, or the backup is due again. */
export function backupLine(kept: number, mark: BackupMark | null, today: string): { text: string; warn: boolean } {
  if (!mark) return { text: kept ? `마지막 백업: 없음 · 지난 연습 ${kept}개가 이 폰에만 있어요` : '마지막 백업: 없음', warn: kept > 0 };
  const since = savedSince(kept, mark);
  return {
    text: `마지막 백업: ${mark.at} (${ago(daysBetween(mark.at, today))})${since ? ` · 그 뒤 연습 ${since}개` : ''}`,
    warn: shouldAskBackup(kept, mark, today) !== null,
  };
}

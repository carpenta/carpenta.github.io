// When to ask for a backup file, and 메뉴's line about it (Range Note's v23). The phone's browser may clear a site's
// storage (iPhone Safari after seven days of use with no visit), so the lasting copy of the notes is the backup file;
// the app asks on the 오늘 page once it is due, and only once a visit.
import { daysBetween } from './dates';

/** Ask again once this many notes were written since the last backup (a week of mornings)… */
export const NUDGE_NOTES = 7;
/** …or once the last backup is this many days old. */
export const NUDGE_DAYS = 30;

/** The last backup: its local date, and how many notes were kept then. */
export interface BackupMark {
  at: string;
  count: number | null;
}

export type NudgeReason = 'never' | 'notes' | 'days';

const writtenSince = (kept: number, mark: BackupMark): number | null => (mark.count === null ? null : Math.max(0, kept - mark.count));

/** Why to ask, or null to stay quiet. `kept`: the notes kept now. */
export function shouldAskBackup(kept: number, mark: BackupMark | null, today: string): NudgeReason | null {
  if (kept === 0) return null;
  if (!mark) return kept >= 3 ? 'never' : null;
  const since = writtenSince(kept, mark);
  if (since !== null && since >= NUDGE_NOTES) return 'notes';
  if (daysBetween(mark.at, today) >= NUDGE_DAYS) return 'days';
  return null;
}

/** The ask's words: what the file is for, then why it asks now. */
export function nudgeText(reason: NudgeReason, kept: number, mark: BackupMark | null, today: string): string {
  const base = '글은 이 기기에만 있어요. 기기를 바꾸거나 브라우저가 기록을 지워도 백업 파일로 되살릴 수 있어요.';
  if (reason === 'notes' && mark) return `${base} 마지막 백업 뒤 글 ${writtenSince(kept, mark)}개를 썼어요.`;
  if (reason === 'days' && mark) return `${base} 마지막 백업이 ${daysBetween(mark.at, today)}일 전이에요.`;
  return base;
}

const ago = (days: number) => (days <= 0 ? '오늘' : days === 1 ? '어제' : `${days}일 전`);

/** 메뉴's line under 백업; `warn` while notes are on the phone alone, or the backup is due again. */
export function backupLine(kept: number, mark: BackupMark | null, today: string): { text: string; warn: boolean } {
  if (!mark) return { text: kept ? `마지막 백업: 없음 · 글 ${kept}개가 이 기기에만 있어요` : '마지막 백업: 없음', warn: kept > 0 };
  const since = writtenSince(kept, mark);
  return {
    text: `마지막 백업: ${mark.at} (${ago(daysBetween(mark.at, today))})${since ? ` · 그 뒤 글 ${since}개` : ''}`,
    warn: shouldAskBackup(kept, mark, today) !== null,
  };
}

// When to ask for a backup file, and the menu's line about it (Quiet Note's rule, at a chapter's pace). The phone's
// browser may clear a site's storage (iPhone Safari after seven days with no visit), so the lasting copy of the notes is
// the backup file; the contents page asks once it is due, and only once a visit.
import { daysBetween } from './dates';

/** Ask again once this many more notes hold words than at the last backup… */
export const NUDGE_NOTES = 3;
/** …or once the last backup is this many days old. */
export const NUDGE_DAYS = 30;

/** The last backup: its local date, and how many notes held words then. */
export interface BackupMark {
  at: string;
  count: number | null;
}

export type NudgeReason = 'never' | 'notes' | 'days';

const writtenSince = (written: number, mark: BackupMark): number | null => (mark.count === null ? null : Math.max(0, written - mark.count));

/** Why to ask, or null to stay quiet. `written`: the notes that hold words now. */
export function shouldAskBackup(written: number, mark: BackupMark | null, today: string): NudgeReason | null {
  if (written === 0) return null;
  if (!mark) return written >= 2 ? 'never' : null;
  const since = writtenSince(written, mark);
  if (since !== null && since >= NUDGE_NOTES) return 'notes';
  if (daysBetween(mark.at, today) >= NUDGE_DAYS) return 'days';
  return null;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** The ask's words: what the file is for, then why it asks now. */
export function nudgeText(reason: NudgeReason, written: number, mark: BackupMark | null, today: string): string {
  const base = 'Your notes live only in this browser. A backup file brings them back on a new phone, or if the browser clears its data.';
  if (reason === 'notes' && mark) return `${base} You have written ${plural(writtenSince(written, mark) ?? 0, 'note')} since the last one.`;
  if (reason === 'days' && mark) return `${base} The last one was ${plural(daysBetween(mark.at, today), 'day')} ago.`;
  return base;
}

const ago = (days: number) => (days <= 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`);

/** The menu's line under Backup; `warn` while notes are on this phone alone, or a backup is due again. */
export function backupLine(written: number, mark: BackupMark | null, today: string): { text: string; warn: boolean } {
  if (!mark) return { text: written ? `No backup yet. ${plural(written, 'note')} only on this phone.` : 'No backup yet.', warn: written > 0 };
  const since = writtenSince(written, mark);
  return {
    text: `Last backup ${ago(daysBetween(mark.at, today))} (${mark.at})${since ? `, ${plural(since, 'note')} since` : ''}.`,
    warn: shouldAskBackup(written, mark, today) !== null,
  };
}

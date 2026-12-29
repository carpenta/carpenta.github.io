// One file with every record, to keep elsewhere or to move to another browser or phone.
import { dayOf } from './days';
import { parseRecords, type Records } from './records';

export const BACKUP_APP = 'inner-practice';
export const BACKUP_TYPE = 'application/json';

export const backupName = (now: Date): string => `inner-practice-${dayOf(now)}.json`;
export const backupText = (records: Records, now: Date): string => `${JSON.stringify({ app: BACKUP_APP, exportedAt: now.toISOString(), records }, null, 2)}\n`;

export function parseBackup(text: string): Records | null {
  try {
    const file = JSON.parse(text.replace(/^\uFEFF/, '')) as { app?: unknown; records?: unknown } | null;
    return file?.app === BACKUP_APP ? parseRecords(file.records) : null;
  } catch {
    return null;
  }
}

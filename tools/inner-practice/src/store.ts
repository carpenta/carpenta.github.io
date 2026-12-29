// The records' one place: this browser's localStorage. Written at every change, so nothing waits to be saved when the
// app is closed. Nothing is written before the reader writes something.
import { empty, parseRecords, type Day, type Practice, type Records } from './records';

// Not the app's name: the records stay readable whatever the app or its folder is called.
export const KEY = 'inner-practice:records:v1';
export const ASIDE = 'inner-practice:unreadable:';

export class Store {
  records: Records = empty();
  /** Set when the browser refuses to keep the records (storage full or blocked). */
  failed = false;
  constructor(private readonly storage: Storage | null, private readonly now: () => number = Date.now) { this.load(); }

  load(): void {
    this.records = empty();
    let raw: string | null = null;
    try { raw = this.storage?.getItem(KEY) ?? null; } catch { return; }
    if (raw === null) return;
    let read: Records | null = null;
    try { read = parseRecords(JSON.parse(raw)); } catch { /* not JSON: kept aside below */ }
    if (read) { this.records = read; return; }
    try {
      this.storage!.setItem(ASIDE + this.now(), raw);
      this.storage!.removeItem(KEY);
    } catch { this.failed = true; }
  }

  replace(records: Records): boolean {
    this.records = records;
    try {
      if (!this.storage) throw new Error('no storage');
      this.storage.setItem(KEY, JSON.stringify(records));
      this.failed = false;
    } catch { this.failed = true; }
    return !this.failed;
  }

  day(day: string): Day { return this.records.days[day] ?? {}; }
  patchDay(day: string, patch: Day): boolean {
    const old = this.day(day);
    const next: Day = { ...old, ...patch };
    if (patch.am) next.am = { ...old.am, ...patch.am };
    if (patch.pm) next.pm = { ...old.pm, ...patch.pm };
    return this.replace({ ...this.records, days: { ...this.records.days, [day]: next } });
  }

  practice(key: string): Practice { return this.records.practice[key] ?? {}; }
  patchPractice(key: string, patch: Practice): boolean {
    return this.replace({ ...this.records, practice: { ...this.records.practice, [key]: { ...this.practice(key), ...patch } } });
  }
}

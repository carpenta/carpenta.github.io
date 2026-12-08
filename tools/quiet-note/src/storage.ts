// localStorage, kept safe (Range Note's): a value this version cannot read is never lost. It is copied aside to
// quiet-note:corrupt:<ms> (the newest three kept) before the key is used again, and if that copy fails the key is never
// written. Without storage at all (private modes, blocked) the app keeps working in memory for the visit.
import { DEFAULT_TEXT, type TextCode } from './bible';
import { validDate } from './dates';
import { readTextCode } from './notes';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key(index: number): string | null;
  readonly length: number;
}

// v3 keeps notes as 묵상 and 기도, and a passage's text as an open text's code: new keys, so a tab still on v2 (which
// cannot read them) finds its own keys as it left them and copies nothing aside. The v1 keys are read once, to fill
// these, and never written again.
export const KEYS = {
  entries: 'quiet-note:entries:v2',
  pages: 'quiet-note:pages:v1',
  prefs: 'quiet-note:prefs:v2',
} as const;

export const OLD_KEYS = {
  entries: 'quiet-note:entries:v1',
  prefs: 'quiet-note:prefs:v1',
} as const;

export const CORRUPT_PREFIX = 'quiet-note:corrupt:';
export const CORRUPT_KEEP = 3;

export interface Prefs {
  /** The text the last passage was shown in, offered for the next. */
  version: TextCode;
  /** Local date of the last backup file saved or shared, YYYY-MM-DD. */
  backedUpAt: string | null;
  /** How many notes were kept at that backup, to ask again a week of notes on. */
  backedUpCount?: number;
}

export const DEFAULT_PREFS: Prefs = { version: DEFAULT_TEXT, backedUpAt: null };

export function parsePrefs(value: unknown): Prefs | null {
  if (!value || typeof value !== 'object') return null;
  const p = value as Record<string, unknown>;
  const version = readTextCode(p.version);
  if (!version) return null;
  if (!(p.backedUpAt === null || validDate(p.backedUpAt))) return null;
  const count = p.backedUpAt !== null && Number.isInteger(p.backedUpCount) && (p.backedUpCount as number) >= 0 ? (p.backedUpCount as number) : null;
  return {
    version,
    backedUpAt: p.backedUpAt as string | null,
    ...(count !== null ? { backedUpCount: count } : {}),
  };
}

export type Read<T> = { state: 'missing' } | { state: 'ok'; value: T } | { state: 'unreadable'; copied: boolean };

export class Store {
  /** Keys holding a value that could not be copied aside: left as they are. */
  private readonly locked = new Set<string>();

  constructor(private readonly storage: StorageLike | null, private readonly now: () => number = Date.now) {}

  get available(): boolean {
    return this.storage !== null;
  }

  isLocked(key: string): boolean {
    return this.locked.has(key);
  }

  read<T>(key: string, parse: (value: unknown) => T | null): Read<T> {
    if (!this.storage) return { state: 'missing' };
    let raw: string | null;
    try {
      raw = this.storage.getItem(key);
    } catch {
      return { state: 'missing' };
    }
    if (raw === null) return { state: 'missing' };
    let value: T | null = null;
    try {
      value = parse(JSON.parse(raw));
    } catch {
      value = null;
    }
    if (value !== null) return { state: 'ok', value };
    const copied = this.copyAside(raw);
    if (copied) {
      try {
        this.storage.removeItem(key);
      } catch {
        // The copy is safe; the key is written over on the next save.
      }
    } else {
      this.locked.add(key);
    }
    return { state: 'unreadable', copied };
  }

  /** Writes a value; false when storage is missing or full, or the key is locked. */
  write(key: string, value: unknown): boolean {
    if (!this.storage || this.locked.has(key)) return false;
    try {
      this.storage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  remove(key: string): boolean {
    if (!this.storage || this.locked.has(key)) return false;
    try {
      this.storage.removeItem(key);
      return true;
    } catch {
      return false;
    }
  }

  private copyAside(raw: string): boolean {
    const storage = this.storage!;
    try {
      let stamp = this.now();
      while (storage.getItem(CORRUPT_PREFIX + stamp) !== null) stamp += 1;
      storage.setItem(CORRUPT_PREFIX + stamp, raw);
      const copies: number[] = [];
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (key?.startsWith(CORRUPT_PREFIX)) copies.push(Number(key.slice(CORRUPT_PREFIX.length)));
      }
      copies.sort((a, b) => b - a);
      for (const old of copies.slice(CORRUPT_KEEP)) storage.removeItem(CORRUPT_PREFIX + old);
      return true;
    } catch {
      return false;
    }
  }
}

/** The page's localStorage, or null where reading it throws (blocked storage). */
export function pageStorage(): StorageLike | null {
  try {
    const storage = window.localStorage;
    const probe = 'quiet-note:probe';
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return storage;
  } catch {
    return null;
  }
}

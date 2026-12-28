// localStorage, kept safe (Quiet Note's): a value this version cannot read is never lost. It is copied aside to
// math-note:corrupt:<ms> (the newest three kept) before the key is used again, and if that copy fails the key is never
// written. Without storage at all (private modes, blocked) the app keeps working in memory for the visit.
import { validDate } from './dates';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key(index: number): string | null;
  readonly length: number;
}

export const KEYS = {
  notes: 'math-note:notes:v1',
  prefs: 'math-note:prefs:v1',
} as const;

export const CORRUPT_PREFIX = 'math-note:corrupt:';
export const CORRUPT_KEEP = 3;

export interface Prefs {
  /** The chapter read last, offered on the contents page. */
  last: string | null;
  /** Local date of the last backup file saved or shared, YYYY-MM-DD. */
  backedUpAt: string | null;
  /** How many notes held words at that backup, to ask again a few notes on. */
  backedUpCount?: number;
}

export const DEFAULT_PREFS: Prefs = { last: null, backedUpAt: null };

export function parsePrefs(value: unknown): Prefs | null {
  if (!value || typeof value !== 'object') return null;
  const p = value as Record<string, unknown>;
  if (!(p.last === null || (typeof p.last === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.last)))) return null;
  if (!(p.backedUpAt === null || validDate(p.backedUpAt))) return null;
  const count = p.backedUpAt !== null && Number.isInteger(p.backedUpCount) && (p.backedUpCount as number) >= 0 ? (p.backedUpCount as number) : null;
  return {
    last: p.last as string | null,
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
    const probe = 'math-note:probe';
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return storage;
  } catch {
    return null;
  }
}

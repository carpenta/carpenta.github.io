// localStorage, kept safe: a value this version cannot read is never lost. It is copied aside to
// range-note:corrupt:<ms> (the newest three kept) before the key is used again, and if that copy fails the key is
// never written. Without storage at all (private modes, blocked) the app keeps working in memory.

import { parseTempo, type Tempo } from './tempo';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key(index: number): string | null;
  readonly length: number;
}

/** v3 of the app moved sessions to v2 keys, their records carrying notes; cues and prefs kept their format and keys. */
export const KEYS = {
  session: 'range-note:session:v2',
  history: 'range-note:history:v2',
  cues: 'range-note:cues:v1',
  /** The routines made on the phone (v8). */
  routines: 'range-note:routines:v1',
  prefs: 'range-note:prefs:v1',
} as const;

/** The keys earlier versions wrote sessions under: read once into the new keys, and left as they are. */
export const LEGACY_KEYS = {
  session: 'range-note:session:v1',
  history: 'range-note:history:v1',
} as const;

export const CORRUPT_PREFIX = 'range-note:corrupt:';
export const CORRUPT_KEEP = 3;

export interface Prefs {
  /** The place the last session was at, offered for the next one. */
  place: string;
  /** Local date of the last backup file saved or shared, YYYY-MM-DD. */
  backedUpAt: string | null;
  /** How many past practices were kept at that backup (v23), to ask again five practices on. */
  backedUpCount?: number;
  /** The start screen's line about the home screen, put away with 알겠어요 (v23). */
  homeSeen?: boolean;
  /** The tempo sound's last setting (v11), once one was started. */
  tempo?: Tempo;
}

export function parsePrefs(value: unknown): Prefs | null {
  if (!value || typeof value !== 'object') return null;
  const p = value as Record<string, unknown>;
  if (typeof p.place !== 'string' || p.place.length > 40) return null;
  if (!(p.backedUpAt === null || (typeof p.backedUpAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.backedUpAt)))) return null;
  // A tempo kept by v11 and later; one this version cannot read is left out, the rest of the settings kept.
  const tempo = parseTempo(p.tempo);
  // v23's count and line, optional as the tempo is: what this version cannot read is left out, and a count with no
  // backup counts nothing. The prefs keep their key; v22 reads them and leaves these out.
  const count = p.backedUpAt !== null && Number.isInteger(p.backedUpCount) && (p.backedUpCount as number) >= 0 ? (p.backedUpCount as number) : null;
  return {
    place: p.place,
    backedUpAt: p.backedUpAt,
    ...(count !== null ? { backedUpCount: count } : {}),
    ...(p.homeSeen === true ? { homeSeen: true } : {}),
    ...(tempo ? { tempo } : {}),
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

  /**
   * Carries an earlier version's value into its new key, once: only while the new key is empty and the earlier value
   * reads. The earlier key is left as it is, for an earlier copy of the app still open somewhere; an unreadable earlier
   * value is copied aside like any other. True when the new key was written.
   */
  upgrade<T>(from: string, to: string, parse: (value: unknown) => T | null): boolean {
    if (!this.storage) return false;
    try {
      if (this.storage.getItem(to) !== null) return false;
    } catch {
      return false;
    }
    const earlier = this.read(from, parse);
    return earlier.state === 'ok' && this.write(to, earlier.value);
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
    const probe = 'range-note:probe';
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return storage;
  } catch {
    return null;
  }
}

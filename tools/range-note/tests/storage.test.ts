import { describe, expect, it } from 'vitest';
import { CORRUPT_PREFIX, KEYS, LEGACY_KEYS, parsePrefs, Store, type StorageLike } from '../src/storage';

class Memory implements StorageLike {
  map = new Map<string, string>();
  failSet = false;
  getItem(key: string) { return this.map.get(key) ?? null; }
  setItem(key: string, value: string) {
    if (this.failSet) throw new Error('QuotaExceededError');
    this.map.set(key, value);
  }
  removeItem(key: string) { this.map.delete(key); }
  key(i: number) { return [...this.map.keys()][i] ?? null; }
  get length() { return this.map.size; }
}

const num = (v: unknown) => (typeof v === 'number' ? v : null);

describe('the store', () => {
  it('reads what it wrote, and nothing when the key is missing', () => {
    const store = new Store(new Memory());
    expect(store.read('k', num)).toEqual({ state: 'missing' });
    expect(store.write('k', 7)).toBe(true);
    expect(store.read('k', num)).toEqual({ state: 'ok', value: 7 });
  });

  it('copies an unreadable value aside before the key is used again', () => {
    const memory = new Memory();
    memory.setItem('k', '{broken');
    const store = new Store(memory, () => 1000);
    expect(store.read('k', num)).toEqual({ state: 'unreadable', copied: true });
    expect(memory.getItem(`${CORRUPT_PREFIX}1000`)).toBe('{broken');
    expect(memory.getItem('k')).toBeNull();
    expect(store.write('k', 1)).toBe(true);
  });

  it('keeps the newest three copies', () => {
    const memory = new Memory();
    let t = 0;
    const store = new Store(memory, () => ++t);
    for (let i = 0; i < 5; i++) {
      memory.setItem('k', `"bad ${i}"`);
      store.read('k', num);
    }
    expect([...memory.map.keys()].filter((k) => k.startsWith(CORRUPT_PREFIX)).sort()).toEqual([3, 4, 5].map((n) => `${CORRUPT_PREFIX}${n}`));
  });

  it('never writes a key whose unreadable value could not be copied', () => {
    const memory = new Memory();
    memory.setItem('k', '"bad"');
    memory.failSet = true;
    const store = new Store(memory);
    expect(store.read('k', num)).toEqual({ state: 'unreadable', copied: false });
    memory.failSet = false;
    expect(store.write('k', 1)).toBe(false);
    expect(store.remove('k')).toBe(false);
    expect(memory.getItem('k')).toBe('"bad"');
  });

  it('says so when storage is full, and works without storage at all', () => {
    const memory = new Memory();
    memory.failSet = true;
    expect(new Store(memory).write('k', 1)).toBe(false);
    const none = new Store(null);
    expect(none.available).toBe(false);
    expect(none.read('k', num)).toEqual({ state: 'missing' });
    expect(none.write('k', 1)).toBe(false);
  });
});

describe('prefs', () => {
  it('read a place and a backup date only', () => {
    expect(parsePrefs({ place: '연습장', backedUpAt: null })).toEqual({ place: '연습장', backedUpAt: null });
    expect(parsePrefs({ place: '연습장', backedUpAt: '2026-12-04' })).toEqual({ place: '연습장', backedUpAt: '2026-12-04' });
    expect(parsePrefs({ place: 3, backedUpAt: null })).toBeNull();
    expect(parsePrefs({ place: '', backedUpAt: 'yesterday' })).toBeNull();
  });

  it('keep how many practices the backup held and the home-screen line put away (v23), leaving out what they cannot read', () => {
    expect(parsePrefs({ place: '연습장', backedUpAt: '2026-12-06', backedUpCount: 3, homeSeen: true })).toEqual({ place: '연습장', backedUpAt: '2026-12-06', backedUpCount: 3, homeSeen: true });
    expect(parsePrefs({ place: '연습장', backedUpAt: '2026-12-06', backedUpCount: -1, homeSeen: 'yes' })).toEqual({ place: '연습장', backedUpAt: '2026-12-06' });
    expect(parsePrefs({ place: '연습장', backedUpAt: '2026-12-06', backedUpCount: 2.5 })).toEqual({ place: '연습장', backedUpAt: '2026-12-06' });
    // A count with no backup counts nothing.
    expect(parsePrefs({ place: '연습장', backedUpAt: null, backedUpCount: 2 })).toEqual({ place: '연습장', backedUpAt: null });
  });
});

describe('a new storage format (v3)', () => {
  it('keeps sessions under new keys, the cues and prefs where they were', () => {
    // v8 adds the routines made on the phone under a key of their own.
    expect(KEYS).toEqual({ session: 'range-note:session:v2', history: 'range-note:history:v2', cues: 'range-note:cues:v1', routines: 'range-note:routines:v1', prefs: 'range-note:prefs:v1' });
    expect(LEGACY_KEYS).toEqual({ session: 'range-note:session:v1', history: 'range-note:history:v1' });
  });

  it('carries an earlier key\'s value into the new key once, and leaves the earlier key as it was', () => {
    const memory = new Memory();
    const store = new Store(memory);
    expect(store.upgrade('old', 'new', num)).toBe(false);
    memory.setItem('old', '5');
    expect(store.upgrade('old', 'new', num)).toBe(true);
    expect(memory.getItem('new')).toBe('5');
    expect(memory.getItem('old')).toBe('5');
    memory.setItem('new', '9');
    expect(store.upgrade('old', 'new', num)).toBe(false);
    expect(memory.getItem('new')).toBe('9');
  });

  it('copies an unreadable earlier value aside, as any unreadable value, and writes nothing new', () => {
    const memory = new Memory();
    memory.setItem('old', '"text"');
    const store = new Store(memory, () => 42);
    expect(store.upgrade('old', 'new', num)).toBe(false);
    expect(memory.getItem('new')).toBeNull();
    expect(memory.getItem(`${CORRUPT_PREFIX}42`)).toBe('"text"');
  });
});

import { describe, expect, it } from 'vitest';
import { parseEntries } from '../src/notes';
import { CORRUPT_PREFIX, KEYS, parsePrefs, Store, type StorageLike } from '../src/storage';

class Memory implements StorageLike {
  data = new Map<string, string>();
  full = false;
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) { if (this.full) throw new Error('quota'); this.data.set(key, value); }
  removeItem(key: string) { this.data.delete(key); }
  key(index: number) { return [...this.data.keys()][index] ?? null; }
  get length() { return this.data.size; }
}

describe('the store', () => {
  it('keeps its keys under quiet-note:, each with its version', () => {
    expect(Object.values(KEYS).every((k) => /^quiet-note:[a-z]+:v\d+$/.test(k))).toBe(true);
  });

  it('copies a value it cannot read aside before the key is used again, the newest three kept', () => {
    const memory = new Memory();
    let clock = 1000;
    const store = new Store(memory, () => clock);
    for (const raw of ['{bad', '[1]', '"x"', '{"y":1}']) {
      memory.setItem(KEYS.entries, raw);
      expect(store.read(KEYS.entries, parseEntries)).toEqual({ state: 'unreadable', copied: true });
      expect(memory.getItem(KEYS.entries)).toBeNull();
      clock += 1;
    }
    expect([...memory.data.keys()].filter((k) => k.startsWith(CORRUPT_PREFIX)).sort()).toEqual([`${CORRUPT_PREFIX}1001`, `${CORRUPT_PREFIX}1002`, `${CORRUPT_PREFIX}1003`]);
  });

  it('never writes over a value it could neither read nor copy aside', () => {
    const memory = new Memory();
    memory.setItem(KEYS.entries, '{bad');
    memory.full = true;
    const store = new Store(memory);
    expect(store.read(KEYS.entries, parseEntries)).toEqual({ state: 'unreadable', copied: false });
    memory.full = false;
    expect(store.write(KEYS.entries, [])).toBe(false);
    expect(memory.getItem(KEYS.entries)).toBe('{bad');
  });

  it('works without storage at all, keeping nothing', () => {
    const store = new Store(null);
    expect(store.available).toBe(false);
    expect(store.read(KEYS.entries, parseEntries)).toEqual({ state: 'missing' });
    expect(store.write(KEYS.entries, [])).toBe(false);
  });
});

describe('the settings', () => {
  it('reads the version and the last backup, and leaves out what it cannot read', () => {
    // homeSeen belonged to the home-screen line on 오늘, since taken away; a value saved by v1 is dropped.
    expect(parsePrefs({ version: 'SAENEW', backedUpAt: '2026-12-01', backedUpCount: 4, homeSeen: true })).toEqual({ version: 'SAENEW', backedUpAt: '2026-12-01', backedUpCount: 4 });
    expect(parsePrefs({ version: 'GAE', backedUpAt: null, backedUpCount: 4 })).toEqual({ version: 'GAE', backedUpAt: null });
    expect(parsePrefs({ version: 'KJV', backedUpAt: null })).toBeNull();
    expect(parsePrefs({ version: 'GAE', backedUpAt: '어제' })).toBeNull();
  });
});

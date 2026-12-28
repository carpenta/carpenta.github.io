import { describe, expect, it } from 'vitest';
import { parseEntries } from '../src/notes';
import { CORRUPT_PREFIX, KEYS, OLD_KEYS, parsePrefs, Store, type StorageLike } from '../src/storage';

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

  it('keeps v3\'s notes and settings under new keys, so a tab still on v2 never finds what it cannot read', () => {
    expect(KEYS).toEqual({ entries: 'quiet-note:entries:v2', pages: 'quiet-note:pages:v1', prefs: 'quiet-note:prefs:v2' });
    expect(OLD_KEYS).toEqual({ entries: 'quiet-note:entries:v1', prefs: 'quiet-note:prefs:v1' });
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
  it('reads the text and the last backup, and leaves out what it cannot read', () => {
    // homeSeen belonged to the home-screen line on 오늘, since taken away; a value saved by v1 is dropped.
    expect(parsePrefs({ version: 'bsb', backedUpAt: '2026-12-01', backedUpCount: 4, homeSeen: true })).toEqual({ version: 'bsb', backedUpAt: '2026-12-01', backedUpCount: 4 });
    expect(parsePrefs({ version: 'kjv', backedUpAt: null, backedUpCount: 4 })).toEqual({ version: 'kjv', backedUpAt: null });
    expect(parsePrefs({ version: 'NIV', backedUpAt: null })).toBeNull();
    expect(parsePrefs({ version: 'krv', backedUpAt: '어제' })).toBeNull();
  });

  it('reads v1\'s society codes as 개역한글, the one open Korean text', () => {
    for (const version of ['GAE', 'HAN', 'SAENEW', 'COGNEW']) expect(parsePrefs({ version, backedUpAt: null })).toEqual({ version: 'krv', backedUpAt: null });
  });
});

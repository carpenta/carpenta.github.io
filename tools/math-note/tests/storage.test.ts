import { describe, expect, it } from 'vitest';
import { parseNotes } from '../src/notes';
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
  it('keeps its keys under math-note:, each with its version', () => {
    expect(Object.values(KEYS).every((k) => /^math-note:[a-z]+:v\d+$/.test(k))).toBe(true);
  });

  it('copies a value it cannot read aside before the key is used again, the newest three kept', () => {
    const memory = new Memory();
    let clock = 1000;
    const store = new Store(memory, () => clock);
    for (const raw of ['{bad', '[1]', '"x"', '{"y":1}']) {
      memory.setItem(KEYS.notes, raw);
      expect(store.read(KEYS.notes, parseNotes)).toEqual({ state: 'unreadable', copied: true });
      expect(memory.getItem(KEYS.notes)).toBeNull();
      clock += 1;
    }
    expect([...memory.data.keys()].filter((k) => k.startsWith(CORRUPT_PREFIX)).sort()).toEqual([`${CORRUPT_PREFIX}1001`, `${CORRUPT_PREFIX}1002`, `${CORRUPT_PREFIX}1003`]);
  });

  it('never writes over a value it could neither read nor copy aside', () => {
    const memory = new Memory();
    memory.setItem(KEYS.notes, '{bad');
    memory.full = true;
    const store = new Store(memory);
    expect(store.read(KEYS.notes, parseNotes)).toEqual({ state: 'unreadable', copied: false });
    memory.full = false;
    expect(store.write(KEYS.notes, [])).toBe(false);
    expect(memory.getItem(KEYS.notes)).toBe('{bad');
  });

  it('works without storage at all, keeping nothing', () => {
    const store = new Store(null);
    expect(store.available).toBe(false);
    expect(store.read(KEYS.notes, parseNotes)).toEqual({ state: 'missing' });
    expect(store.write(KEYS.notes, [])).toBe(false);
  });
});

describe('the settings', () => {
  it('reads the chapter read last and the last backup, and leaves out what it cannot read', () => {
    expect(parsePrefs({ last: 'square-roots', backedUpAt: '2026-12-01', backedUpCount: 4 })).toEqual({ last: 'square-roots', backedUpAt: '2026-12-01', backedUpCount: 4 });
    expect(parsePrefs({ last: null, backedUpAt: null, backedUpCount: 4 })).toEqual({ last: null, backedUpAt: null });
    expect(parsePrefs({ last: 'Square Roots', backedUpAt: null })).toBeNull();
    expect(parsePrefs({ last: null, backedUpAt: 'yesterday' })).toBeNull();
    expect(parsePrefs(null)).toBeNull();
  });
});

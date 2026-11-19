import { describe, expect, it } from 'vitest';
import { addPenalty, newRound, renameCourse, renamePlayer, setCourseCount, setPar, setPlayerCount, setShots, setVenue, type Round } from '../src/round';
import { CORRUPT_PREFIX, MAX_CORRUPT, STORAGE_KEY, clearRound, loadRound, parseRound, preserveUnreadable, requestPersistence, saveRound } from '../src/storage';

function memory() {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
    key: (i: number) => [...map.keys()][i] ?? null,
    get length() {
      return map.size;
    },
  };
}

const corruptKeys = (kv: ReturnType<typeof memory>) => [...kv.map.keys()].filter((k) => k.startsWith(CORRUPT_PREFIX)).sort();

/** Three players over three courses with a few scores, a renamed course and a changed par. */
function sample(): Round {
  let r = setCourseCount(setPlayerCount(newRound(new Date(2026, 10, 19)), 3), 3);
  r = setVenue(renamePlayer(r, 0, '김'), '탄천 파크골프장');
  r = setPar(renameCourse(r, 2, '가람'), 20, 5);
  r = addPenalty(setShots(setShots(r, 0, 0, 3), 0, 1, 1), 0, 0);
  return { ...r, current: 20, lastEdited: 1_790_000_000_000 };
}

const json = (v: unknown) => JSON.stringify(v);

describe('storage', () => {
  it('uses keys of its own', () => {
    expect(STORAGE_KEY).toBe('park-golf-note:round:v1');
    expect(CORRUPT_PREFIX).toBe('park-golf-note:corrupt:');
  });

  it('round-trips a round', () => {
    const kv = memory();
    const r = sample();
    expect(saveRound(r, kv)).toBe(true);
    expect(loadRound(kv)).toEqual(r);
    clearRound(kv);
    expect(kv.map.has(STORAGE_KEY)).toBe(false);
    expect(loadRound(kv)).toBeNull();
  });

  it('ignores broken or foreign values', () => {
    const good = sample();
    const at = (rows: Round['scores'], hole: number, player: number, value: unknown) =>
      rows.map((row, h) => (h === hole ? row.map((s, p) => (p === player ? value : s)) : row));
    const variants: unknown[] = [
      { ...good, version: 2 },
      { ...good, date: 'yesterday' },
      { ...good, date: '2026-99-99' },
      { ...good, date: '2026-02-30' },
      { ...good, venue: 7 },
      { ...good, venue: 'ㄱ'.repeat(31) },
      { ...good, players: [] },
      { ...good, players: ['1', '2', '3', '4', '5'] },
      { ...good, players: 'everyone' },
      { ...good, players: ['김', 3, '박'] },
      { ...good, players: ['김'.repeat(11), '이', '박'] },
      { ...good, courses: [] },
      { ...good, courses: [...good.courses, ...good.courses] },
      { ...good, courses: good.courses.map((c, i) => (i === 1 ? { ...c, name: 9 } : c)) },
      { ...good, courses: good.courses.map((c, i) => (i === 1 ? { ...c, name: 'ㄱ'.repeat(11) } : c)) },
      { ...good, courses: good.courses.map((c, i) => (i === 1 ? { ...c, pars: c.pars.slice(0, 8) } : c)) },
      { ...good, courses: good.courses.map((c, i) => (i === 1 ? { ...c, pars: c.pars.map((p, h) => (h === 4 ? 6 : p)) } : c)) },
      { ...good, scores: good.scores.slice(0, 18) },
      { ...good, scores: good.scores.map((row, h) => (h === 5 ? row.slice(0, 2) : row)) },
      { ...good, scores: at(good.scores, 5, 1, { shots: -1, penalties: 0 }) },
      { ...good, scores: at(good.scores, 5, 1, { shots: 11, penalties: 0 }) },
      { ...good, scores: at(good.scores, 5, 1, { shots: 1.5, penalties: 0 }) },
      { ...good, scores: at(good.scores, 5, 1, { shots: 3, penalties: 6 }) },
      { ...good, scores: at(good.scores, 5, 1, null) },
    ];
    for (const raw of [null, 'not json', '[]', 'null']) expect(parseRound(raw)).toBeNull();
    for (const v of variants) expect(parseRound(json(v)), json(v).slice(0, 80)).toBeNull();
    expect(parseRound(json(good))).toEqual(good);
  });

  it('falls back to the first hole for a bad current hole', () => {
    expect(parseRound(json({ ...sample(), current: 27 }))?.current).toBe(0);
    expect(parseRound(json({ ...sample(), current: 'B3' }))?.current).toBe(0);
  });

  it('keeps lastEdited and reads rounds saved without it', () => {
    expect(parseRound(json(sample()))?.lastEdited).toBe(1_790_000_000_000);
    const { lastEdited: _, ...old } = sample();
    expect(parseRound(json(old))?.lastEdited).toBeUndefined();
    expect(parseRound(json({ ...sample(), lastEdited: 'soon' }))?.lastEdited).toBeUndefined();
  });

  it('reports failure when storage throws', () => {
    const kv = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('quota'); }, removeItem: () => { throw new Error('denied'); }, key: () => null, length: 0 };
    expect(saveRound(newRound(), kv)).toBe(false);
    expect(loadRound(kv)).toBeNull();
    expect(() => clearRound(kv)).not.toThrow();
    expect(saveRound(newRound(), null)).toBe(false);
  });

  it('copies an unreadable value aside before saving over it', () => {
    const kv = memory();
    const future = json({ version: 2, data: 'from a newer app' });
    kv.map.set(STORAGE_KEY, future);
    expect(preserveUnreadable(kv, 1000)).toBe('kept');
    expect(kv.map.get(`${CORRUPT_PREFIX}1000`)).toBe(future);
    // The same value is not copied twice (reloads without an edit).
    expect(preserveUnreadable(kv, 2000)).toBe('kept');
    expect(corruptKeys(kv)).toEqual([`${CORRUPT_PREFIX}1000`]);
    expect(kv.map.get(STORAGE_KEY)).toBe(future);

    const r = sample();
    expect(saveRound(r, kv)).toBe(true);
    expect(loadRound(kv)).toEqual(r);
    expect(kv.map.get(`${CORRUPT_PREFIX}1000`)).toBe(future);
  });

  it('copies an unreadable value aside before clearing it', () => {
    const kv = memory();
    kv.map.set(STORAGE_KEY, 'not json');
    clearRound(kv);
    expect(kv.map.has(STORAGE_KEY)).toBe(false);
    expect(corruptKeys(kv).map((k) => kv.map.get(k))).toEqual(['not json']);
  });

  it('has nothing to preserve for a readable or missing value', () => {
    const kv = memory();
    expect(preserveUnreadable(kv)).toBe('none');
    saveRound(sample(), kv);
    expect(preserveUnreadable(kv)).toBe('none');
    expect(corruptKeys(kv)).toEqual([]);
  });

  it(`keeps only the newest ${MAX_CORRUPT} copies`, () => {
    const kv = memory();
    for (let i = 1; i <= MAX_CORRUPT + 2; i++) {
      kv.map.set(STORAGE_KEY, `broken ${i}`);
      expect(preserveUnreadable(kv, i * 1000)).toBe('kept');
    }
    expect(corruptKeys(kv).map((k) => kv.map.get(k))).toEqual(Array.from({ length: MAX_CORRUPT }, (_, i) => `broken ${i + 3}`));
  });

  it('refuses to overwrite an unreadable value it cannot copy', () => {
    const kv = memory();
    kv.map.set(STORAGE_KEY, 'not json');
    const full = { ...kv, key: kv.key, get length() { return kv.length; }, setItem: (k: string, v: string) => {
      if (k.startsWith(CORRUPT_PREFIX)) throw new Error('quota');
      kv.setItem(k, v);
    } };
    expect(preserveUnreadable(full, 1)).toBe('failed');
    expect(saveRound(newRound(), full)).toBe(false);
    clearRound(full);
    expect(kv.map.get(STORAGE_KEY)).toBe('not json');
  });

  it('asks for persistent storage and ignores failures', async () => {
    let asked = 0;
    requestPersistence({ storage: { persist: async () => { asked++; return true; } } });
    expect(asked).toBe(1);
    expect(() => requestPersistence({})).not.toThrow();
    expect(() => requestPersistence({ storage: { persist: () => { throw new Error('no'); } } })).not.toThrow();
    requestPersistence({ storage: { persist: () => Promise.reject(new Error('denied')) } });
    await new Promise((r) => setTimeout(r, 0));
  });
});

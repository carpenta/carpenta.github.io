import { describe, expect, it } from 'vitest';
import { backupText, parseBackup } from '../src/backup';
import { MORNING, WEEK1, WEEKS } from '../src/content';
import { comesBack, dayNumber, empty, learnedDays, merge, parseRecords, sentence, settled, underWay, writeMoment, yesterdaysPlan, type Records } from '../src/records';
import { ASIDE, KEY, Store } from '../src/store';

const records = (days: Records['days']): Records => ({ ...empty(), days });

/** A stand-in for localStorage; `full` makes it refuse to write. */
function memory(start: Record<string, string> = {}, full = false): Storage {
  const map = new Map(Object.entries(start));
  return {
    get length() { return map.size; },
    clear: () => map.clear(),
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (k) => map.get(k) ?? null,
    removeItem: (k) => { map.delete(k); },
    setItem: (k, v) => { if (full) throw new DOMException('full', 'QuotaExceededError'); map.set(k, v); },
  };
}

describe('a sentence that comes back', () => {
  const r = records({ '2026-12-30': { pm: { learned: '첫 문장' } }, '2026-12-31': { pm: { learned: '둘째 문장' } }, '2027-01-01': { pm: { learned: '  ' } } });
  it('comes back three days later, the oldest first', () => {
    expect(comesBack(r, '2027-01-01')).toBeUndefined();
    expect(comesBack(r, '2027-01-02')).toBe('2026-12-30');
    expect(comesBack(r, '2027-01-05')).toBe('2026-12-30');
  });
  it('waits for day 7 and day 21 once it was seen, and then rests', () => {
    const seen = (n: number) => records({ '2026-12-30': { pm: { learned: '첫 문장' }, again: Array.from({ length: n }, () => ({ on: '2027-01-02' })) } });
    expect([comesBack(seen(1), '2027-01-05'), comesBack(seen(1), '2027-01-06')]).toEqual([undefined, '2026-12-30']);
    expect([comesBack(seen(2), '2027-01-19'), comesBack(seen(2), '2027-01-20')]).toEqual([undefined, '2026-12-30']);
    expect(comesBack(seen(3), '2027-06-01')).toBeUndefined();
  });
  it('reads as it was last rewritten', () => {
    expect(sentence({ pm: { learned: '처음' }, again: [{ on: '2027-01-02', text: '고침' }, { on: '2027-01-06' }] })).toBe('고침');
    expect(learnedDays(r)).toEqual(['2026-12-31', '2026-12-30']);
  });
});

describe('days written', () => {
  it('counts from the first day written, over days left empty', () => {
    expect(dayNumber(empty(), '2026-12-30')).toBe(0);
    expect(dayNumber(records({ '2026-12-30': {} }), '2027-01-01')).toBe(2);
  });
  it('shows last night\'s plan only the next day', () => {
    const r = records({ '2026-12-30': { pm: { next: ' 물어보기 ' } } });
    expect([yesterdaysPlan(r, '2026-12-31'), yesterdaysPlan(r, '2027-01-01')]).toEqual(['물어보기', '']);
  });
});

describe('a pause in the day', () => {
  it('is written into until it is finished', () => {
    const one = writeMoment(undefined, '14:20', { what: '답하지 못했다' });
    const two = writeMoment(one, '14:21', { act: '자료 찾기' });
    expect(two).toEqual([{ at: '14:20', what: '답하지 못했다', act: '자료 찾기' }]);
    expect(writeMoment(settled(two), '14:22', { what: '다른 일' })).toHaveLength(2);
  });
  it('is over half an hour later, also across midnight', () => {
    const list = [{ at: '23:50', what: '메일' }];
    expect([underWay(list, '00:19')?.at, underWay(list, '00:20')]).toEqual(['23:50', undefined]);
  });
  it('is dropped when it has no words', () => {
    expect(settled([{ at: '14:20', what: ' ' }, { at: '15:00', act: '걷기' }])).toEqual([{ at: '15:00', act: '걷기', done: true }]);
  });
  it('is read back from a backup, but not without its time', () => {
    const read = parseRecords({ version: 1, days: { '2026-12-30': { now: [{ at: '14:20', what: '메일', done: true, more: 1 }, { at: '<b>', what: '메일' }, 3] } }, practice: {} });
    expect(read!.days['2026-12-30'].now).toEqual([{ at: '14:20', what: '메일', done: true }]);
  });
});

describe('the store', () => {
  it('writes nothing until something is written, then every change', () => {
    const s = memory();
    const store = new Store(s);
    expect(s.length).toBe(0);
    store.patchDay('2026-12-30', { am: { do: '듣기' } });
    store.patchDay('2026-12-30', { am: { done: true } });
    store.patchPractice('1-1', { text: '답' });
    expect(new Store(s).records).toEqual({ version: 1, days: { '2026-12-30': { am: { do: '듣기', done: true } } }, practice: { '1-1': { text: '답' } } });
  });
  it('keeps a value it cannot read aside instead of writing over it', () => {
    for (const bad of ['{broken', '{"version":9}']) {
      const s = memory({ [KEY]: bad });
      expect(new Store(s, () => 5).records).toEqual(empty());
      expect([s.getItem(KEY), s.getItem(`${ASIDE}5`)]).toEqual([null, bad]);
    }
  });
  it('says so when the browser does not keep the records', () => {
    const full = new Store(memory({}, true));
    expect(full.patchDay('2026-12-30', { am: { do: '듣기' } })).toBe(false);
    expect(full.failed).toBe(true);
    expect(new Store(null).patchDay('2026-12-30', {})).toBe(false);
  });
  it('drops fields it does not know and days that are not dates', () => {
    expect(parseRecords({ version: 1, days: { '2026-12-30': { am: { do: 3, then: 'x' }, pm: { feel: [0, 'a', -1], worry: 2 } }, nope: {} }, practice: { '1-2': { pick: [1], seen: 'yes' }, x: {} } }))
      .toEqual({ version: 1, days: { '2026-12-30': { am: { then: 'x' }, pm: { feel: [0], worry: 2 } } }, practice: { '1-2': { pick: [1] } } });
    expect([parseRecords(null), parseRecords({ version: 1 })]).toEqual([null, null]);
  });
});

describe('a backup', () => {
  const file = records({ '2026-12-29': { pm: { learned: '파일' } }, '2026-12-30': { pm: { learned: '파일' } } });
  it('comes back the same, and refuses other files', () => {
    expect(parseBackup(backupText(file, new Date()))).toEqual(file);
    expect([parseBackup('{}'), parseBackup('x'), parseBackup('{"app":"quiet-note","records":{}}')]).toEqual([null, null, null]);
  });
  it('adds the days missing here and replaces none', () => {
    const here = records({ '2026-12-30': { pm: { learned: '여기' } } });
    const m = merge(here, file);
    expect([m.added, m.kept, m.records.days['2026-12-30'].pm?.learned, m.records.days['2026-12-29'].pm?.learned]).toEqual([1, 1, '여기', '파일']);
  });
});

describe('the words', () => {
  it('has a practice for each day of the week, each with an answer', () => {
    expect([WEEKS.length, WEEK1.exercises.length, MORNING.length]).toEqual([8, 7, 3]);
    for (const e of WEEK1.exercises) expect(e.answer.length, e.name).toBeGreaterThan(30);
  });
  it('gives the page of the excerpt with every link to it', () => {
    const words = [...WEEK1.read, ...WEEK1.exercises.map((e) => e.answer)].join('\n');
    expect(words.match(/<a /g)!.length).toBe(words.match(/<\/a> [xvi~]+쪽/g)!.length);
    expect(words.match(/<a /g)!.length).toBe(words.match(/rel="noopener noreferrer"/g)!.length);
  });
});

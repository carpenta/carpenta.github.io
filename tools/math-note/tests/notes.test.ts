import { describe, expect, it } from 'vitest';
import { emptyNote, firstLine, hasWords, isBlank, LIMITS, noteFor, parseNote, parseNotes, putNote, toggleKept, type Note } from '../src/notes';

const note = (chapter: string, patch: Partial<Note> = {}): Note => ({ ...emptyNote(chapter), updatedAt: 1, ...patch });

describe('a note', () => {
  it('reads back what it wrote, and drops a sentence kept twice', () => {
    const n = note('factoring', { status: 'reading', understood: 'a\nb', kept: ['One.', 'Two.', 'One.'] });
    expect(parseNote(JSON.parse(JSON.stringify(n)))).toEqual({ ...n, kept: ['One.', 'Two.'] });
  });

  it('refuses a note it cannot trust: an odd chapter, status, field, kept list or time', () => {
    const good = note('factoring');
    for (const bad of [
      { ...good, chapter: 'Factoring' },
      { ...good, chapter: '' },
      { ...good, status: 'done' },
      { ...good, why: 3 },
      { ...good, wonder: 'x'.repeat(LIMITS.text + 1) },
      { ...good, kept: 'One.' },
      { ...good, kept: [''] },
      { ...good, kept: ['x'.repeat(LIMITS.sentence + 1)] },
      { ...good, kept: Array.from({ length: LIMITS.kept + 1 }, (_, i) => `S${i}.`) },
      { ...good, updatedAt: -1 },
      { ...good, updatedAt: Number.NaN },
      null,
      'note',
    ]) expect(parseNote(bad), JSON.stringify(bad)?.slice(0, 60)).toBeNull();
  });

  it('reads a list only when every note in it reads, each chapter once', () => {
    expect(parseNotes([note('a'), note('b')])).toHaveLength(2);
    expect(parseNotes([note('a'), note('a')])).toBeNull();
    expect(parseNotes([note('a'), { chapter: 'b' }])).toBeNull();
    expect(parseNotes({})).toBeNull();
  });

  it('keeps nothing for a blank note, and keeps one with only a status', () => {
    const list = putNote([note('a', { understood: 'x' })], note('b'));
    expect(list.map((n) => n.chapter)).toEqual(['a']);
    expect(putNote(list, note('b', { status: 'reading' })).map((n) => n.chapter)).toEqual(['a', 'b']);
    expect(putNote(list, note('a')).map((n) => n.chapter)).toEqual([]);
    expect(isBlank(note('a'))).toBe(true);
    expect(isBlank(note('a', { status: 'understood' }))).toBe(false);
  });

  it('counts kept sentences as words, and toggles a sentence in and out', () => {
    const kept = toggleKept(note('a'), 'One.');
    expect(kept.kept).toEqual(['One.']);
    expect(hasWords(kept)).toBe(true);
    expect(toggleKept(kept, 'One.').kept).toEqual([]);
    expect(noteFor([kept], 'a')).toBe(kept);
  });

  it('shows the first line written, field by field', () => {
    expect(firstLine(note('a', { understood: '\n  \n First idea \nsecond' }))).toBe('First idea');
    expect(firstLine(note('a', { why: 'Because.' }))).toBe('Because.');
    expect(firstLine(note('a', { kept: ['One.'] }))).toBe('');
  });
});

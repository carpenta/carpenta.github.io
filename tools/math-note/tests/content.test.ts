import { describe, expect, it } from 'vitest';
import { CHAPTERS, FILES, sentences } from '../src/content';
import { figureProblems } from '../src/figures';
import { onlyMath, parseMath, parseText, plain } from '../src/math';
import { chapterNo, OUTLINE } from '../src/outline';
import type { Chapter, S } from '../src/types';

// The chapters as content: every sentence has its Korean reading, the markup reads, the sources are ones the licence
// allows, and only characters the app can show. Run one chapter with: bunx vitest run tests/content.test.ts -t "<id>"

/** Hangul in KS X 1001, the syllables the bundled Pretendard subset holds. */
const KS = (() => {
  const set = new Set<string>();
  const euckr = new TextDecoder('euc-kr');
  for (let lead = 0xb0; lead <= 0xc8; lead++) for (let trail = 0xa1; trail <= 0xfe; trail++) {
    const ch = euckr.decode(new Uint8Array([lead, trail]));
    if (ch.length === 1 && /[가-힣]/.test(ch)) set.add(ch);
  }
  return set;
})();

/** Characters beyond ASCII a sentence may hold, in either language. */
const SYMBOLS = new Set([...'×÷−±≤≥≠≈π°·∠△∥⊥≡≅∽…‘’“”—–√∞′″→⋯∴']);

const HANGUL = /[가-힣ㄱ-ㅎㅏ-ㅣ]/;
const ENDS = /[.?!:)”’]$/;

function sentenceProblems(s: S, where: string, { title = false } = {}): string[] {
  const problems: string[] = [];
  const [en, ko] = s;
  for (const [text, lang] of [[en, 'en'], [ko, 'ko']] as const) {
    try {
      parseText(text);
    } catch (e) {
      problems.push(`${where} ${lang}: ${(e as Error).message}`);
    }
    for (const ch of text) {
      if (ch.charCodeAt(0) <= 0x7e) continue;
      if (lang === 'ko' && KS.has(ch)) continue;
      if (!SYMBOLS.has(ch)) problems.push(`${where} ${lang}: the character "${ch}" (U+${ch.codePointAt(0)!.toString(16)}) is not in the set`);
    }
  }
  if (!en.trim() || !ko.trim()) problems.push(`${where}: an empty side`);
  if (HANGUL.test(en)) problems.push(`${where}: Hangul in the English "${en}"`);
  const math = onlyMath(en);
  if (!math && !HANGUL.test(ko)) problems.push(`${where}: no Korean in "${ko}"`);
  if (math && ko !== en && !HANGUL.test(ko)) problems.push(`${where}: a math-only line should keep its Korean side the same as the English`);
  if (!title && !math && !ENDS.test(en.trim())) problems.push(`${where}: "${en}" does not end like a sentence`);
  if (en.split(/\s+/).length > 34) problems.push(`${where}: "${en.slice(0, 40)}…" is longer than 34 words`);
  return problems;
}

function chapterProblems(c: Chapter): string[] {
  const problems: string[] = [];
  const at = (i: number, j?: number) => `${c.id} §${i + 1}${j === undefined ? '' : ` block ${j + 1}`}`;
  problems.push(...sentenceProblems(c.bigIdea, `${c.id} big idea`));
  c.sections.forEach((section, i) => {
    problems.push(...sentenceProblems(section.title, `${at(i)} title`, { title: true }));
    section.blocks.forEach((b, j) => {
      const where = at(i, j);
      if (b.kind === 'p' || b.kind === 'why' || b.kind === 'list') {
        if (!b.s.length) problems.push(`${where}: an empty ${b.kind}`);
        b.s.forEach((s) => problems.push(...sentenceProblems(s, where)));
      } else if (b.kind === 'example') {
        problems.push(...sentenceProblems(b.q, `${where} example`));
        if (b.steps.length < 2) problems.push(`${where}: an example needs at least two steps`);
        b.steps.forEach((s) => problems.push(...sentenceProblems(s, `${where} step`)));
      } else if (b.kind === 'check') {
        problems.push(...sentenceProblems(b.q, `${where} check`));
        if (!b.a.length) problems.push(`${where}: a check without its answer`);
        b.a.forEach((s) => problems.push(...sentenceProblems(s, `${where} answer`)));
      } else if (b.kind === 'math') {
        if (!b.lines.length) problems.push(`${where}: an empty math block`);
        for (const line of b.lines) {
          try {
            parseMath(line);
          } catch (e) {
            problems.push(`${where} math: ${(e as Error).message}`);
          }
          if (line.includes('$')) problems.push(`${where} math: a display line holds no $`);
        }
      } else if (b.kind === 'figure') {
        problems.push(...figureProblems(b.svg).map((p) => `${where} figure: ${p}`));
        if (!(b.w >= 120 && b.w <= 360 && b.h >= 60 && b.h <= 360)) problems.push(`${where} figure: size ${b.w}×${b.h} is outside 120–360 × 60–360`);
        problems.push(...sentenceProblems(b.caption, `${where} caption`));
      }
    });
  });
  return problems;
}

/** A key word as the chapter marks it matches one of its terms, or a term's plural does. */
const isTerm = (word: string, keys: string[]) => {
  const w = plain(word).toLowerCase();
  return [w, w.replace(/s$/, ''), w.replace(/es$/, '')].some((k) => keys.includes(k));
};

describe('the book', () => {
  it('has a file for every chapter of the outline, named after its place, and none besides', () => {
    expect(FILES.map((f) => f.path).sort()).toEqual(OUTLINE.map((e) => `./chapters/${String(chapterNo(e.id)).padStart(2, '0')}-${e.id}.ts`).sort());
  });

  it('keeps 27 chapters, ten in the first year, ten in the second and seven in the third', () => {
    expect([1, 2, 3].map((y) => OUTLINE.filter((e) => e.year === y).length)).toEqual([10, 10, 7]);
    expect(new Set(OUTLINE.map((e) => e.id)).size).toBe(27);
  });

  it('writes the outline\'s titles as sentences of their own', () => {
    expect(OUTLINE.flatMap((e) => sentenceProblems(e.title, `${e.id} title`, { title: true }))).toEqual([]);
  });

  it('reads the markup', () => {
    expect(parseText('A **prime number** has $2$ factors: $1$ and $p^2$.')).toEqual([
      { t: 'plain', v: 'A ' }, { t: 'term', v: 'prime number' }, { t: 'plain', v: ' has ' }, { t: 'math', m: [{ t: 's', v: '2' }] },
      { t: 'plain', v: ' factors: ' }, { t: 'math', m: [{ t: 's', v: '1' }] }, { t: 'plain', v: ' and ' },
      { t: 'math', m: [{ t: 'v', v: 'p' }, { t: 'sup', b: [{ t: 's', v: '2' }] }] }, { t: 'plain', v: '.' },
    ]);
    expect(parseMath('\\frac{a}{2} - sinA')).toEqual([
      { t: 'frac', n: [{ t: 'v', v: 'a' }], d: [{ t: 's', v: '2' }] }, { t: 's', v: ' − ' }, { t: 'fn', v: 'sin' }, { t: 'v', v: 'A' },
    ]);
    expect(() => parseMath('\\cube{x}')).toThrow('unknown command');
    expect(() => parseText('an $x')).toThrow('unclosed $');
    expect(onlyMath('$2 × 3 = 6$')).toBe(true);
    expect(onlyMath('So $x = 2$.')).toBe(false);
    expect(plain('$x^2 + \\sqrt{9}$')).toBe('x² + √(9)');
  });

  it('allows only plain shapes in a figure', () => {
    expect(figureProblems('<line class="ln" x1="0" y1="0" x2="10" y2="0"/><text class="lbl" x="2" y="4">A</text>')).toEqual([]);
    expect(figureProblems('<script>alert(1)</script>')).toContain('tag <script> is not allowed');
    expect(figureProblems('<rect onclick="x" class="red"/>')).toEqual(['attribute onclick is not allowed', 'class "red" is not allowed']);
    expect(figureProblems('<text class="lbl">60&deg;</text>')).toHaveLength(1);
  });
});

describe.each(FILES.map((f) => [f.chapter.id, f.chapter] as const))('the chapter %s', (id, c) => {
  it(`${id}: belongs to the outline`, () => {
    expect(CHAPTERS.get(id)).toBe(c);
    expect(OUTLINE.some((e) => e.id === id)).toBe(true);
  });

  it(`${id}: has every sentence in both languages, with markup that reads and characters the app can show`, () => {
    expect(chapterProblems(c)).toEqual([]);
  });

  it(`${id}: digs into why — three to six sections, a why box in most, worked examples and questions to check yourself`, () => {
    expect(c.sections.length).toBeGreaterThanOrEqual(3);
    expect(c.sections.length).toBeLessThanOrEqual(6);
    const kinds = c.sections.map((s) => s.blocks.map((b) => b.kind));
    expect(kinds.filter((k) => k.includes('why')).length).toBeGreaterThanOrEqual(c.sections.length - 1);
    expect(kinds.flat().filter((k) => k === 'example').length).toBeGreaterThanOrEqual(2);
    expect(kinds.flat().filter((k) => k === 'check').length).toBeGreaterThanOrEqual(3);
    expect(sentences(c).length).toBeGreaterThanOrEqual(40);
  });

  it(`${id}: lists its key words once each, and marks only those words in the text`, () => {
    expect(c.terms.length).toBeGreaterThanOrEqual(6);
    const keys = c.terms.map(([en]) => plain(en).toLowerCase());
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
    for (const [en, ko] of c.terms) {
      expect(HANGUL.test(ko), en).toBe(true);
      expect(sentenceProblems([en, ko], `${id} term`, { title: true })).toEqual([]);
    }
    const marked = sentences(c).flatMap(([en]) => parseText(en).filter((t) => t.t === 'term').map((t) => (t as { v: string }).v));
    expect(marked.filter((word) => !isTerm(word, keys))).toEqual([]);
  });

  it(`${id}: adapts only what CC BY 4.0 allows, and links the rest`, () => {
    expect(c.sources.length).toBeGreaterThanOrEqual(1);
    for (const s of c.sources) {
      const host = new URL(s.url).host;
      expect(s.url.startsWith('https://'), s.url).toBe(true);
      expect(['im.kendallhunt.com', 'curriculum.illustrativemathematics.org', 'illustrativemathematics.org', 'www.illustrativemathematics.org', 'openstax.org'], s.url).toContain(host);
      if (host === 'openstax.org') expect([s.use, s.licence], s.url).toEqual(['link', 'CC BY-NC-SA 4.0']);
      else expect(s.licence, s.url).toBe('CC BY 4.0');
      expect(s.title.trim().length).toBeGreaterThan(5);
    }
  });
});

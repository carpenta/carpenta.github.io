// The key words a sentence holds, for the Korean slip under it: each chapter term found in the sentence as a whole word
// (or its plural), a longer term taking the place of a shorter one inside it ("prime factor" over "factor").
import { plain } from './math';

export type Term = readonly [en: string, ko: string];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function termsIn(sentence: string, terms: readonly Term[], max = 4): Term[] {
  const text = plain(sentence);
  const found: { term: Term; start: number; end: number }[] = [];
  for (const term of terms) {
    const re = new RegExp(`(^|[^A-Za-z])(${escape(plain(term[0]))}(?:s|es)?)(?![A-Za-z])`, 'i');
    const m = re.exec(text);
    if (m) {
      const start = m.index + m[1].length;
      found.push({ term, start, end: start + m[2].length });
    }
  }
  const inside = (a: (typeof found)[number], b: (typeof found)[number]) => a !== b && b.start <= a.start && a.end <= b.end && b.end - b.start > a.end - a.start;
  return found
    .filter((f) => !found.some((g) => inside(f, g)))
    .sort((a, b) => a.start - b.start)
    .slice(0, max)
    .map((f) => f.term);
}

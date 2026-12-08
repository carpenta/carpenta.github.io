// Every chapter file under chapters/, by id. A file is named NN-id.ts after its place in the outline and exports `chapter`.
import { OUTLINE } from './outline';
import type { Chapter, S } from './types';

const modules = import.meta.glob<{ chapter: Chapter }>('./chapters/*.ts', { eager: true });

export const FILES: readonly { path: string; chapter: Chapter }[] = Object.entries(modules).map(([path, m]) => ({ path, chapter: m.chapter }));

export const CHAPTERS: ReadonlyMap<string, Chapter> = new Map(FILES.map(({ chapter }) => [chapter.id, chapter]));

/** The chapters in the book's order; an outline entry without a file is left out. */
export const ORDERED: readonly Chapter[] = OUTLINE.map((e) => CHAPTERS.get(e.id)).filter((c): c is Chapter => c !== undefined);

/** Every sentence of a chapter, in reading order: the big idea, then each section's title and blocks. */
export function sentences(chapter: Chapter): S[] {
  const out: S[] = [chapter.bigIdea];
  for (const section of chapter.sections) {
    out.push(section.title);
    for (const b of section.blocks) {
      if (b.kind === 'p' || b.kind === 'why' || b.kind === 'list') out.push(...b.s);
      else if (b.kind === 'example') out.push(b.q, ...b.steps);
      else if (b.kind === 'check') out.push(b.q, ...b.a);
      else if (b.kind === 'figure') out.push(b.caption);
    }
  }
  return out;
}

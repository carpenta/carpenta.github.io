// The shape of a chapter. Every English sentence carries its Korean reading, shown only on a long press.
// Text may hold inline math between $…$ (see math.ts) and a key word between **…**.

/** One English sentence and its Korean reading. */
export type S = readonly [en: string, ko: string];

export type Block =
  /** A paragraph: sentences in order. */
  | { kind: 'p'; s: readonly S[] }
  /** Why it works: the principle behind the rule. */
  | { kind: 'why'; s: readonly S[] }
  /** A list of short points. */
  | { kind: 'list'; s: readonly S[] }
  /** Displayed math, one line each, written as math without $…$. */
  | { kind: 'math'; lines: readonly string[] }
  /** A worked example: the problem, then its steps. */
  | { kind: 'example'; q: S; steps: readonly S[] }
  /** Check yourself: a question, its answer hidden until asked for. */
  | { kind: 'check'; q: S; a: readonly S[] }
  /** A drawing: the inside of an <svg viewBox="0 0 w h">, from the shapes and classes figures.ts allows. */
  | { kind: 'figure'; w: number; h: number; svg: string; caption: S };

export interface Section {
  title: S;
  blocks: readonly Block[];
}

/** Where a chapter's material came from. */
export interface Source {
  /** adapted: this chapter's text is adapted from it (allowed by CC BY 4.0). link: further study only; nothing copied. */
  use: 'adapted' | 'link';
  title: string;
  url: string;
  licence: 'CC BY 4.0' | 'CC BY-NC-SA 4.0';
}

export interface Chapter {
  /** The id in outline.ts. */
  id: string;
  /** The question the chapter answers, in one sentence. */
  bigIdea: S;
  sections: readonly Section[];
  /** Key words: English, Korean (the Korean textbook's term). */
  terms: readonly (readonly [en: string, ko: string])[];
  sources: readonly Source[];
}

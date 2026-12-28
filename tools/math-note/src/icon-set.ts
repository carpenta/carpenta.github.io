/**
 * Math Note's icons: one family on a 24-unit grid, drawn in strokes like a pencil line on graph paper (Quiet Note's
 * placeholder mechanism, its own drawings). Each is the inside of an `<svg viewBox="0 0 24 24">`: the build fills
 * index.html's placeholders from here (vite.config.ts) and the scripts draw theirs with icon() (icons.ts).
 *
 * - The outline takes the family's line (`--ic-line`); `.ic-d` marks a detail at the thinner line (`--ic-detail`);
 *   `.ic-s` is a small solid in the icon's own colour.
 * - No colour and no line width in the markup: the stylesheet gives both.
 * No imports, so the build's config and the app share it.
 */

/** Chapters: three squares of graph paper, two filled in, each with its line. */
export const chapters = '<rect x="3.5" y="4" width="4.5" height="4.5" rx=".5"/><rect x="3.5" y="10" width="4.5" height="4.5" rx=".5"/><rect x="3.5" y="16" width="4.5" height="4.5" rx=".5"/><path class="ic-s" d="M4.5 5h2.5v2.5H4.5zM4.5 11h2.5v2.5H4.5z"/><path class="ic-d" d="M11 6.25h9.5M11 12.25h9.5M11 18.25h6.5"/>';
/** Notes: a pencil writing a line. */
export const notes = '<path d="M14.5 4.5l4.5 4.5L9 19H4.5v-4.5z"/><path class="ic-d" d="M12.5 6.5l4.5 4.5M13 20.5h7"/>';
/** Words: two word cards, one behind the other. */
export const words = '<rect x="6.5" y="7.5" width="14" height="12" rx="1.75"/><path d="M3.5 15.5V6a1.75 1.75 0 0 1 1.75-1.75H16"/><path class="ic-d" d="M10 12h7M10 15.5h4.5"/>';
/** Menu: three lines. */
export const menu = '<path d="M4.5 6.75h15M4.5 12h15M4.5 17.25h15"/>';
/** Back. */
export const back = '<path d="M15 5l-7 7 7 7"/>';
/** Forward: the next chapter, a row that opens something. */
export const forward = '<path d="M9 5l7 7-7 7"/>';
/** Close. */
export const close = '<path d="M17.5 6.5l-11 11M6.5 6.5l11 11"/>';
/** Keep a sentence: a bookmark. */
export const keep = '<path d="M7 3.75h10v16.5l-5-3.75-5 3.75z"/>';
/** A note has words: a pencil's tip. */
export const written = '<path d="M14.5 4.5l4.5 4.5L9 19H4.5v-4.5z"/>';
/** Opens outside the app (a source). */
export const external = '<path d="M14 4h6v6M20 4l-8.5 8.5"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>';
/** Save a backup file: down into a tray. */
export const download = '<path d="M12 3.75v11M7.5 10.25 12 14.75l4.5-4.5"/><path d="M4.75 15.5v2.75a2 2 0 0 0 2 2h10.5a2 2 0 0 0 2-2V15.5"/>';
/** Load a backup file: up out of a tray. */
export const upload = '<path d="M12 14.75v-11M7.5 8.25 12 3.75l4.5 4.5"/><path d="M4.75 15.5v2.75a2 2 0 0 0 2 2h10.5a2 2 0 0 0 2-2V15.5"/>';
/** Share: out of a box (the phone's share sheet). */
export const share = '<path d="M8.5 9.25H7.25a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h9.5a2 2 0 0 0 2-2v-7.5a2 2 0 0 0-2-2H15.5"/><path d="M12 14V3.75M8.75 7 12 3.75 15.25 7"/>';
/** Back to the site: a house. */
export const home = '<path d="M3.5 11.25 12 4l8.5 7.25"/><path d="M5.75 9.5v9a2 2 0 0 0 2 2h8.5a2 2 0 0 0 2-2v-9"/><path d="M10 20.5v-4a2 2 0 0 1 4 0v4"/>';
/** Add to the home screen: a phone. */
export const phone = '<rect x="6.5" y="2.75" width="11" height="18.5" rx="2.25"/><path class="ic-d" d="M10.5 18h3"/>';
/** About and sources. */
export const info = '<circle cx="12" cy="12" r="8.25"/><path d="M12 11v5.25"/><circle class="ic-s" cx="12" cy="7.75" r="1.1"/>';

/** Every drawing by the name index.html's placeholders and the scripts use (`data-icon`). */
export const SHAPES = {
  chapters, notes, words, menu, back, forward, close, keep, written, external, download, upload, share, home, phone, info,
} as const;

export type ShapeName = keyof typeof SHAPES;

/** Size roles, each a token in the stylesheet: pill 16, ctl 20, nav 22. */
export const SIZES = ['pill', 'ctl', 'nav'] as const;
export type SizeRole = (typeof SIZES)[number];

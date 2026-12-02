import {
  approach, blank, bunker, chevronDown, chevronLeft, chevronRight, chevronsLeft, chevronsRight, chevronUp, contrast, copy,
  download, driver, hazard, history, mail, minus, ob, plus, putter, share, touch, undo,
} from './icon-set';
import type { Part, Tagged } from './round';

/**
 * Fairway Note icons: one family on a 24px grid, round caps and joins, in currentColor (v14). Since v54 every icon is the
 * app's own drawing from the golf set (icon-set.ts, the user's pick B+): the scripts import only the drawings they draw,
 * so the bundle carries those; index.html's are filled in at build time from the same set (vite.config.ts). An icon
 * names its size role, and the stylesheet gives its size and line from the icon tokens (`--ic-<role>`, `--ic-line`,
 * `--ic-detail`), so neither is written here. The penalty glyphs (v31) take their paints from classes in style.css.
 * Static markup only.
 */
const PATHS = {
  'chevron-up': chevronUp, 'chevron-down': chevronDown, 'chevron-left': chevronLeft, 'chevron-right': chevronRight,
  'chevrons-left': chevronsLeft, 'chevrons-right': chevronsRight,
  plus, minus, share, download, copy, mail, undo, contrast, history,
  driver, approach, putter, ob, hazard, bunker,
  touch, blank,
} as const;

export type IconName = keyof typeof PATHS;

/** An icon's size role (v54): its size and line come from the stylesheet's tokens (`--ic-<role>`, `--ic-line`). */
export type IconSize = 'chip' | 'badge' | 'pill' | 'row' | 'ctl' | 'nav' | 'card' | 'home';

/** One icon in a size role; the stylesheet sizes it and sets its line (2.6 below 16px, the capsules' own). */
export function icon(name: IconName, size: IconSize = 'card', cls = ''): string {
  return `<svg data-icon="${name}" data-size="${size}"${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;
}

/** Each club's icon on the card: beside its name, and beside its count where the names step aside. 상세's 세컨 and
 * 어프로치 (v28) are both iron shots of the middle count, and wear its iron. */
export const CLUB_ICONS: Record<Tagged | Part, string> = { driver: icon('driver'), approach: icon('approach'), second: icon('approach'), short: icon('approach'), putts: icon('putter') };

/** The penalty row (v31): OB, 해저드 and 벙커 as golf objects in the family, at the card's 24px. */
export const PEN_ICONS = {
  ob: icon('ob', 'card'),
  hazard: icon('hazard', 'card'),
  bunker: icon('bunker', 'card'),
} as const;

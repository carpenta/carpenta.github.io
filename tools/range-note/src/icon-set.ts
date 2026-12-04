/**
 * Range Note's icons (v2): Fairway Note's golf set (its v54), the same family on a 24-unit grid in half units, with the
 * drawings this app needs of its own added in that family. Each is the inside of an `<svg viewBox="0 0 24 24">`: the
 * build fills index.html's placeholders from here (vite.config.ts) and the scripts draw theirs with icon() (icons.ts).
 *
 * - The outline takes the family's line (`--ic-line`, 1.75); `.ic-d` marks a detail inside a drawing at the thinner
 *   detail line (`--ic-detail`, 1.2); `.ic-s` is a small solid in the icon's own colour, only where the object is solid.
 * - No colour and no line width in the markup: the stylesheet gives both.
 * No imports, so the build's config and the app share it.
 */

/* ---------- Fairway Note's drawings, as it draws them ---------- */

/** 홈: the clubhouse, a pennant on its roof. */
export const home = '<path d="M3.5 11.25 12 4l8.5 7.25"/><path d="M5.75 9.5v9a2 2 0 0 0 2 2h8.5a2 2 0 0 0 2-2v-9"/><path d="M10 20.5v-4a2 2 0 0 1 4 0v4"/><path class="ic-d" d="M16.5 7.85V2.5"/><path class="ic-s" d="M16.5 2.5l3 1.1-3 1.1z"/>';
/** 지난 연습: a clock turning back, its hand a flagstick. */
export const history = '<path d="M5.23 9.51A8 8 0 1 1 5.23 14.99"/><path d="M4.2 6.69 5.23 9.51 7.83 8.01"/><path d="M12.75 12.25V7m0 5.25 2.75 2"/><path class="ic-s" d="M12.75 7l3.25 1.2-3.25 1.2z"/>';
/** 메뉴: three lines. */
export const menu = '<path d="M4.5 6.75h15M4.5 12h15M4.5 17.25h15"/>';
export const chevronDown = '<path d="M6 9.5l6 6 6-6"/>';
/** 닫기. */
export const close = '<path d="M17.5 6.5l-11 11M6.5 6.5l11 11"/>';
export const plus = '<path d="M12 5v14M5 12h14"/>';
/** 되돌리기: an arrow turning back. */
export const undo = '<path d="M9.75 5.75 6.25 9.25l3.5 3.5"/><path d="M6.25 9.25h7a4.5 4.5 0 0 1 0 9H8"/>';
/** 공유: out of a box (the phone's share sheet). */
export const share = '<path d="M8.5 9.25H7.25a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h9.5a2 2 0 0 0 2-2v-7.5a2 2 0 0 0-2-2H15.5"/><path d="M12 14V3.75M8.75 7 12 3.75 15.25 7"/>';
/** 일지용 복사: two cards, the front one's header solid. */
export const copy = '<rect x="8.25" y="8.25" width="12.25" height="12.25" rx="2.25"/><path class="ic-s" d="M8.25 11.75v-1.25a2.25 2.25 0 0 1 2.25-2.25h7.75a2.25 2.25 0 0 1 2.25 2.25v1.25z"/><path d="M5.25 15.75h-.5a1.5 1.5 0 0 1-1.5-1.5V5a1.5 1.5 0 0 1 1.5-1.5H14a1.5 1.5 0 0 1 1.5 1.5v.5"/>';
/** 고치기: a golf pencil (no eraser), its facet and sharpened cone, its lead, and the line it has just written. */
export const pencil = '<path d="M15.9 3.7 19.3 7.1 8.9 17.5 4.65 18.35 5.5 14.1z"/><path class="ic-d" d="M17.6 5.4 7.2 15.8M5.5 14.1l3.4 3.4"/><path class="ic-s" d="M4.65 18.35 6.14 18.05 4.95 16.86z"/><path d="M10.25 20.25h8.5"/>';
/** The woods and the utility: a driver's head and its crown. */
export const driver = '<path d="M17.2 3 14 11.4"/><path d="M13.6 11c-3.7-.6-8.2.7-9 3.7-.7 2.5 1.2 4.4 4.7 4.6 3.5.2 6.4-1 7-3.1.4-1.6-.7-3.8-2.7-5.2z"/><path class="ic-d" d="M6.6 14.6c2.2-1.5 5.6-1.9 8.1-.9"/>';
/** The irons and the wedges: an iron, its grooves. */
export const approach = '<path d="M16.8 3 15.4 10.4"/><path d="M14.6 9.9l1.8.6c.6 3.2.4 6.4-.6 8.4-.8 1.6-3.5 2.1-8.2 1.6-1.9-.2-2.7-1.6-2-2.9l1-2c.4-.8 1.3-1.2 2.2-1 2.7.5 4.5-.4 5.8-4.7z"/><path class="ic-d" d="M8 16.75h6.75M8.5 18.6h6"/>';
/** 퍼터: the blade, its face insert. */
export const putter = '<path d="M15.4 3 13.8 15.4"/><rect x="4.5" y="15.4" width="14.5" height="4.6" rx="1.8"/><path class="ic-d" d="M7 17.7h9.5"/>';

/* ---------- This app's own, in the same family ---------- */

/** 연습: a ball on a tee, its glint. */
export const tee = '<circle cx="12" cy="8" r="4.5"/><path class="ic-d" d="M9.9 7.1a2.4 2.4 0 0 1 1.9-1.7"/><path d="M8.25 14.5h7.5l-2.5 2.5v3.75h-2.5V17z"/>';
/** 스윙 큐: a card of steps, a solid mark at each. */
export const cue = '<rect x="4.25" y="3.5" width="15.5" height="17" rx="2.25"/><circle class="ic-s" cx="8.5" cy="8.25" r="1.15"/><circle class="ic-s" cx="8.5" cy="12" r="1.15"/><circle class="ic-s" cx="8.5" cy="15.75" r="1.15"/><path class="ic-d" d="M11.25 8.25h5M11.25 12h5M11.25 15.75h3.5"/>';
/** 루틴 (v5): a treadmill's program on its display, the steps as bars of light, one club each. */
export const routine = '<rect x="3.25" y="4.75" width="17.5" height="14.5" rx="2.25"/><rect class="ic-s" x="5.62" y="12.75" width="2.25" height="3.75" rx=".6"/><rect class="ic-s" x="9.12" y="10.25" width="2.25" height="6.25" rx=".6"/><rect class="ic-s" x="12.62" y="8.25" width="2.25" height="8.25" rx=".6"/><rect class="ic-s" x="16.12" y="11.25" width="2.25" height="5.25" rx=".6"/>';
/** 실전 (v10): a flagstick in the cup, its flag flying. */
export const flag = '<path d="M9 20.25V3.75"/><path d="M9 4.25l8.5 3.5L9 11.25"/><ellipse class="ic-d" cx="9" cy="20.25" rx="5" ry="1.5"/>';
/** 템포 (v11): a metronome, its scale, its arm swung over and the weight on it. */
export const tempo = '<path d="M6.75 20.25h10.5L14.5 3.75h-5z"/><path class="ic-d" d="M8.1 16.25h7.8"/><path d="M12 16 16.25 6.5"/><circle class="ic-s" cx="14.85" cy="9.6" r="1.15"/>';
/** 왼쪽: an arrow to the left. */
export const left = '<path d="M19.25 12H5"/><path d="M10.5 6.5 5 12l5.5 5.5"/>';
/** 오른쪽: an arrow to the right. */
export const right = '<path d="M4.75 12H19"/><path d="M13.5 6.5 19 12l-5.5 5.5"/>';
/** 가운데: a target, its ring and its centre. */
export const center = '<circle cx="12" cy="12" r="8.25"/><circle class="ic-d" cx="12" cy="12" r="4.75"/><circle class="ic-s" cx="12" cy="12" r="1.75"/>';
/** 고정: a push pin, its needle. */
export const pin = '<path d="M9 3.75h6l-1 5.75 3.5 3.5h-11L10 9.5z"/><path d="M12 13v7.25"/>';
/** 지우기: a bin, its lid and its ribs. */
export const trash = '<path d="M4.75 6.75h14.5M9.5 6.75V4.25h5v2.5"/><path d="M6.75 6.75l.95 12.4a1.5 1.5 0 0 0 1.5 1.35h5.6a1.5 1.5 0 0 0 1.5-1.35l.95-12.4"/><path class="ic-d" d="M10.25 10.25v6.5M13.75 10.25v6.5"/>';

/** Every drawing by the name index.html's placeholders and the scripts use (`data-icon`). */
export const SHAPES = {
  home, history, menu, 'chevron-down': chevronDown, close, plus, undo, share, copy, pencil, driver, approach, putter,
  tee, cue, routine, flag, tempo, left, right, center, pin, trash,
} as const;

export type ShapeName = keyof typeof SHAPES;

/** Size roles (Fairway Note's), each a token in the stylesheet: pill 16, ctl 20, nav 22, card 24, home 26. */
export const SIZES = ['pill', 'ctl', 'nav', 'card', 'home'] as const;
export type SizeRole = (typeof SIZES)[number];

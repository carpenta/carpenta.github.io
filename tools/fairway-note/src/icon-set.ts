/**
 * Fairway Note's icons (v54): the golf set, the app's own drawings of its objects on a 24-unit grid in half units (the
 * user's pick of three concepts, B+). Each is the inside of an `<svg viewBox="0 0 24 24">`: the build fills index.html's
 * placeholders from here (vite.config.ts) and the scripts draw theirs with icon() (icons.ts), so both draw one set.
 *
 * - The outline takes the family's line (`--ic-line`, 1.75); `.ic-d` marks a detail inside a drawing (a groove, a facet,
 *   a fold, a lip) at the thinner detail line (`--ic-detail`, 1.2), hidden below 16px; `.ic-s` is a small solid in the
 *   icon's own colour, only where the object is solid (a pennant, a pencil's lead, a scorecard's header, a cup).
 * - No colour and no line width in the markup: the stylesheet gives both (the penalty glyphs' paints by class).
 * - Each drawing's shapes sit on the grid's centre within half a unit or so, so it sits centred in its button, tab or tile
 *   (the e2e measures every one within 1px).
 * No imports, so the build's config and the app share it.
 */

/* ---------- The tab bar ---------- */

/** 스코어카드: a scorecard, its hole row over four score columns, a birdie's circle round one score. */
export const scorecard = '<rect x="2.75" y="5" width="18.5" height="14" rx="2.25"/><path class="ic-d" d="M2.75 9.25h18.5M7.375 5v14M12 5v14M16.625 5v14"/><circle cx="14.31" cy="14.1" r="2.5"/>';
/** 기록: a golf pencil (no eraser), its facet and sharpened cone, its lead, and the line it has just written. */
export const pencil = '<path d="M15.9 3.7 19.3 7.1 8.9 17.5 4.65 18.35 5.5 14.1z"/><path class="ic-d" d="M17.6 5.4 7.2 15.8M5.5 14.1l3.4 3.4"/><path class="ic-s" d="M4.65 18.35 6.14 18.05 4.95 16.86z"/><path d="M10.25 20.25h8.5"/>';
/** 지난 라운드: a clock turning back, its hand a flagstick. */
export const history = '<path d="M5.23 9.51A8 8 0 1 1 5.23 14.99"/><path d="M4.2 6.69 5.23 9.51 7.83 8.01"/><path d="M12.75 12.25V7m0 5.25 2.75 2"/><path class="ic-s" d="M12.75 7l3.25 1.2-3.25 1.2z"/>';
/** 메뉴: three lines. */
export const menu = '<path d="M4.5 6.75h15M4.5 12h15M4.5 17.25h15"/>';

/* ---------- 홈 ---------- */

/** 홈: the clubhouse, a pennant on its roof. */
export const home = '<path d="M3.5 11.25 12 4l8.5 7.25"/><path d="M5.75 9.5v9a2 2 0 0 0 2 2h8.5a2 2 0 0 0 2-2v-9"/><path d="M10 20.5v-4a2 2 0 0 1 4 0v4"/><path class="ic-d" d="M16.5 7.85V2.5"/><path class="ic-s" d="M16.5 2.5l3 1.1-3 1.1z"/>';

/* ---------- Arrows and marks: plain, on the same line ---------- */

export const chevronLeft = '<path d="M14.5 6 8.5 12l6 6"/>';
export const chevronRight = '<path d="M9.5 6l6 6-6 6"/>';
export const chevronUp = '<path d="M6 14.5l6-6 6 6"/>';
export const chevronDown = '<path d="M6 9.5l6 6 6-6"/>';
export const chevronsLeft = '<path d="M11.5 7l-5 5 5 5M17.5 7l-5 5 5 5"/>';
export const chevronsRight = '<path d="M6.5 7l5 5-5 5M12.5 7l5 5-5 5"/>';
/** 닫기. */
export const close = '<path d="M17.5 6.5l-11 11M6.5 6.5l11 11"/>';
export const plus = '<path d="M12 5v14M5 12h14"/>';
export const minus = '<path d="M5 12h14"/>';
/** 골프장 검색: a lens with a glint. */
export const search = '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.25 15.25 20.5 20.5"/><path class="ic-d" d="M7.25 10a3.25 3.25 0 0 1 2.75-2.75"/>';
/** 공식 홀 안내 보기 ↗ (a new window). */
export const external = '<path d="M11 6H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-4"/><path d="M12 12l7.5-7.5M14.5 4.5h5v5"/>';
/** Chrome's ⋮ menu in the Android steps (the bundled font has no ⋮). */
export const dots = '<circle class="ic-s" cx="12" cy="5.5" r="1.6"/><circle class="ic-s" cx="12" cy="12" r="1.6"/><circle class="ic-s" cx="12" cy="18.5" r="1.6"/>';
/** 되돌리기: an arrow turning back (v32). */
export const undo = '<path d="M9.75 5.75 6.25 9.25l3.5 3.5"/><path d="M6.25 9.25h7a4.5 4.5 0 0 1 0 9H8"/>';

/* ---------- The menu's tiles ---------- */

/**
 * N번 홀 멀리건: a ball inside an arrow coming round again, clockwise to play it once more, where 지난 라운드's clock
 * turns back. A ring of 7.75 round (12.08, 12.2), open on the right, its head 되돌리기's chevron (arms at 45°) turned 8°
 * in at the upper right; drawn anew in v54 (until then Tabler's rotate-clockwise arc and arrowhead).
 */
export const mulligan = '<path d="M19.66 13.81A7.75 7.75 0 1 1 18.19 7.43"/><path d="M19.09 4.05 18.19 7.43 14.81 6.52"/><circle cx="12.08" cy="12.2" r="3.1"/>';
/** 새 라운드: a new scorecard and a +. */
export const newRound = '<rect x="2.5" y="3.75" width="12.75" height="10.75" rx="2"/><path class="ic-d" d="M2.5 7.5h12.75M6.75 3.75v10.75M11 3.75v10.75"/><path d="M18 13.25v7.5M14.25 17h7.5"/>';
/** 코스 바꾸기: a flagstick in its cup on a green. */
export const flag = '<ellipse cx="12" cy="18.5" rx="8.25" ry="2.75"/><path d="M12 18.5V3.5"/><path class="ic-s" d="M12 3.5l6.75 2.6L12 8.7z"/><ellipse class="ic-s" cx="12" cy="18.5" rx="1.6" ry=".65"/>';
/** 결과 보내기: a paper plane, its fold. */
export const send = '<path d="M20.5 3.5 3.5 10.5l6.75 3.25 3.25 6.75z"/><path class="ic-d" d="M20.5 3.5 10.25 13.75"/>';
/** 백업과 복원, 이미지 저장: down into a tray, its slot. */
export const download = '<path d="M4.5 15v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3"/><path d="M12 3.5v11M8 10.5l4 4 4-4"/><path class="ic-d" d="M8.5 17.25h7"/>';
/** 큰 글씨: 가, large and small. */
export const textSize = '<path d="M2.75 7.25H8.5c0 5-1.6 9.25-5.75 11.75M11.5 4.75v14.5M11.5 11.75h2.25"/><path d="M15 13.25h2.75c0 2.6-.85 4.75-2.9 6M19.75 11.5v7.75M19.75 15.25h1.5"/>';
/** 대비 높게: a circle, half dark (v51). */
export const contrast = '<circle cx="12" cy="12" r="8.25"/><path class="ic-s" d="M12 3.75a8.25 8.25 0 0 1 0 16.5z"/>';
/** 말로 입력: a microphone, its grille. */
export const microphone = '<path d="M9 5.25a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0z"/><path d="M5.5 10.5a6.5 6.5 0 0 0 13 0M12 17v3.5M8.5 20.5h7"/><path class="ic-d" d="M9 7.5h2.25M9 9.75h2.25"/>';
/** 앱 정보, 세는 방법: i in a circle. */
export const info = '<circle cx="12" cy="12" r="8.75"/><path d="M12 11v5.5"/><circle class="ic-s" cx="12" cy="8" r="1.15"/><path class="ic-d" d="M10.25 16.5h3.5"/>';

/* ---------- The round buttons ---------- */

/** 공유: out of a box (the phone's share sheet). */
export const share = '<path d="M8.5 9.25H7.25a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h9.5a2 2 0 0 0 2-2v-7.5a2 2 0 0 0-2-2H15.5"/><path d="M12 14V3.75M8.75 7 12 3.75 15.25 7"/>';
/** 결과 복사: two scorecards, the front one's header solid. */
export const copy = '<rect x="8.25" y="8.25" width="12.25" height="12.25" rx="2.25"/><path class="ic-s" d="M8.25 11.75v-1.25a2.25 2.25 0 0 1 2.25-2.25h7.75a2.25 2.25 0 0 1 2.25 2.25v1.25z"/><path d="M5.25 15.75h-.5a1.5 1.5 0 0 1-1.5-1.5V5a1.5 1.5 0 0 1 1.5-1.5H14a1.5 1.5 0 0 1 1.5 1.5v.5"/>';
/** 이메일로 보내기: an envelope, its folds. */
export const mail = '<rect x="3.25" y="5.25" width="17.5" height="13.5" rx="2.25"/><path d="M3.75 6.5 12 12.75l8.25-6.25"/><path class="ic-d" d="M3.75 17.5l6.25-5.5M20.25 17.5l-6.25-5.5"/>';

/* ---------- The golf glyphs (v14, v31) ---------- */

/** 드라이버: the head and its crown. */
export const driver = '<path d="M17.2 3 14 11.4"/><path d="M13.6 11c-3.7-.6-8.2.7-9 3.7-.7 2.5 1.2 4.4 4.7 4.6 3.5.2 6.4-1 7-3.1.4-1.6-.7-3.8-2.7-5.2z"/><path class="ic-d" d="M6.6 14.6c2.2-1.5 5.6-1.9 8.1-.9"/>';
/** 그린까지 (and 세컨, 어프로치): an iron, its grooves. */
export const approach = '<path d="M16.8 3 15.4 10.4"/><path d="M14.6 9.9l1.8.6c.6 3.2.4 6.4-.6 8.4-.8 1.6-3.5 2.1-8.2 1.6-1.9-.2-2.7-1.6-2-2.9l1-2c.4-.8 1.3-1.2 2.2-1 2.7.5 4.5-.4 5.8-4.7z"/><path class="ic-d" d="M8 16.75h6.75M8.5 18.6h6"/>';
/** 퍼터: the blade, its face insert. */
export const putter = '<path d="M15.4 3 13.8 15.4"/><rect x="4.5" y="15.4" width="14.5" height="4.6" rx="1.8"/><path class="ic-d" d="M7 17.7h9.5"/>';
/**
 * OB: a white stake, its top pointed and its shaded side inside the line (white alone was an empty outline on its
 * button), on a mound of grass with two tufts.
 */
export const ob = '<path class="ic-grass" d="M4.5 20.5c2.6-1.8 12.4-1.8 15 0"/><path class="ic-grass ic-d" d="M6.75 19.55l-.5-1.4M17.25 19.55l.5-1.4"/><path class="stake-ob" d="M9 5.25 12 3l3 2.25V19H9z"/><path class="stake-ob-side" d="M12 4.1l2.125 1.6v12.425H12z"/>';
/** 해저드: the same stake in red, at the water's edge, two ripples. */
export const hazard = '<path class="ic-water" d="M3.5 20.25c1.4-1 2.8-1 4.2 0s2.8 1 4.3 0 2.8-1 4.3 0 2.8 1 4.2 0"/><path class="ic-water ic-d" d="M7.25 22.4c1.2-.7 2.4-.7 3.6 0s2.4.7 3.6 0"/><path class="stake-hazard" d="M9 5.25 12 3l3 2.25V19H9z"/><path class="stake-hazard-side" d="M12 4.1l2.125 1.6v12.425H12z"/>';
/** 벙커: a bean of sand seen from above, its lip on the far side; nothing on it (grains read as a cookie, a ball as an eye). */
export const bunker = '<path class="ic-sand" d="M3.6 13.6c-.4-3 1.6-5.6 4.4-5.6 2 0 2.9 1.4 4.6 1.4s2.6-1.9 4.9-1.9c2.4 0 3.6 1.8 3.3 4.4-.4 3.6-4 5.6-8.6 5.6-4.3 0-8.3-1.2-8.6-3.9z"/><path class="ic-lip ic-d" d="M5.4 12.3c.3-1.7 1.4-2.9 2.9-2.9 1.6 0 2.5 1.2 4.4 1.2M15.2 9.7c.8-.6 1.6-.9 2.5-.9"/>';

/* ---------- Other drawings ---------- */

/** The long-press coach mark's touch point: a fingertip's dot and its ring. */
export const touch = '<circle class="ic-s" cx="12" cy="12" r="3.75"/><circle class="ic-d" cx="12" cy="12" r="8.5" opacity=".6"/>';
/** 라운드 마치기's blank hole: an empty scorecard cell, dashed, a dash in it. */
export const blank = '<rect x="4.5" y="4.5" width="15" height="15" rx="3" stroke-dasharray="3 2.6"/><path class="ic-d" d="M9.5 12h5"/>';

/** Every drawing by the name index.html's placeholders and the scripts use (`data-icon`). */
export const SHAPES = {
  scorecard, pencil, history, menu, home,
  'chevron-left': chevronLeft, 'chevron-right': chevronRight, 'chevron-up': chevronUp, 'chevron-down': chevronDown,
  'chevrons-left': chevronsLeft, 'chevrons-right': chevronsRight,
  close, plus, minus, search, external, dots, undo,
  mulligan, 'new-round': newRound, flag, send, download, 'text-size': textSize, contrast, microphone, info,
  share, copy, mail,
  driver, approach, putter, ob, hazard, bunker,
  touch, blank,
} as const;

export type ShapeName = keyof typeof SHAPES;

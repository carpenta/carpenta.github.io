/**
 * Quiet Note's icons: one family on a 24-unit grid, drawn in strokes like a pen line in the margin (Range Note's
 * placeholder mechanism, its own drawings). Each is the inside of an `<svg viewBox="0 0 24 24">`: the build fills
 * index.html's placeholders from here (vite.config.ts) and the scripts draw theirs with icon() (icons.ts).
 *
 * - The outline takes the family's line (`--ic-line`); `.ic-d` marks a detail at the thinner line (`--ic-detail`);
 *   `.ic-s` is a small solid in the icon's own colour.
 * - No colour and no line width in the markup: the stylesheet gives both.
 * No imports, so the build's config and the app share it.
 */

/** 오늘: a page with its lines. */
export const today = '<path d="M6 3h9l3 3v15H6z"/><path class="ic-d" d="M9 10h6M9 14h6M9 18h3"/>';
/** 이번 주: a calendar, two days marked. */
export const week = '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle class="ic-s" cx="8.5" cy="14.75" r="1.2"/><circle class="ic-s" cx="12.5" cy="14.75" r="1.2"/>';
/** 기도: a list, two lines ticked and one still open. */
export const prayer = '<path d="M10 6h10M10 12h10M10 18h10"/><path class="ic-d" d="M4 6l1.25 1.25L7.5 5M4 12l1.25 1.25L7.5 11"/><circle class="ic-s" cx="5.5" cy="18" r="1.1"/>';
/** 메뉴: three lines. */
export const menu = '<path d="M4.5 6.75h15M4.5 12h15M4.5 17.25h15"/>';
/** 돌아가기. */
export const back = '<path d="M15 5l-7 7 7 7"/>';
/** A row that opens something. */
export const forward = '<path d="M9 5l7 7-7 7"/>';
/** 닫기. */
export const close = '<path d="M17.5 6.5l-11 11M6.5 6.5l11 11"/>';
export const plus = '<path d="M12 5v14M5 12h14"/>';
/** [[ ]] 링크: two links of a chain. */
export const link = '<path d="M10.5 13.5a4 4 0 0 0 5.66 0l2.83-2.83a4 4 0 0 0-5.66-5.66l-1.06 1.06"/><path d="M13.5 10.5a4 4 0 0 0-5.66 0l-2.83 2.83a4 4 0 0 0 5.66 5.66l1.06-1.06"/>';
/** 장절 and 본문: an open book. */
export const book = '<path d="M12 6.75C10 5.25 7 4.75 3.5 5.25v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5v-13C17 4.75 14 5.25 12 6.75z"/><path class="ic-d" d="M12 6.75v13"/>';
/** Opens outside the app (공회 성경). */
export const external = '<path d="M14 4h6v6M20 4l-8.5 8.5"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>';
/** 파일로 저장 and 내보내기: down into a tray. */
export const download = '<path d="M12 3.75v11M7.5 10.25 12 14.75l4.5-4.5"/><path d="M4.75 15.5v2.75a2 2 0 0 0 2 2h10.5a2 2 0 0 0 2-2V15.5"/>';
/** 불러오기: up out of a tray. */
export const upload = '<path d="M12 14.75v-11M7.5 8.25 12 3.75l4.5 4.5"/><path d="M4.75 15.5v2.75a2 2 0 0 0 2 2h10.5a2 2 0 0 0 2-2V15.5"/>';
/** 공유: out of a box (the phone's share sheet). */
export const share = '<path d="M8.5 9.25H7.25a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h9.5a2 2 0 0 0 2-2v-7.5a2 2 0 0 0-2-2H15.5"/><path d="M12 14V3.75M8.75 7 12 3.75 15.25 7"/>';
/** 사이트로: a house. */
export const home = '<path d="M3.5 11.25 12 4l8.5 7.25"/><path d="M5.75 9.5v9a2 2 0 0 0 2 2h8.5a2 2 0 0 0 2-2v-9"/><path d="M10 20.5v-4a2 2 0 0 1 4 0v4"/>';
/** 홈 화면에 추가: a phone. */
export const phone = '<rect x="6.5" y="2.75" width="11" height="18.5" rx="2.25"/><path class="ic-d" d="M10.5 18h3"/>';
/** 앱 정보. */
export const info = '<circle cx="12" cy="12" r="8.25"/><path d="M12 11v5.25"/><circle class="ic-s" cx="12" cy="7.75" r="1.1"/>';

/** Every drawing by the name index.html's placeholders and the scripts use (`data-icon`). */
export const SHAPES = {
  today, week, prayer, menu, back, forward, close, plus, link, book, external, download, upload, share, home, phone, info,
} as const;

export type ShapeName = keyof typeof SHAPES;

/** Size roles, each a token in the stylesheet: pill 16, ctl 20, nav 22. */
export const SIZES = ['pill', 'ctl', 'nav'] as const;
export type SizeRole = (typeof SIZES)[number];

// The app's own icons: one family on a 24-unit grid, drawn as outlines in currentColor (Fairway Note v54's rule: no
// vendored icon set). No imports, so vite.config.ts fills index.html's placeholders with the same drawings icons.ts
// makes at runtime.
export const SHAPES = {
  home: '<path d="M4 11 12 4.5l8 6.5"/><path d="M6.5 9.5V19.5h11V9.5"/><path d="M10 19.5v-5h4v5"/>',
  more: '<circle cx="12" cy="5.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r="1.5" fill="currentColor" stroke="none"/>',
  undo: '<path d="M8.5 6.5 4 11l4.5 4.5"/><path d="M4 11h10a5 5 0 0 1 0 10h-3"/>',
  left: '<path d="M19.5 12h-15"/><path d="M10 6.5 4.5 12l5.5 5.5"/>',
  right: '<path d="M4.5 12h15"/><path d="M14 6.5l5.5 5.5-5.5 5.5"/>',
  center: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/>',
  down: '<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6A1.5 1.5 0 0 0 14 4.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
  share: '<path d="M12 14.5V4"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M6 12v6.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V12"/>',
  trash: '<path d="M4.5 7h15"/><path d="M9.5 7V4.5h5V7"/><path d="M6.5 7l1 12.5h9l1-12.5"/>',
  pin: '<path d="M9 4.5h6l-1 5.5 3.5 3.5h-11L10 10z"/><path d="M12 13.5v6.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4.5 19.5h4l10-10-4-4-10 10z"/><path d="m13 7 4 4"/>',
  // The tab bar: a ball on a tee (연습), a calendar (지난 연습) and a flag on a green (스윙 큐).
  tee: '<circle cx="12" cy="8.5" r="4.5"/><path d="M9 14.5h6l-1.8 2.2V20.5h-2.4v-3.8z"/>',
  calendar: '<rect x="4.5" y="5.5" width="15" height="14" rx="2"/><path d="M4.5 10h15M9 3.5v4M15 3.5v4"/>',
  flag: '<path d="M7 20.5V4"/><path d="M7 4.5h10l-2.5 3.5L17 11.5H7"/><path d="M4 20.5h10"/>',
} as const;

export type ShapeName = keyof typeof SHAPES;

/** Size roles, their pixel size and line come from the stylesheet (svg[data-size]). */
export const SIZES = ['s', 'm', 'l'] as const;
export type SizeRole = (typeof SIZES)[number];

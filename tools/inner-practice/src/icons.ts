// Line icons on a 24 grid, this app's own drawings.
const SHAPES = {
  // The sun over a dune.
  today: '<path d="M3 18.5c3.2-2.6 6.4-2.6 9.400-.9 3 1.700 6 1.700 8.600 0"/><path d="M7.500 13.500a4.500 4.500 0 0 1 9 0"/><path d="M12 4.500v1.800M4.900 7.900l1.300 1.200M19.100 7.900l-1.300 1.200"/>',
  week: '<path d="M12 6.700C10.200 5.400 7.700 5 4 5v12.800c3.700 0 6.200.5 8 1.700 1.800-1.200 4.300-1.700 8-1.700V5c-3.700 0-6.200.4-8 1.700z"/><path d="M12 6.700v12.600"/>',
  log: '<path d="M5 6.500h14M5 12h14M5 17.500h8.500"/>',
  close: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>',
  back: '<path d="M14.500 5.500L8 12l6.500 6.500"/>',
  more: '<path d="M4 8h9M18.500 8H20M4 16h1.500M11 16h9"/><circle cx="15.800" cy="8" r="2.500"/><circle cx="8.300" cy="16" r="2.500"/>',
  next: '<path d="M9.500 5.500L16 12l-6.500 6.500"/>',
  go: '<path d="M5 12h13.500M12.500 6l6 6-6 6"/>',
  check: '<path d="M5.500 12.500l4.200 4.200 8.800-9.400"/>',
} as const;

export const icon = (name: keyof typeof SHAPES): string =>
  `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SHAPES[name]}</svg>`;

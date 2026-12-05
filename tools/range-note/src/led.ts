// The tee-up machine's display (v14): a count in seven-segment digits, as the machine at a 인도어 연습장 bay shows its
// balls. Every segment is drawn and the unlit ones stay dark, so the digits hold their places as a count grows. Built
// from nodes (no HTML strings) and hidden from assistive technology: the count's words are on its button.

const NS = 'http://www.w3.org/2000/svg';

/** The segments each character lights: a top, b upper right, c lower right, d bottom, e lower left, f upper left, g middle. */
export const SEGMENTS: Readonly<Record<string, string>> = {
  '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg', '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg',
  ' ': '', '-': 'g',
};

// One digit on a 40×72 grid, its segments 7 wide with 1.6 between them; the viewBox leaves room for the lean.
const W = 40;
const H = 72;
const T = 7;
const M = 4;
const GAP = 1.6;
const HALF = T / 2;
const LEFT = M + HALF;
const RIGHT = W - M - HALF;
const TOP = M + HALF;
const MIDDLE = H / 2;
const BOTTOM = H - M - HALF;
const across = (x1: number, x2: number, y: number) => `${x1},${y} ${x1 + HALF},${y - HALF} ${x2 - HALF},${y - HALF} ${x2},${y} ${x2 - HALF},${y + HALF} ${x1 + HALF},${y + HALF}`;
const down = (x: number, y1: number, y2: number) => `${x},${y1} ${x + HALF},${y1 + HALF} ${x + HALF},${y2 - HALF} ${x},${y2} ${x - HALF},${y2 - HALF} ${x - HALF},${y1 + HALF}`;
const POINTS: Readonly<Record<string, string>> = {
  a: across(LEFT + GAP, RIGHT - GAP, TOP),
  b: down(RIGHT, TOP + GAP, MIDDLE - GAP),
  c: down(RIGHT, MIDDLE + GAP, BOTTOM - GAP),
  d: across(LEFT + GAP, RIGHT - GAP, BOTTOM),
  e: down(LEFT, MIDDLE + GAP, BOTTOM - GAP),
  f: down(LEFT, TOP + GAP, MIDDLE - GAP),
  g: across(LEFT + GAP, RIGHT - GAP, MIDDLE),
};

/** A whole count as the display shows it: right-aligned in `places`, blanks before it; a longer count shows whole. */
export function ledText(value: number, places: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(places, ' ');
}

function digit(ch: string): SVGSVGElement {
  const lit = SEGMENTS[ch] ?? '';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W + 4} ${H}`);
  svg.setAttribute('aria-hidden', 'true');
  const lean = document.createElementNS(NS, 'g');
  // Leaned like the machine's digits: the foot 7.6 left of the head, the whole moved right to keep it in view.
  lean.setAttribute('transform', 'translate(8 0) skewX(-6)');
  for (const name of 'abcdefg') {
    const segment = document.createElementNS(NS, 'polygon');
    segment.setAttribute('points', POINTS[name]);
    segment.setAttribute('class', lit.includes(name) ? 'on' : 'off');
    lean.append(segment);
  }
  svg.append(lean);
  return svg;
}

/** Draws `text` (digits, blanks, '-') into `host`; leaves the drawing as it is when the text has not changed. */
export function drawLed(host: Element, text: string): void {
  if (host.getAttribute('data-led') === text) return;
  host.setAttribute('data-led', text);
  host.replaceChildren(...[...text].map(digit));
}

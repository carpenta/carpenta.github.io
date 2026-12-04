/**
 * The painted range (v2, after Fairway Note's painted hole, its v39), seen from above with its far end at the top.
 *
 * - The ground (`#ground`), under every screen: turf mown in stripes across the range, mottled and grained, a tree line
 *   at the far end, shaded towards the top and the edges so white words over it keep their contrast. Texture only:
 *   nothing crisp for a panel to slice through.
 * - The targets (`#marks`), only where the range lies open, a session's 연습, in the strip above the day's ring: greens
 *   in their fringes, flags and distance boards, each whole in the strip. A crisp board or flag peeking between a title
 *   and a card, or under a panel's edge, read as a badge of the page's own (v2's first looks and its critique); mats,
 *   side nets and loose balls read as a second tab bar, a double border and dust, and went.
 *
 * Loaded on demand (main.ts imports it after the first render), so the page shows at once. Numbers only: nothing is
 * fetched or stored, and one seed paints the same range on every visit.
 */

type Ctx = CanvasRenderingContext2D;

/** mulberry32: a small seeded generator, so the range is the same every time. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Target {
  /** Metres from the mats, on its board. */
  distance: number;
  /** The green's centre and radius, in CSS pixels. */
  x: number;
  y: number;
  r: number;
}

/** The open strip on a session's 연습: from under the top bar to the day's pill, in CSS pixels from the top. */
export interface Strip {
  top: number;
  bottom: number;
}

/** The range left open above the day's ring on 연습, for a screen this tall: 8px on a short phone, up to 132px. */
export const openHeight = (height: number): number => Math.min(132, Math.max(8, height - 690));

const SQUASH = 0.74;
const stick = (t: Target) => Math.max(16, t.r * 0.9);
const boardAt = (t: Target) => ({ x: t.x - t.r * 1.05, y: t.y + t.r * 0.95 });

/** How far a target reaches up (its flag) and down (its fringe's shade, its board's shade). */
function extent(t: Target): Strip {
  return { top: t.y - stick(t), bottom: Math.max(t.y + t.r * 1.16 * SQUASH + 3, boardAt(t).y + 10) };
}

/**
 * The targets standing in the open strip: on a tall phone the 200, small and high on the right, and the 150, larger and
 * lower on the left; on a shorter strip the 200 alone; none where even it would not stand whole and at a readable size.
 * Each is whole in the strip, its flag and its board 4px clear of the edges.
 */
export function stripTargets(width: number, strip: Strip): Target[] {
  const h = strip.bottom - strip.top;
  const unit = Math.min(width, 520);
  const far: Target = { distance: 200, x: 0.66 * width, y: strip.top + 0.34 * h, r: Math.min(0.055 * unit, 0.17 * h) };
  const near: Target = { distance: 150, x: 0.3 * width, y: strip.top + 0.62 * h, r: Math.min(0.07 * unit, 0.21 * h) };
  return (h >= 110 ? [far, near] : [far]).filter((t) => t.r >= 9 && extent(t).top >= strip.top + 4 && extent(t).bottom <= strip.bottom - 4);
}

const C = {
  trees: '#0d1f15',
  crowns: '#14301f',
  turfTop: '#24492c',
  turfBottom: '#305f37',
  stripeLight: 'rgb(195 213 90 / .075)',
  stripeDark: 'rgb(4 14 8 / .12)',
  mottleLight: [150, 190, 90],
  mottleDark: [0, 10, 4],
  fringe: '#3c7637',
  green: '#4f8c40',
  greenLight: '#62a04d',
  flag: '#eeeae0',
  stick: '#f4f7f0',
  cup: '#0b1a11',
  board: '#f4f7f0',
  boardInk: '#142b20',
};

/** A soft, round, slightly uneven outline: a green or its fringe. */
function blob(ctx: Ctx, x: number, y: number, r: number, phase: number): void {
  ctx.beginPath();
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const k = 1 + 0.07 * Math.sin(2 * a + phase) + 0.04 * Math.sin(3 * a + phase * 1.7);
    const px = x + Math.cos(a) * r * k;
    const py = y + Math.sin(a) * r * k * SQUASH;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/** A tile of grain: light and dark specks, laid over the turf as a pattern. */
function grain(random: () => number, ratio: number): HTMLCanvasElement {
  const tile = document.createElement('canvas');
  tile.width = Math.round(128 * ratio);
  tile.height = Math.round(128 * ratio);
  const g = tile.getContext('2d')!;
  for (let i = 0; i < 2800 * ratio; i++) {
    const light = random() < 0.45;
    g.fillStyle = light ? `rgb(214 232 170 / ${0.03 + random() * 0.08})` : `rgb(0 0 0 / ${0.05 + random() * 0.1})`;
    g.fillRect(Math.floor(random() * tile.width), Math.floor(random() * tile.height), ratio, ratio * (1 + Math.round(random())));
  }
  return tile;
}

/** The tree line's lower edge at x: a few waves of different lengths. */
const treeEdge = (x: number, width: number, height: number) =>
  height * 0.062 + height * 0.011 * Math.sin((x / width) * Math.PI * 6 + 1.3) + height * 0.007 * Math.sin((x / width) * Math.PI * 14 + 0.4) + height * 0.004 * Math.sin((x / width) * Math.PI * 27 + 2.1);

function treeLine(ctx: Ctx, width: number, height: number, drop: number, shift: number, colour: string): void {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let x = 0; x <= width; x += 4) ctx.lineTo(x, treeEdge(x + shift, width, height) + drop);
  ctx.lineTo(width, 0);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
}

function board(ctx: Ctx, text: string, x: number, y: number): void {
  ctx.font = '800 11px Pretendard, -apple-system, "Apple SD Gothic Neo", sans-serif';
  const w = Math.ceil(ctx.measureText(text).width) + 12;
  const h = 17;
  ctx.fillStyle = 'rgb(0 0 0 / .3)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2 + 1.5, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = C.board;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = C.boardInk;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
}

/** A green in its fringe with its shade, the cup, the flag standing from it, and its board. */
function target(ctx: Ctx, t: Target, phase: number): void {
  ctx.fillStyle = 'rgb(0 0 0 / .18)';
  blob(ctx, t.x + 1.5, t.y + 3, t.r * 1.16, phase);
  ctx.fill();
  ctx.fillStyle = C.fringe;
  blob(ctx, t.x, t.y, t.r * 1.16, phase);
  ctx.fill();
  const lit = ctx.createRadialGradient(t.x - t.r * 0.3, t.y - t.r * 0.35, t.r * 0.1, t.x, t.y, t.r * 1.1);
  lit.addColorStop(0, C.greenLight);
  lit.addColorStop(1, C.green);
  ctx.fillStyle = lit;
  blob(ctx, t.x, t.y, t.r, phase);
  ctx.fill();
  ctx.fillStyle = C.cup;
  ctx.beginPath();
  ctx.ellipse(t.x, t.y, 2.2, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  const s = stick(t);
  ctx.strokeStyle = C.stick;
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(t.x, t.y);
  ctx.lineTo(t.x, t.y - s + 1);
  ctx.stroke();
  ctx.fillStyle = C.flag;
  ctx.beginPath();
  ctx.moveTo(t.x + 0.6, t.y - s + 1);
  ctx.lineTo(t.x + 0.6 + s * 0.5, t.y - s + 1 + s * 0.17);
  ctx.lineTo(t.x + 0.6, t.y - s + 1 + s * 0.34);
  ctx.closePath();
  ctx.fill();
  board(ctx, String(t.distance), boardAt(t).x, boardAt(t).y);
}

function sized(canvas: HTMLCanvasElement, width: number, height: number, ratio: number): Ctx {
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return ctx;
}

/** Paints the ground onto `canvas` for a screen of `width` × `height` CSS pixels at `ratio` device pixels each. */
export function paintRange(canvas: HTMLCanvasElement, width: number, height: number, ratio: number): void {
  const ctx = sized(canvas, width, height, ratio);
  const random = seeded(20261204);

  const turf = ctx.createLinearGradient(0, 0, 0, height);
  turf.addColorStop(0, C.turfTop);
  turf.addColorStop(1, C.turfBottom);
  ctx.fillStyle = turf;
  ctx.fillRect(0, 0, width, height);

  // Mottled turf: soft patches of lighter and darker grass, as a range's turf is never one green.
  for (let i = 0; i < 48; i++) {
    const x = random() * width;
    const y = random() * height;
    const r = 30 + random() * 90;
    const [cr, cg, cb] = random() < 0.5 ? C.mottleLight : C.mottleDark;
    const alpha = random() < 0.5 ? 0.07 : 0.12;
    const patch = ctx.createRadialGradient(x, y, 0, x, y, r);
    patch.addColorStop(0, `rgb(${cr} ${cg} ${cb} / ${alpha})`);
    patch.addColorStop(1, `rgb(${cr} ${cg} ${cb} / 0)`);
    ctx.fillStyle = patch;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Mown stripes across the range.
  const stripe = Math.max(26, height * 0.05);
  for (let y = height * 0.04, k = 0; y < height; y += stripe, k++) {
    ctx.fillStyle = k % 2 ? C.stripeDark : C.stripeLight;
    ctx.fillRect(0, y, width, stripe);
  }

  // The tree line at the far end, with its shade on the grass and lighter crowns along it.
  treeLine(ctx, width, height, 7, 0, 'rgb(0 0 0 / .22)');
  treeLine(ctx, width, height, 0, 0, C.trees);
  ctx.save();
  ctx.globalAlpha = 0.9;
  treeLine(ctx, width, height, -height * 0.016, width * 0.13, C.crowns);
  ctx.restore();

  // Grain over everything painted so far.
  const pattern = ctx.createPattern(grain(random, ratio), 'repeat')!;
  pattern.setTransform(new DOMMatrix().scale(1 / ratio));
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, width, height);

  // Shade: the top darker for the words in the bar, the edges a little.
  const top = ctx.createLinearGradient(0, 0, 0, height * 0.2);
  top.addColorStop(0, 'rgb(5 13 8 / .6)');
  top.addColorStop(1, 'rgb(5 13 8 / 0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, width, height * 0.2);
  const edge = ctx.createRadialGradient(width / 2, height * 0.42, Math.min(width, height) * 0.25, width / 2, height * 0.42, Math.max(width, height) * 0.75);
  edge.addColorStop(0, 'rgb(4 12 8 / 0)');
  edge.addColorStop(1, 'rgb(4 12 8 / .5)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, width, height);
}

/** Paints the targets standing in the open strip onto `canvas` (clear elsewhere), over the ground. */
export function paintMarks(canvas: HTMLCanvasElement, width: number, height: number, ratio: number, strip: Strip): void {
  const ctx = sized(canvas, width, height, ratio);
  stripTargets(width, strip).forEach((t, i) => target(ctx, t, i + 1));
}

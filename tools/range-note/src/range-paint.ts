/**
 * The painted range (v4: the view from a 인도어 연습장's bay, after Fairway Note's painted hole, its v39).
 *
 * - The ground (`#ground`), under every screen: the sky, deep at the top for the bar's words and paler toward the
 *   horizon, a few soft clouds; the far net on its poles over the lower sky, a low line of trees behind it; and the
 *   field below, mown in stripes that widen toward the bay, mottled and grained. The horizon lies across the open
 *   strip above the day's ring, so on a tall phone the sky shows there; on a short one it shows behind the bar alone.
 * - The targets (`#marks`), only where the range lies open, a session's 연습: greens seen from the bay, flags and
 *   distance boards, each whole in the strip's field. A crisp board peeking between a title and a card read as the
 *   page's own badge (v2), so they never stand where a panel could cut them.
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
  /** Metres from the bay, on its board. */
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

/** The range left open above the day's ring on 연습, for a screen this tall: 8px on a short phone, up to 156px (v4: 132). */
export const openHeight = (height: number): number => Math.min(156, Math.max(8, height - 670));

/** The horizon: across the middle of the open strip, the sky above it and the targets' field below. */
export const horizonY = (strip: Strip): number => Math.round(strip.top + (strip.bottom - strip.top) * 0.5);

/** A green seen from the bay, flattened by distance. */
const SQUASH = 0.42;
/** A distance board's width: room for three digits. */
const BOARD_W = 34;
const stick = (t: Target) => Math.max(12, t.r * 0.9);
/** A target's board: beside its green on the left, on the green's middle line. */
const boardAt = (t: Target) => ({ x: t.x - t.r * 1.16 - 4 - BOARD_W / 2, y: t.y });

/** How far a target reaches: its flag up, its green's shade and its board down, its board left, its flag's cloth right. */
export function targetExtent(t: Target): { top: number; bottom: number; left: number; right: number } {
  const board = boardAt(t);
  return {
    top: Math.min(t.y - stick(t), board.y - 8.5),
    bottom: Math.max(t.y + t.r * 1.16 * SQUASH + 3, board.y + 10),
    left: board.x - BOARD_W / 2,
    right: Math.max(t.x + t.r * 1.16, t.x + 0.6 + stick(t) * 0.5),
  };
}

/**
 * The targets standing in the open strip's field, below the horizon: on a tall phone the 200, small and high on the
 * right, and the 150, larger and lower on the left; on a shorter strip the 200 alone; none where even it would not
 * stand whole, 4px clear of the strip and the screen, at a readable size.
 */
export function stripTargets(width: number, strip: Strip): Target[] {
  const horizon = horizonY(strip);
  const band = strip.bottom - horizon;
  const unit = Math.min(width, 520);
  const far: Target = { distance: 200, x: 0.64 * width, y: horizon + 0.3 * band, r: Math.min(0.05 * unit, 0.24 * band) };
  const near: Target = { distance: 150, x: 0.3 * width, y: horizon + 0.66 * band, r: Math.min(0.068 * unit, 0.34 * band) };
  const whole = (t: Target) => {
    const e = targetExtent(t);
    return t.r >= 8 && e.top >= strip.top + 4 && e.bottom <= strip.bottom - 4 && e.left >= 4 && e.right <= width - 4;
  };
  return (band >= 56 ? [far, near] : [far]).filter(whole);
}

const C = {
  skyTop: '#10263f',
  skyMid: '#2c5f8c',
  skyLow: '#a3c6dc',
  trees: '#183626',
  fieldFar: '#6d9b63',
  fieldMid: '#41774a',
  fieldNear: '#244d2d',
  stripeLight: 'rgb(195 213 90 / .08)',
  stripeDark: 'rgb(4 14 8 / .13)',
  mottleLight: [150, 190, 90],
  mottleDark: [0, 10, 4],
  net: 'rgb(16 30 26 / .17)',
  netRope: 'rgb(14 26 22 / .5)',
  pole: 'rgb(16 26 24 / .6)',
  fringe: '#3c7637',
  green: '#4f8c40',
  greenLight: '#62a04d',
  flag: '#eeeae0',
  stick: '#f4f7f0',
  cup: '#0b1a11',
  board: '#f4f7f0',
  boardInk: '#142b20',
};

/** A soft, round, slightly uneven outline, flattened by distance: a green or its fringe. */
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

/** A tile of grain: light and dark specks, laid over the field as a pattern. */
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

/** Soft clouds in the open sky, on its right half, between `top` and `bottom`. */
function clouds(ctx: Ctx, random: () => number, width: number, top: number, bottom: number): void {
  if (bottom - top < 16) return;
  for (let i = 0; i < 3; i++) {
    const x = width * (0.5 + random() * 0.42);
    const y = top + (bottom - top) * (0.25 + random() * 0.5);
    const r = 34 + random() * 46;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.3);
    const puff = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    puff.addColorStop(0, 'rgb(255 255 255 / .34)');
    puff.addColorStop(1, 'rgb(255 255 255 / 0)');
    ctx.fillStyle = puff;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** The far net over the lower sky: a fine mesh, its top rope and its poles; a low line of trees behind it. */
function farNet(ctx: Ctx, width: number, horizon: number, strip: Strip): void {
  const top = horizon - Math.max(14, (horizon - strip.top) * 0.42);
  ctx.fillStyle = C.trees;
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  for (let x = 0; x <= width; x += 6) ctx.lineTo(x, horizon - 4 - 3 * (1 + Math.sin(x / 23) * Math.cos(x / 41)));
  ctx.lineTo(width, horizon);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, top, width, horizon - top);
  ctx.clip();
  ctx.strokeStyle = C.net;
  ctx.lineWidth = 0.6;
  const h = horizon - top;
  for (let x = -h; x < width + h; x += 4) {
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x + h, horizon);
    ctx.moveTo(x, horizon);
    ctx.lineTo(x + h, top);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = C.netRope;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, top);
  ctx.lineTo(width, top);
  ctx.stroke();
  ctx.strokeStyle = C.pole;
  ctx.lineWidth = 1.4;
  for (let x = width * 0.07; x < width; x += width / 5.4) {
    ctx.beginPath();
    ctx.moveTo(x, top - 6);
    ctx.lineTo(x, horizon);
    ctx.stroke();
  }
}

function board(ctx: Ctx, text: string, x: number, y: number): void {
  ctx.font = '800 11px Pretendard, -apple-system, "Apple SD Gothic Neo", sans-serif';
  const w = Math.min(BOARD_W, Math.ceil(ctx.measureText(text).width) + 12);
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

/** A green seen from the bay in its fringe with its shade, the cup, the flag standing from it, and its board. */
function target(ctx: Ctx, t: Target, phase: number): void {
  ctx.fillStyle = 'rgb(0 0 0 / .18)';
  blob(ctx, t.x + 1.5, t.y + 2, t.r * 1.16, phase);
  ctx.fill();
  ctx.fillStyle = C.fringe;
  blob(ctx, t.x, t.y, t.r * 1.16, phase);
  ctx.fill();
  const lit = ctx.createRadialGradient(t.x - t.r * 0.3, t.y - t.r * 0.15, t.r * 0.1, t.x, t.y, t.r * 1.1);
  lit.addColorStop(0, C.greenLight);
  lit.addColorStop(1, C.green);
  ctx.fillStyle = lit;
  blob(ctx, t.x, t.y, t.r, phase);
  ctx.fill();
  ctx.fillStyle = C.cup;
  ctx.beginPath();
  ctx.ellipse(t.x, t.y, 2, 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  const s = stick(t);
  ctx.strokeStyle = C.stick;
  ctx.lineWidth = 1.4;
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
export function paintRange(canvas: HTMLCanvasElement, width: number, height: number, ratio: number, strip: Strip): void {
  const ctx = sized(canvas, width, height, ratio);
  const random = seeded(20261204);
  const horizon = horizonY(strip);

  // The sky: deep at the top for the bar's words, paler toward the horizon, a little warmth at it.
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, C.skyTop);
  sky.addColorStop(0.5, C.skyMid);
  sky.addColorStop(1, C.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizon);
  const warm = ctx.createLinearGradient(0, horizon - 28, 0, horizon);
  warm.addColorStop(0, 'rgb(255 228 196 / 0)');
  warm.addColorStop(1, 'rgb(255 228 196 / .2)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, horizon - 28, width, 28);
  clouds(ctx, random, width, strip.top + 6, horizon - 20);

  // The field: hazy near the horizon, deeper toward the bay; mottled, mown in stripes that widen toward the bay.
  const field = ctx.createLinearGradient(0, horizon, 0, height);
  field.addColorStop(0, C.fieldFar);
  field.addColorStop(0.15, C.fieldMid);
  field.addColorStop(1, C.fieldNear);
  ctx.fillStyle = field;
  ctx.fillRect(0, horizon, width, height - horizon);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, horizon, width, height - horizon);
  ctx.clip();
  for (let i = 0; i < 48; i++) {
    const x = random() * width;
    const y = horizon + random() * (height - horizon);
    const r = 30 + random() * 90;
    const [cr, cg, cb] = random() < 0.5 ? C.mottleLight : C.mottleDark;
    const alpha = random() < 0.5 ? 0.07 : 0.12;
    const patch = ctx.createRadialGradient(x, y, 0, x, y, r);
    patch.addColorStop(0, `rgb(${cr} ${cg} ${cb} / ${alpha})`);
    patch.addColorStop(1, `rgb(${cr} ${cg} ${cb} / 0)`);
    ctx.fillStyle = patch;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const bands = 16;
  for (let k = 0; k < bands; k++) {
    const y0 = horizon + (height - horizon) * (k / bands) ** 1.7;
    const y1 = horizon + (height - horizon) * ((k + 1) / bands) ** 1.7;
    ctx.fillStyle = k % 2 ? C.stripeDark : C.stripeLight;
    ctx.fillRect(0, y0, width, y1 - y0);
  }
  const pattern = ctx.createPattern(grain(random, ratio), 'repeat')!;
  pattern.setTransform(new DOMMatrix().scale(1 / ratio));
  ctx.fillStyle = pattern;
  ctx.fillRect(0, horizon, width, height - horizon);
  ctx.restore();

  farNet(ctx, width, horizon, strip);

  // Shade: the bar's whole height darker for its words, fading out 24px under it, and the edges a little. On a short
  // phone the horizon sits just under the bar, so its pale sky would reach the words without the shade's full depth.
  const fade = strip.top + 24;
  const topShade = ctx.createLinearGradient(0, 0, 0, fade);
  topShade.addColorStop(0, 'rgb(5 10 20 / .55)');
  topShade.addColorStop(strip.top / fade, 'rgb(5 10 20 / .45)');
  topShade.addColorStop(1, 'rgb(5 10 20 / 0)');
  ctx.fillStyle = topShade;
  ctx.fillRect(0, 0, width, fade);
  const edge = ctx.createRadialGradient(width / 2, height * 0.45, Math.min(width, height) * 0.3, width / 2, height * 0.45, Math.max(width, height) * 0.75);
  edge.addColorStop(0, 'rgb(4 10 12 / 0)');
  edge.addColorStop(1, 'rgb(4 10 12 / .45)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, width, height);
}

/** Paints the targets standing in the open strip onto `canvas` (clear elsewhere), over the ground. */
export function paintMarks(canvas: HTMLCanvasElement, width: number, height: number, ratio: number, strip: Strip): void {
  const ctx = sized(canvas, width, height, ratio);
  stripTargets(width, strip).forEach((t, i) => target(ctx, t, i + 1));
}

/**
 * The painted range under every screen (v2, after Fairway Note's painted hole, its v39): a driving range seen from
 * above, its far end at the top. A tree line, turf mown in stripes across the range with a grain, four target greens
 * in their fringes with a flag and a distance board each (50 to 200), balls lying out on the grass, side nets on poles,
 * and the mats along the bottom; shaded towards the edges and the top, so white words over it keep their contrast.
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

/** The four greens: the far ones smaller and higher, alternating sides so each flag stands clear of the next. */
export function targets(width: number, height: number): Target[] {
  const unit = Math.min(width, 520);
  return [
    { distance: 200, x: 0.63, y: 0.14, r: 0.07 },
    { distance: 150, x: 0.3, y: 0.225, r: 0.085 },
    { distance: 100, x: 0.7, y: 0.335, r: 0.1 },
    { distance: 50, x: 0.38, y: 0.48, r: 0.115 },
  ].map((t) => ({ distance: t.distance, x: t.x * width, y: t.y * height, r: t.r * unit }));
}

const C = {
  trees: '#0d1f15',
  crowns: '#14301f',
  turfTop: '#20432a',
  turfBottom: '#2a5532',
  outside: '#18331f',
  stripeLight: 'rgb(195 213 90 / .065)',
  stripeDark: 'rgb(4 14 8 / .1)',
  fringe: '#3c7637',
  green: '#4f8c40',
  greenLight: '#62a04d',
  flag: '#eeeae0',
  stick: '#f4f7f0',
  cup: '#0b1a11',
  board: '#f4f7f0',
  boardInk: '#142b20',
  ball: '#f1f3ec',
  net: 'rgb(232 238 226 / .2)',
  pole: 'rgb(240 244 236 / .5)',
  matsBand: '#132619',
  mat: '#285a33',
  matEdge: '#33703f',
};

/** A soft, round, slightly uneven outline: a green or its fringe. */
function blob(ctx: Ctx, x: number, y: number, r: number, squash: number, phase: number): void {
  ctx.beginPath();
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const k = 1 + 0.07 * Math.sin(2 * a + phase) + 0.04 * Math.sin(3 * a + phase * 1.7);
    const px = x + Math.cos(a) * r * k;
    const py = y + Math.sin(a) * r * k * squash;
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
  for (let i = 0; i < 2600 * ratio; i++) {
    const light = random() < 0.45;
    g.fillStyle = light ? `rgb(214 232 170 / ${0.03 + random() * 0.07})` : `rgb(0 0 0 / ${0.05 + random() * 0.09})`;
    g.fillRect(Math.floor(random() * tile.width), Math.floor(random() * tile.height), ratio, ratio * (1 + Math.round(random())));
  }
  return tile;
}

/** The tree line's lower edge at x: a few waves of different lengths. */
const treeEdge = (x: number, width: number, height: number) =>
  height * 0.062 + height * 0.011 * Math.sin((x / width) * Math.PI * 6 + 1.3) + height * 0.007 * Math.sin((x / width) * Math.PI * 14 + 0.4) + height * 0.004 * Math.sin((x / width) * Math.PI * 27 + 2.1);

function treeLine(ctx: Ctx, width: number, height: number, drop: number, colour: string): void {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let x = 0; x <= width; x += 4) ctx.lineTo(x, treeEdge(x, width, height) + drop);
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

function green(ctx: Ctx, t: Target, index: number): void {
  const squash = 0.74;
  ctx.fillStyle = 'rgb(0 0 0 / .18)';
  blob(ctx, t.x + 1.5, t.y + 3, t.r * 1.16, squash, index);
  ctx.fill();
  ctx.fillStyle = C.fringe;
  blob(ctx, t.x, t.y, t.r * 1.16, squash, index);
  ctx.fill();
  const lit = ctx.createRadialGradient(t.x - t.r * 0.3, t.y - t.r * 0.35, t.r * 0.1, t.x, t.y, t.r * 1.1);
  lit.addColorStop(0, C.greenLight);
  lit.addColorStop(1, C.green);
  ctx.fillStyle = lit;
  blob(ctx, t.x, t.y, t.r, squash, index);
  ctx.fill();
  // The cup and the flag: a short stick standing up from the cup, its cloth to the right.
  const stick = Math.max(16, t.r * 0.9);
  ctx.fillStyle = C.cup;
  ctx.beginPath();
  ctx.ellipse(t.x, t.y, 2.2, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C.stick;
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(t.x, t.y);
  ctx.lineTo(t.x, t.y - stick);
  ctx.stroke();
  ctx.fillStyle = C.flag;
  ctx.beginPath();
  ctx.moveTo(t.x + 0.6, t.y - stick);
  ctx.lineTo(t.x + 0.6 + stick * 0.5, t.y - stick + stick * 0.17);
  ctx.lineTo(t.x + 0.6, t.y - stick + stick * 0.34);
  ctx.closePath();
  ctx.fill();
}

function ball(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.fillStyle = 'rgb(0 0 0 / .35)';
  ctx.beginPath();
  ctx.arc(x + r * 0.5, y + r * 0.6, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.ball;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** Paints the range onto `canvas` for a screen of `width` × `height` CSS pixels at `ratio` device pixels each. */
export function paintRange(canvas: HTMLCanvasElement, width: number, height: number, ratio: number): void {
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  const random = seeded(20261204);
  const netL = Math.max(10, width * 0.035);
  const netR = width - netL;

  // The turf, darker beyond the nets.
  const turf = ctx.createLinearGradient(0, 0, 0, height);
  turf.addColorStop(0, C.turfTop);
  turf.addColorStop(1, C.turfBottom);
  ctx.fillStyle = turf;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = C.outside;
  ctx.fillRect(0, 0, netL, height);
  ctx.fillRect(netR, 0, width - netR, height);

  // Mown stripes across the range, between the nets.
  const stripe = Math.max(26, height * 0.05);
  for (let y = height * 0.04, k = 0; y < height; y += stripe, k++) {
    ctx.fillStyle = k % 2 ? C.stripeDark : C.stripeLight;
    ctx.fillRect(netL, y, netR - netL, stripe);
  }

  // The tree line at the far end, with its shade on the grass.
  treeLine(ctx, width, height, 7, 'rgb(0 0 0 / .22)');
  treeLine(ctx, width, height, 0, C.trees);
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  for (let x = 0; x <= width; x += 4) ctx.lineTo(x, treeEdge(x + width * 0.13, width, height) - height * 0.016);
  ctx.lineTo(width, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fillStyle = C.crowns;
  ctx.fill();
  ctx.restore();

  // Grain over everything painted so far.
  const pattern = ctx.createPattern(grain(random, ratio), 'repeat')!;
  pattern.setTransform(new DOMMatrix().scale(1 / ratio));
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, width, height);

  // The nets: a line down each side, its poles.
  ctx.strokeStyle = C.net;
  ctx.lineWidth = 1;
  for (const x of [netL, netR]) {
    ctx.beginPath();
    ctx.moveTo(x, height * 0.05);
    ctx.lineTo(x, height);
    ctx.stroke();
    ctx.fillStyle = C.pole;
    for (let y = height * 0.09; y < height; y += Math.max(70, height * 0.13)) {
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // The greens, far to near.
  const greens = targets(width, height);
  greens.forEach((t, i) => green(ctx, t, i + 1));

  // Balls out on the grass: most round the middle greens, none in the tree line or on a board.
  const r = Math.max(1.2, Math.min(width, 520) * 0.0034);
  for (let i = 0; i < 90; i++) {
    const near = greens[1 + Math.floor(random() * 3)];
    const spread = near.r * (1.2 + random() * 2.4);
    const a = random() * Math.PI * 2;
    const x = near.x + Math.cos(a) * spread;
    const y = near.y + Math.sin(a) * spread * 0.7;
    if (x < netL + 4 || x > netR - 4 || y < height * 0.16 || y > height * 0.86) continue;
    if (greens.some((t) => Math.hypot(x - t.x, (y - t.y) / 0.74) < t.r * 1.2 || Math.hypot(x - (t.x - t.r * 1.05), y - (t.y + t.r * 0.95)) < 22)) continue;
    ball(ctx, x, y, r);
  }

  // The mats along the bottom: a band, a row of squares.
  const matsTop = height - Math.max(44, height * 0.065);
  ctx.fillStyle = C.matsBand;
  ctx.fillRect(0, matsTop, width, height - matsTop);
  const mats = Math.max(4, Math.round(width / 70));
  const matW = (width - 8) / mats;
  for (let i = 0; i < mats; i++) {
    ctx.fillStyle = C.matEdge;
    ctx.fillRect(4 + i * matW + 3, matsTop + 6, matW - 6, height - matsTop - 12);
    ctx.fillStyle = C.mat;
    ctx.fillRect(4 + i * matW + 5, matsTop + 8, matW - 10, height - matsTop - 16);
  }

  // Shade: the top darker for the words in the bar, the edges and the foot a little.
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

/** The range left open above the day's ring on 연습, for a screen this tall: 8px on a short phone, up to 132px. */
export const openHeight = (height: number): number => Math.min(132, Math.max(8, height - 690));

/** Where a target's board stands: below and to the left of its green. 17px tall, with its shade 1.5px under it. */
const boardAt = (t: Target) => ({ x: t.x - t.r * 1.05, y: t.y + t.r * 0.95, top: t.y + t.r * 0.95 - 8.5, bottom: t.y + t.r * 0.95 + 10 });

/** The targets whose boards stand wholly in the open strip, 4px clear of its edges: the only boards shown. */
export function shownBoards(width: number, height: number, open: { top: number; bottom: number }): Target[] {
  return targets(width, height).filter((t) => boardAt(t).top >= open.top + 4 && boardAt(t).bottom <= open.bottom - 4);
}

/**
 * The distance boards, on a canvas of their own over the range, and only those standing wholly in the open strip
 * above the ring on a session's 연습; the canvas is hidden under the veil elsewhere. A crisp board peeking between a
 * title and a card, or between two cards, read as a badge of the page's own (v2's first looks).
 */
export function paintMarks(canvas: HTMLCanvasElement, width: number, height: number, ratio: number, open: { top: number; bottom: number }): void {
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  for (const t of shownBoards(width, height, open)) board(ctx, String(t.distance), boardAt(t).x, boardAt(t).y);
}

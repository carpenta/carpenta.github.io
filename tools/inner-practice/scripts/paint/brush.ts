// Paint, brushes and washes for scripts/paint. Runs in a browser page: it draws on canvases and finishes them pixel by
// pixel, so that nothing keeps a ruler's edge. Seeded: the same picture every time.
export type V3 = readonly [number, number, number];
export type Ctx = OffscreenCanvasRenderingContext2D;
export type Chance = () => number;

export const chance = (seed: number): Chance => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const ease = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const hex = (h: string): V3 => [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16)) as unknown as V3;
export const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const css = (c: V3, a = 1) => `rgb(${c.map((v) => Math.round(clamp(v, 0, 255))).join(' ')} / ${a})`;

const lattice = (x: number, y: number, seed: number) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function noise(x: number, y: number, seed = 0): number {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = lattice(ix, iy, seed), b = lattice(ix + 1, iy, seed), c = lattice(ix, iy + 1, seed), d = lattice(ix + 1, iy + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const cloudy = (x: number, y: number, seed = 0, n = 4) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < n; i++) { s += a * noise(x, y, seed + i * 17); t += a; x *= 2.03; y *= 2.03; a *= 0.5; } return s / t; };

/** One sheet of the picture, measured in the drawing's own units (900 wide). */
export class Sheet {
  readonly canvas: OffscreenCanvas;
  readonly ctx: Ctx;
  constructor(readonly w: number, readonly h: number, readonly scale: number) {
    this.canvas = new OffscreenCanvas(Math.round(w * scale), Math.round(h * scale));
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true })!;
    this.ctx.scale(scale, scale);
  }
  put(other: Sheet, alpha = 1, how: GlobalCompositeOperation = 'source-over') { const { ctx } = this; ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = how; ctx.drawImage(other.canvas, 0, 0, other.w, other.h); ctx.restore(); }
  like() { return new Sheet(this.w, this.h, this.scale); }
}

/** A dab of a flat brush: an uneven oval. */
export function dab(ctx: Ctx, x: number, y: number, a: number, b: number, turn: number, colour: string, r: Chance): void {
  ctx.fillStyle = colour;
  ctx.beginPath();
  const n = 7, c = Math.cos(turn), s = Math.sin(turn);
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, k = 0.72 + r() * 0.5, px = Math.cos(t) * a * k, py = Math.sin(t) * b * k;
    ctx[i ? 'lineTo' : 'moveTo'](x + px * c - py * s, y + px * s + py * c);
  }
  ctx.fill();
}
/** Wet paint: a dab with no edge. */
export function wash(ctx: Ctx, x: number, y: number, a: number, b: number, colour: V3, alpha: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, b / a);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, a);
  g.addColorStop(0, css(colour, alpha));
  g.addColorStop(0.5, css(colour, alpha * 0.62));
  g.addColorStop(1, css(colour, 0));
  ctx.fillStyle = g;
  ctx.fillRect(-a, -a, 2 * a, 2 * a);
  ctx.restore();
}
export function stroke(ctx: Ctx, x: number, y: number, dx: number, dy: number, w: number, colour: string): void {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x - w, y);
  ctx.quadraticCurveTo(x + dx * 0.25 - w * 0.5, y + dy * 0.6, x + dx, y + dy);
  ctx.quadraticCurveTo(x + dx * 0.3 + w, y + dy * 0.5, x + w, y);
  ctx.fill();
}
export type Line = readonly (readonly [number, number])[];
export function heightAt(pts: Line, x: number): number {
  let i = 0;
  while (i < pts.length - 2 && pts[i + 1][0] < x) i++;
  const [a, b] = [pts[i], pts[i + 1]];
  return a[1] + (b[1] - a[1]) * ease(a[0], b[0], x);
}
export function under(ctx: Ctx, top: (x: number) => number, foot: number, colour: string | CanvasGradient): void {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(-10, foot);
  for (let x = -10; x <= 910; x += 2) ctx.lineTo(x, top(x));
  ctx.lineTo(910, foot);
  ctx.fill();
}

/* ---------- Over the whole sheet ---------- */

/** Every edge wanders a little, as a hand's does. */
export function wander(sheet: Sheet, amount: number, size: number, seed: number): void {
  const { canvas: { width: w, height: h }, ctx, scale } = sheet, src = ctx.getImageData(0, 0, w, h), out = ctx.createImageData(w, h);
  const a = new Uint32Array(src.data.buffer), b = new Uint32Array(out.data.buffer), k = 1 / (size * scale), reach = amount * scale * 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx = clamp(Math.round(x + (cloudy(x * k, y * k, seed, 2) - 0.5) * reach), 0, w - 1), sy = clamp(Math.round(y + (cloudy(x * k, y * k, seed + 91, 2) - 0.5) * reach), 0, h - 1);
    b[y * w + x] = a[sy * w + sx];
  }
  ctx.putImageData(out, 0, 0);
}
/** Kuwahara's filter: each point takes the flattest of the four squares around it. Detail runs together into strokes and the edges stay. */
export function brushed(sheet: Sheet, radius: number): void {
  const { canvas: { width: w, height: h }, ctx } = sheet, image = ctx.getImageData(0, 0, w, h), d = image.data, W = w + 1;
  const sums = [0, 1, 2, 3, 4].map(() => new Float64Array(W * (h + 1)));
  for (let y = 0; y < h; y++) {
    const row = [0, 0, 0, 0, 0];
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, al = d[i + 3] / 255, R = d[i] * al, G = d[i + 1] * al, B = d[i + 2] * al, L = 0.3 * R + 0.59 * G + 0.11 * B + 80 * al;
      const v = [R, G, B, d[i + 3], L * L];
      for (let c = 0; c < 5; c++) { row[c] += v[c]; sums[c][(y + 1) * W + x + 1] = sums[c][y * W + x + 1] + row[c]; }
    }
  }
  const area = (s: Float64Array, x0: number, y0: number, x1: number, y1: number) => s[y1 * W + x1] - s[y0 * W + x1] - s[y1 * W + x0] + s[y0 * W + x0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let best = Infinity, R = 0, G = 0, B = 0, A = 0;
    for (let q = 0; q < 4; q++) {
      const x0 = Math.max(0, q % 2 ? x : x - radius), x1 = Math.min(w, (q % 2 ? x + radius : x) + 1), y0 = Math.max(0, q > 1 ? y : y - radius), y1 = Math.min(h, (q > 1 ? y + radius : y) + 1), n = (x1 - x0) * (y1 - y0);
      const r = area(sums[0], x0, y0, x1, y1) / n, g = area(sums[1], x0, y0, x1, y1) / n, b = area(sums[2], x0, y0, x1, y1) / n, a = area(sums[3], x0, y0, x1, y1) / n;
      const l = 0.3 * r + 0.59 * g + 0.11 * b + 80 * (a / 255), spread = area(sums[4], x0, y0, x1, y1) / n - l * l;
      if (spread < best) { best = spread; R = r; G = g; B = b; A = a; }
    }
    const i = (y * w + x) * 4, k = A > 0 ? 255 / A : 0;
    d[i] = R * k; d[i + 1] = G * k; d[i + 2] = B * k; d[i + 3] = A;
  }
  ctx.putImageData(image, 0, 0);
}
/** Paper: the wash lies thicker here and thinner there, over a fine grain. */
export function paper(sheet: Sheet, wet: number, grain: number, seed: number): void {
  const { canvas: { width: w, height: h }, ctx, scale } = sheet, image = ctx.getImageData(0, 0, w, h), d = image.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (!d[i + 3]) continue;
    const u = x / scale, v = y / scale, a = (cloudy(u / 90, v / 70, seed, 3) - 0.5) * wet, b = (cloudy(u / 60, v / 60, seed + 40, 3) - 0.5) * wet * 0.5, g = (noise(u * 0.9, v * 0.9, seed + 7) - 0.5) * grain;
    d[i] += a + b + g; d[i + 1] += a + g; d[i + 2] += a - b + g;
  }
  ctx.putImageData(image, 0, 0);
}

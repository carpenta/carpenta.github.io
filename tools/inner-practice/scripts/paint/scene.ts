// The picture: from a hill with an old road and a low wall, down to a town by a lake, with snow on the mountains
// behind it. 900 wide, 1200 tall. The sun stands at x 590 and comes up behind the ridge at y 640; the app draws it
// between the two sheets painted here. The app's word stands left of the sun at y 520–610: the sky is quiet there.
import { brushed, chance, clamp, cloudy, css, dab, ease, heightAt, hex, mix, noise, paper, Sheet, stroke, under, wander, wash, type Chance, type Line, type V3 } from './brush';
import { lightOf, type Hour, type Light, type Sky } from './light';

const SUN = [590, 600] as const;

/* ---------- The sky ---------- */

/** Puffs heaped from a flat foot, the back ones first: shade below, light on the sides that face the sun. */
function cumulus(sheet: Sheet, x: number, foot: number, w: number, h: number, l: Light, r: Chance, soft = 1): void {
  const s = sheet.like(), { ctx } = s, puffs: [number, number, number][] = [];
  const n = Math.round(16 + w / 8), seed = Math.round(x * 3 + w);
  for (let i = 0; i < n; i++) {
    const side = (r() - 0.5) * 2, top = (1 - side * side) ** 0.6 * (0.4 + 0.75 * noise(side * 2.4 + 5, 1, seed)), up = r() ** 0.7 * top;
    puffs.push([x + side * w * 0.5, foot - up * h, (0.08 + 0.13 * (1 - up)) * w * (0.55 + r() * 0.7)]);
  }
  puffs.sort((a, b) => a[1] - b[1]);
  const round = (px: number, py: number, a: number, c: string) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(px, py, a, 0, 7); ctx.fill(); };
  for (const [px, py, a] of puffs) {
    const up = clamp((foot - py) / h), body = mix(l.shade, l.half, 0.15 + up * 0.85);
    round(px, py, a, css(body));
    for (let k = 0; k < 9; k++) { const q = r() * 6.3; round(px + Math.cos(q) * a * 0.9, py + Math.sin(q) * a * 0.84, a * (0.1 + r() * 0.26), css(body)); }
    const dx = clamp((SUN[0] - px) / 260, -0.8, 0.8), g = ctx.createRadialGradient(px + dx * a * 0.5, py - a * 0.55, a * 0.05, px + dx * a * 0.25, py - a * 0.2, a * 1.1), k = 0.45 + 0.55 * up;
    g.addColorStop(0, css(l.lit, k)); g.addColorStop(0.5, css(l.lit, 0.8 * k)); g.addColorStop(0.85, css(l.half, 0.4 * k)); g.addColorStop(1, css(l.half, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, a, 0, 7); ctx.fill();
    for (let j = 0; j < 7; j++) { const q = -1.57 + dx * 0.9 + (r() - 0.5) * 2.4; round(px + Math.cos(q) * a * 0.88, py + Math.sin(q) * a * 0.88, a * (0.08 + r() * 0.16), css(l.lit, 0.75 * k)); }
  }
  ctx.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 26; i++) wash(ctx, x + (r() - 0.5) * w, foot - r() ** 1.6 * h * 0.5, w * 0.16, h * 0.08, l.shade, 0.22);
  // The foot melts into the haze.
  ctx.globalCompositeOperation = 'destination-out';
  const g = ctx.createLinearGradient(0, foot - h * 0.42, 0, foot + h * 0.05);
  g.addColorStop(0, 'rgb(0 0 0 / 0)'); g.addColorStop(1, 'rgb(0 0 0 / 1)');
  ctx.fillStyle = g; ctx.fillRect(0, foot - h * 0.42, 900, h);
  ctx.globalCompositeOperation = 'source-over';
  wander(s, 9, 20, seed);
  sheet.put(s, soft);
}
/** A torn, drifting cloud with no foot. */
function drift(sheet: Sheet, x: number, y: number, w: number, l: Light, r: Chance, soft: number): void {
  const s = sheet.like(), { ctx } = s;
  for (let i = 0; i < 120; i++) { const q = r(), k = Math.sin(q * Math.PI), py = y + (r() - 0.5) * w * 0.14 * k - q * w * 0.06; wash(ctx, x + q * w, py, w * (0.03 + 0.07 * k * r()), w * 0.022 * (0.5 + k), py < y - q * w * 0.06 ? l.lit : l.half, 0.62); }
  wander(s, 16, 26, Math.round(x + y));
  sheet.put(s, soft);
}
/** Thin high cloud, drawn out by the wind. */
function cirrus(ctx: Sheet['ctx'], x: number, y: number, w: number, c: V3, a: number, r: Chance): void {
  for (let i = 0; i < 46; i++) { const t = r(); wash(ctx, x + t * w, y - t * w * 0.12 + (r() - 0.5) * w * 0.09, w * (0.06 + r() * 0.12), 2 + r() * 5, c, a * (0.3 + r() * 0.7)); }
}

export function paintSky(hour: Hour, kind: Sky, scale: number): Sheet {
  const l = lightOf(hour, kind), sheet = new Sheet(900, 830, scale), { ctx } = sheet, r = chance(31);
  const g = ctx.createLinearGradient(0, 0, 0, 830);
  for (const [at, c] of l.sky) g.addColorStop(at, css(c));
  ctx.fillStyle = g; ctx.fillRect(0, 0, 900, 830);
  const skyAt = (y: number) => { const t = y / 830, i = Math.max(1, l.sky.findIndex(([at]) => at >= t)); return mix(l.sky[i - 1][1], l.sky[i][1], clamp((t - l.sky[i - 1][0]) / (l.sky[i][0] - l.sky[i - 1][0]))); };
  // Broad uneven strokes of the same blue, a shade off.
  for (let i = 0; i < 260; i++) { const y = r() * 830, c = skyAt(clamp(y + (r() - 0.5) * 130, 1, 829)); wash(ctx, r() * 900, y, 60 + r() * 130, 9 + r() * 26, c, 0.34); }
  wash(ctx, SUN[0], SUN[1] + 20, 420, 250, l.glow, l.glows * 0.55);
  if (kind === 'grey') {
    for (let i = 0; i < 210; i++) { const y = 20 + r() ** 0.9 * 660, w = 90 + r() * 210, t = noise(i * 0.7, y / 60, 5); wash(ctx, r() * 960 - 30, y, w, 12 + r() * 30, t > 0.58 ? l.lit : t > 0.4 ? l.half : l.shade, 0.3 + r() * 0.2); }
    for (let i = 0; i < 90; i++) { const y = 60 + r() * 420, w = 50 + r() * 90; wash(ctx, r() * 900, y, w, 7 + r() * 9, l.shade, 0.36); wash(ctx, r() * 900, y - 9, w, 5 + r() * 6, l.lit, 0.34); }
  } else {
    for (const [x, y, w] of [[60, 118, 380], [420, 62, 420], [520, 196, 330], [-40, 268, 300]]) cirrus(ctx, x, y, w, l.lit, l.dark ? 0.12 : 0.3, r);
    // Far banks along the horizon, then the towers on either side of the word and the sun.
    for (let x = -40; x < 960; x += 62 + r() * 40) cumulus(sheet, x, 690 + r() * 14, 120 + r() * 80, (x > 170 && x < 660 ? 34 : 64) + r() * 26, { ...l, lit: mix(l.lit, l.haze, 0.35), half: mix(l.half, l.haze, 0.45), shade: mix(l.shade, l.haze, 0.55) }, r, 0.8);
    // More of them where a phone looks too: under the word, and over it.
    if (kind === 'clouds') { cumulus(sheet, 372, 690, 400, 88, l, r, 0.95); cumulus(sheet, 690, 690, 260, 190, l, r, 0.95); }
    cumulus(sheet, 846, 676, 330, 350, l, r);
    cumulus(sheet, 742, 684, 190, 150, l, r);
    cumulus(sheet, 4, 672, 240, 196, l, r);
    drift(sheet, 96, 316, 330, l, r, 0.8); drift(sheet, 560, 118, 260, l, r, 0.6);
    if (kind === 'clouds') { cumulus(sheet, 420, 512, 430, 96, l, r, 0.94); cumulus(sheet, 640, 408, 420, 170, l, r, 0.94); cumulus(sheet, 70, 500, 340, 150, l, r, 0.94); cumulus(sheet, 250, 200, 460, 170, l, r, 0.92); cumulus(sheet, 760, 250, 420, 190, l, r, 0.92); }
  }
  // Where the word stands the sky is quieter: deeper in the dark hours, paler in the light ones.
  const quiet = hex(hour === 'dusk' ? (kind === 'grey' ? '#4d4673' : '#53407c') : hour === 'night' ? '#1f2664' : hour === 'dawn' ? '#ecd9e2' : '#d3ebf1');
  for (const [x, y, a, b, k] of [[120, 545, 470, 150, 0.8], [400, 560, 250, 104, 1]]) wash(ctx, x, y, a, b, quiet, k * (hour === 'dusk' ? (kind === 'clouds' ? 0.95 : 0.76) : l.dark ? 0.6 : 0.24));
  brushed(sheet, Math.round(2.6 * scale));
  paper(sheet, 9, 5, 3);
  if (hour === 'night' && kind !== 'grey') stars(sheet, chance(77), kind === 'clear', new Sheet(900, 830, scale)); // Over the brushwork: they stay points.
  return sheet;
}

function stars(sheet: Sheet, r: Chance, falling: boolean, s: Sheet): void {
  const { ctx } = s;
  // The milky way climbs from the left to the right.
  for (let i = 0; i < 300; i++) { const q = r(), x = -20 + q * 940, y = 470 - q * 470 + (r() + r() - 1) * 84; wash(ctx, x, y, 20 + r() * 60, 12 + r() * 34, hex(i % 3 ? '#7780cf' : '#ae92d0'), 0.075); }
  for (let i = 0; i < 1500; i++) {
    const x = r() * 900, y = r() ** 1.2 * 650, near = Math.abs(y - (470 - ((x + 20) / 940) * 470)) < 80;
    if ((x > 120 && x < 530 && y > 496 && y < 630) || (!near && r() < 0.5)) continue;
    const big = r() ** 10, a = 0.5 + big * 1.5;
    if (big > 0.5) wash(ctx, x, y, a * 4.5, a * 4.5, hex('#bccbff'), 0.45);
    ctx.fillStyle = css(hex(r() < 0.2 ? '#ffe3c2' : '#eef2ff'), (0.25 + r() * 0.75) * (y > 520 ? 0.75 : 1));
    ctx.beginPath(); ctx.arc(x, y, a, 0, 7); ctx.fill();
  }
  if (falling) for (const [x, y, n, w] of [[330, 80, 190, 3], [846, 226, 130, 2.4], [836, 486, 84, 2.4], [150, 350, 110, 2]]) {
    const g = ctx.createLinearGradient(x, y, x - n, y + n * 0.5);
    g.addColorStop(0, 'rgb(214 226 255 / 0)'); g.addColorStop(0.7, 'rgb(226 234 255 / .5)'); g.addColorStop(1, 'rgb(255 255 255 / 1)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - n - w * 0.3, y + n * 0.5 - w * 0.5); ctx.arc(x - n, y + n * 0.5, w * 0.55, 0, 7); ctx.lineTo(x, y); ctx.fill();
  }
  sheet.put(s, 1, 'screen');
}

/* ---------- The land ---------- */

const RIDGE: Line = [[-10, 632], [50, 616], [116, 590], [184, 632], [262, 638], [330, 644], [400, 632], [470, 654], [560, 664], [640, 660], [700, 640], [768, 600], [806, 612], [858, 582], [910, 610]];
const FOREST: Line = [[-10, 676], [90, 690], [190, 676], [310, 704], [440, 716], [560, 722], [680, 716], [790, 694], [910, 676]];
const HILLS: Line = [[-10, 742], [120, 734], [260, 744], [400, 752], [520, 756], [640, 752], [780, 738], [910, 728]];
const CREST: Line = [[-10, 806], [150, 798], [330, 806], [500, 822], [680, 838], [910, 818]];
/** The road's middle and half its width, from the crest down to the reader's feet. */
const ROAD: readonly (readonly [y: number, x: number, half: number])[] = [[822, 520, 5], [838, 536, 8], [856, 540, 11], [878, 520, 16], [904, 478, 24], [936, 440, 34], [976, 428, 46], [1030, 452, 64], [1100, 476, 88], [1210, 460, 128]];
const road = (y: number): [number, number] => { let i = 0; while (i < ROAD.length - 2 && ROAD[i + 1][0] < y) i++; const [a, b] = [ROAD[i], ROAD[i + 1]], t = clamp((y - a[0]) / (b[0] - a[0])); const s = t * t * (3 - 2 * t); return [a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * t]; };
/** How large a thing is at a height of the hill, 1 at the reader's feet. */
const near = (y: number) => clamp((y - 786) / 414, 0.03, 1);

/** Snow throws the sky's light back up: everything on it stands brighter. */
const WHITE: Record<Hour, V3> = { dawn: [.82, .8, .9], day: [.86, .9, .95], dusk: [.52, .46, .66], night: [.33, .38, .57] };

export function paintLand(hour: Hour, cover: 'fair' | 'snow', scale: number): Sheet {
  const snow = cover === 'snow', l = lightOf(hour, snow ? 'grey' : 'clear'), sheet = new Sheet(900, 1200, scale), { ctx } = sheet;
  const ambient: V3 = snow ? WHITE[hour] : l.ambient, key = l.key.map((v) => v * (snow ? 0.42 : 1)) as unknown as V3;
  /** A thing's own colour in this light: `k` is how much of the sun it gets, `far` how much air lies before it. */
  const lit = (own: V3, k: number, far = 0): V3 => mix(own.map((v, i) => v * (ambient[i] + key[i] * k)) as unknown as V3, l.haze, far);
  const at = (h: string, k: number, far = 0, a = 1) => css(lit(hex(h), k, far), a);
  const air = (y: number, h: number, a: number) => { const g = ctx.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, css(l.haze, 0)); g.addColorStop(0.5, css(l.haze, a)); g.addColorStop(1, css(l.haze, 0)); ctx.fillStyle = g; ctx.fillRect(0, y - h, 900, 2 * h); };

  mountains();
  air(690, 40, snow ? 0.6 : 0.5);
  forests();
  air(728, 22, 0.34);
  valley();
  meadow();
  wall();
  tree();
  if (!snow && !l.dark) for (let i = 0; i < 46; i++) { const r = chance(900 + i), y = 640 + r() * 420; dab(ctx, r() * 900, y, 1.2 + r() * 2.4, 0.8 + r() * 1.1, r() * 3, at('#ffffff', 1, 0, 0.75), r); }
  return sheet;

  function mountains(): void {
    const r = chance(5), s = sheet.like(), c = s.ctx, top = (x: number) => heightAt(RIDGE, x) + (cloudy(x / 26, 1, 8, 3) - 0.5) * 26;
    under(c, top, 790, at(snow ? '#e4ebf4' : '#c2d3e6', 0.55, 0.34));
    c.globalCompositeOperation = 'source-atop';
    // Faces fall from the ridge: rock and shade turned from the sun, snow towards it.
    for (let i = 0; i < 1500; i++) {
      const x = r() * 920 - 10, y0 = top(x), y = y0 + r() ** 1.5 * 96, away = noise(x / 34 + (y - y0) / 70, y / 60, 21), slope = x < SUN[0] ? 1 : -1;
      const dark = away > 0.52, len = 8 + r() * 24, lean = (noise(x / 40, 4, 2) - 0.5) * 1.6;
      stroke(c, x, y, len * lean, len, 2 + r() * 3.4, dark ? at(snow ? '#a9b8d2' : '#7f98bd', 0.2, 0.36, 0.5) : at('#ffffff', 0.6 + 0.4 * slope * lean, 0.2, 0.42));
    }
    for (let i = 0; i < 120; i++) { const x = r() * 900; wash(c, x, top(x) + 70 + r() * 40, 60 + r() * 50, 16 + r() * 16, lit(hex('#8fb3ab'), 0.4, 0.5), 0.3); }
    wander(s, 3, 9, 4);
    sheet.put(s);
  }

  function forests(): void {
    const r = chance(9);
    for (const [line, colour, far, size, rows] of [[FOREST, snow ? '#8ba0a8' : '#6f9d94', 0.5, 5, 30], [HILLS, snow ? '#a6b6b4' : '#7fae7c', 0.3, 7, 34]] as const) {
      const top = (x: number) => heightAt(line, x) + (cloudy(x / 40, 2, size, 2) - 0.5) * 14;
      under(ctx, top, 880, at(colour, 0.35, far));
      for (let k = 0; k < rows * 44; k++) {
        const x = r() * 920 - 10, y = top(x) + r() ** 1.3 * (size > 5 && x > 260 && x < 820 ? 16 : 56), wood = noise(x / 46, y / 15, size) > 0.47;
        if (wood) { const a = size * (0.6 + r() * 0.6); dab(ctx, x, y - a * 0.4, a, a * 0.9, 0, at(snow ? '#5f7a80' : '#3f7568', 0.1, far * 0.86, 0.8), r); dab(ctx, x + (x < SUN[0] ? 1 : -1) * a * 0.3, y - a * 0.8, a * 0.6, a * 0.5, 0, at(snow ? '#f2f6fb' : '#8fbb7a', 0.8, far * 0.8, 0.75), r); }
        else dab(ctx, x, y, size * 2.4, size * 0.5, 0, at(snow ? '#eef3f8' : r() < 0.5 ? '#b9cf86' : '#94c08c', 0.7, far * 0.9, 0.4), r);
      }
    }
  }

  function valley(): void {
    const r = chance(14);
    // The lake, brighter under the sun.
    const shape = () => { ctx.beginPath(); ctx.moveTo(300, 778); ctx.bezierCurveTo(380, 752, 470, 748, 560, 750); ctx.bezierCurveTo(660, 750, 740, 760, 786, 774); ctx.bezierCurveTo(740, 800, 640, 812, 520, 810); ctx.bezierCurveTo(420, 806, 330, 800, 300, 778); };
    ctx.save(); shape(); ctx.clip();
    const low = l.sky.at(-1)![1], high = l.sky[2]?.[1] ?? l.sky[1][1], g = ctx.createLinearGradient(0, 748, 0, 812);
    g.addColorStop(0, css(mix(low, l.haze, 0.2))); g.addColorStop(1, css(mix(high, lit(hex('#7fb7d6'), 0.6), 0.35)));
    ctx.fillStyle = g; ctx.fillRect(280, 740, 520, 80);
    for (let i = 0; i < 90; i++) { const y = 752 + r() * 56; wash(ctx, 300 + r() * 480, y, 14 + r() * 34, 1.2, r() < 0.5 ? mix(low, hex('#ffffff'), 0.3) : lit(hex('#6ea6b8'), 0.3), 0.5); }
    if (!snow) for (let i = 0; i < 120; i++) { const y = 751 + r() * 58; dab(ctx, SUN[0] + (r() - 0.5) * (30 + (y - 748) * 1.6), y, 3 + r() * 9, 0.6 + r() * 0.5, 0, css(mix(l.glow, hex('#ffffff'), 0.55), 0.8), r); }
    ctx.restore();
    // Fields between the shore and the hill, each sown its own way.
    const plots = snow ? ['#f2f6fb', '#e3ebf4', '#d5dfec'] : ['#c8cf86', '#a5c487', '#dcd08e', '#8fb982', '#b9cb92'];
    for (let i = 0; i < 900; i++) {
      const y = 770 + r() * 72, x = r() * 920 - 10, shore = y < 812 && x > 296 - (y - 778) * 1.2 && x < 792;
      if (shore) continue;
      const plot = noise(x / 74 + y / 40, y / 13, 52), row = Math.floor(plot * 14) % plots.length;
      dab(ctx, x, y, 7 + r() * 13, 0.9 + r() * 1.2, -0.05, at(plots[row], 0.35 + plot * 0.6, 0.14, 0.6), r);
      if (r() < 0.05) { const a = 3.4 + r() * 2.6; dab(ctx, x, y - a * 0.5, a, a * 0.9, 0, at(snow ? '#7a909a' : '#5f957a', 0.15, 0.14), r); dab(ctx, x + (x < SUN[0] ? 1 : -1) * a * 0.3, y - a * 0.9, a * 0.6, a * 0.5, 0, at(snow ? '#f6f9fd' : '#a9c97e', 0.9, 0.12, 0.85), r); }
    }
    // The town on its shore: gables close together, a church, a wall by the water.
    const house = (x: number, y: number, w: number, h: number, roof: string) => {
      ctx.fillStyle = at(snow ? '#d9c8ae' : '#f1e4cc', x < SUN[0] ? 0.9 : 0.5, 0.16); ctx.fillRect(x, y - h, w, h);
      ctx.fillStyle = at('#b9a58c', 0.1, 0.16); ctx.fillRect(x + w * 0.62, y - h, w * 0.38, h);
      ctx.fillStyle = at(snow ? '#f8fbff' : roof, 0.7, 0.14); ctx.beginPath(); ctx.moveTo(x - 1.4, y - h + 0.8); ctx.lineTo(x + w * 0.46, y - h - w * 0.62); ctx.lineTo(x + w + 1.4, y - h + 0.8); ctx.fill();
      ctx.fillStyle = at(snow ? '#8f9cb4' : roof, 0.05, 0.14); ctx.beginPath(); ctx.moveTo(x + w * 0.46, y - h - w * 0.62); ctx.lineTo(x + w + 1.4, y - h + 0.8); ctx.lineTo(x + w * 0.62, y - h + 0.8); ctx.fill();
      if (r() < 0.35 + l.windows * 0.6) { ctx.fillStyle = l.windows > 0.5 ? css(hex('#ffd98a')) : at('#6b6f80', 0.2, 0.1); ctx.fillRect(x + w * 0.2, y - h * 0.68, Math.max(1.2, w * 0.16), Math.max(1.6, h * 0.3)); if (l.windows > 0.5) wash(ctx, x + w * 0.28, y - h * 0.5, 9, 7, hex('#ffc56b'), 0.4); }
    };
    const roofs = ['#c4765a', '#b5684f', '#cf8a62', '#8d8ba0', '#a86e58'];
    const rows: [number, number, number][] = [[744, 660, 800], [752, 676, 836], [761, 706, 858]];
    for (const [y, a, b] of rows) {
      if (y === 752) { // The church stands among them.
        ctx.fillStyle = at(snow ? '#d8cdbc' : '#efe6d6', 0.8, 0.12); ctx.fillRect(738, 716, 9, 34); ctx.fillStyle = at('#b6a894', 0.1, 0.12); ctx.fillRect(743, 716, 4, 34);
        ctx.fillStyle = at(snow ? '#7d8aa3' : '#6f7f9a', 0.5, 0.1); ctx.beginPath(); ctx.moveTo(736.6, 717); ctx.lineTo(742.5, 688); ctx.lineTo(748.4, 717); ctx.fill();
        if (l.windows > 0.5) { ctx.fillStyle = css(hex('#ffe2a0')); ctx.fillRect(740.6, 724, 1.8, 4); }
        house(747, 750, 20, 14, '#7f8aa0');
      }
      for (let x = a; x < b; x += 9 + r() * 6) { const w = 9 + r() * 5; house(x, y + (r() - 0.5) * 3, w, 7 + r() * 5, roofs[Math.floor(r() * roofs.length)]); if (r() < 0.4) dab(ctx, x - 2, y - 2, 4, 4.6, 0, at(snow ? '#dbe5ee' : '#5f8f66', 0.4, 0.2), r); }
    }
    for (let i = 0; i < 60; i++) { const x = 640 + r() * 250, y = 764 + r() * 12; dab(ctx, x, y, 5 + r() * 5, 3 + r() * 3, 0, at(snow ? '#e8eff6' : r() < 0.5 ? '#6f9f6c' : '#8db877', r(), 0.16), r); }
    if (!snow) for (const [x, y] of [[724, 726], [786, 734], [694, 732]]) for (let i = 0; i < 9; i++) wash(ctx, x + i * 2.4 + r() * 3, y - i * 6.5, 3 + i * 1.1, 4, hex('#ffffff'), l.dark ? 0.1 : 0.2);
    if (l.windows > 0.5) for (let i = 0; i < 26; i++) wash(ctx, 660 + r() * 120, 772 + r() * 18, 3 + r() * 5, 1, hex('#ffcf7d'), 0.5);
  }

  function meadow(): void {
    const r = chance(20), top = (x: number) => heightAt(CREST, x) + (cloudy(x / 30, 3, 6, 2) - 0.5) * 8;
    const s = sheet.like(), c = s.ctx, g = c.createLinearGradient(0, 800, 0, 1200);
    const [far, mid, close] = snow ? ['#eef4fa', '#e3ecf6', '#cfdcec'] : ['#c3d79a', '#98c186', '#689a76'];
    g.addColorStop(0, at(far, 0.9, 0.08)); g.addColorStop(0.3, at(mid, 0.7)); g.addColorStop(1, at(close, 0.35));
    under(c, top, 1210, g);
    c.globalCompositeOperation = 'source-atop';
    // Clouds pass over: broad shade and broad light, flatter the farther off.
    for (let i = 0; i < 420; i++) { const y = 800 + r() ** 1.4 * 400, n = near(y), x = r() * 960 - 30, t = noise(x / 170, y / (30 + 80 * n), 12); wash(c, x, y, 40 + 150 * n * r(), 4 + 34 * n * r(), t > 0.52 ? lit(hex(snow ? '#ffffff' : '#dbe492'), 1) : lit(hex(snow ? '#a9bfdc' : '#5a9482'), 0.15), 0.2); }
    path(c, r);
    grass(c, r, 0);
    c.globalCompositeOperation = 'source-over';
    grass(c, r, 1);
    sheet.put(s);
  }
  function path(c: Sheet['ctx'], r: Chance): void {
    c.fillStyle = at(snow ? '#cdd3da' : '#d8c49c', 0.8, 0.02);
    c.beginPath();
    for (let y = 820; y <= 1210; y += 4) { const [x, w] = road(y); c.lineTo(x - w * (1 + (noise(y / 9, 1, 4) - 0.5) * 0.24), y); }
    for (let y = 1210; y >= 820; y -= 4) { const [x, w] = road(y); c.lineTo(x + w * (1 + (noise(y / 9, 2, 4) - 0.5) * 0.24), y); }
    c.fill();
    // Two ruts, and stones laid long ago, some of them gone.
    for (let i = 0; i < 900; i++) {
      const y = 824 + r() ** 1.2 * 380, [x, w] = road(y), n = near(y), u = (r() * 2 - 1) * 0.94, rut = Math.abs(Math.abs(u) - 0.45) < 0.16;
      const k = noise(x / 20 + u * 3, y / 24, 15);
      if (k < 0.36) continue;
      const own = snow ? (rut ? '#a99f92' : k > 0.55 ? '#f4f8fc' : '#b9c0c8') : rut ? '#b79d78' : k > 0.6 ? '#e9dcc0' : '#c9bca6';
      const a = 2 + 13 * n * (0.6 + r() * 0.6), px = x + u * w;
      if (!snow) dab(c, px + a * 0.12, y + a * 0.2, a, a * 0.42, 0, at('#8b7558', 0.2, 0, 0.5), r);
      dab(c, px, y, a, a * 0.4, 0, at(own, 0.5 + r() * 0.5, 0, 0.8), r);
    }
  }
  function grass(c: Sheet['ctx'], r: Chance, pass: number): void {
    const greens = snow ? ['#ffffff', '#dfe9f4', '#c3d2e6', '#a8b9a0', '#cdbf96'] : ['#d5e08e', '#b4d088', '#8dbb7f', '#6ea67c', '#5b957a', '#e4dc9c'];
    const flowers = ['#6f93e6', '#8fb0f2', '#b9cff8', '#ffffff', '#ffe08a', '#7d84de'];
    for (let y = pass ? 806 : 802; y < 1215; y += 1.2 + near(y) * 9) {
      const n = near(y), step = 1.6 + n * 9;
      for (let x = -10; x < 910; x += step * (0.5 + r())) {
        const yy = y + (r() - 0.5) * 8 * n; if (yy < top0(x) + 2) continue;
        const [rx, rw] = road(yy), off = Math.abs(x - rx) / rw; if (off < 0.98 && !(off > 0.86 && r() < 0.5) && !(off < 0.12 && !snow && r() < 0.3 && n > 0.05)) continue;
        const sun = noise(x / 150, yy / (26 + 90 * n), 12), t = clamp(sun * 1.3 - 0.15 + (r() - 0.5) * 0.35), h = (2 + 44 * n) * (0.5 + r() * 0.8) * (snow ? 0.42 : 1);
        if (snow && r() < 0.72) { if (r() < 0.3) dab(c, x, yy, 3 + 16 * n, 1 + 4 * n, 0, at(t > 0.5 ? '#ffffff' : '#c6d5e8', t, 0, 0.5), r); continue; }
        const pick = snow ? greens[Math.floor(r() * 5)] : greens[clamp(Math.floor((1 - t) * 5 + (r() - 0.5) * 1.6), 0, 5)];
        if (pass === 0 || r() < 0.55) stroke(c, x, yy, h * (0.25 + noise(x / 90, yy / 60, 9) * 0.5), -h, 0.5 + 1.7 * n, at(pick, t, 0.1 * (1 - n), 0.85));
        // Flowers grow in drifts, blue for the most part.
        const drift = noise(x / 74 + 9, yy / (12 + 60 * n), 33);
        if (!snow && pass && drift > 0.54 && r() < (drift - 0.5) * 3.2 && off > 1.05) {
          const a = 0.8 + 4.4 * n * (0.6 + r() * 0.5), kind = noise(x / 130, yy / 40, 44), own = flowers[r() < 0.8 ? (kind > 0.6 ? 3 + Math.floor(r() * 2) : Math.floor(r() * 3)) : Math.floor(r() * 6)], fy = yy - h * 0.86;
          dab(c, x + h * 0.4, fy, a, a * 0.8, r() * 3, at(own, 0.55 + t * 0.6, 0, 0.95), r);
          if (n > 0.22) { dab(c, x + h * 0.4 + a * 0.5, fy - a * 0.35, a * 0.7, a * 0.55, r() * 3, at(own, 1, 0, 0.9), r); dab(c, x + h * 0.4 + a * 0.12, fy, a * 0.22, a * 0.2, 0, at('#fff3c4', 1), r); }
        }
      }
    }
  }
  function top0(x: number): number { return heightAt(CREST, x); }

  /** A field wall as old as the road: lichen, a gap, stones that have rolled off. */
  function wall(): void {
    const r = chance(27), s = sheet.like(), c = s.ctx;
    const run = (x0: number, x1: number, y0: number, y1: number, h0: number, h1: number) => {
      for (let row = 0; row < 4; row++) for (let x = x0; x < x1;) {
        const t = (x - x0) / (x1 - x0), y = y0 + (y1 - y0) * t + (cloudy(x / 60, 1, 3, 2) - 0.5) * 9, h = h0 + (h1 - h0) * t, sh = h / 3.4, w = sh * (1.1 + r() * 1.2);
        const broken = row > 0 && noise(x / 52, 7, 6) < 0.2 + row * 0.13;
        if (!broken) {
          const cy = y - row * sh * 0.92 - sh / 2, own = ['#b9b3a8', '#a7a59f', '#c9c0ae', '#97999b'][Math.floor(r() * 4)];
          dab(c, x + w / 2, cy + sh * 0.12, w * 0.56, sh * 0.62, 0, at('#7b7c78', 0.05), r);
          dab(c, x + w / 2, cy, w * 0.52, sh * 0.54, (r() - 0.5) * 0.2, at(own, 0.35), r);
          dab(c, x + w * 0.46, cy - sh * 0.17, w * 0.4, sh * 0.26, (r() - 0.5) * 0.2, at('#e2dac6', 0.9, 0, 0.75), r);
          if (snow && row === 3) dab(c, x + w / 2, cy - sh * 0.5, w * 0.6, sh * 0.42, 0, at('#ffffff', 0.9), r);
          else if (!snow && r() < 0.3) dab(c, x + w * r(), cy - sh * 0.3, w * 0.3, sh * 0.24, 0, at(r() < 0.6 ? '#86a65f' : '#c9c46f', 0.7, 0, 0.8), r);
        }
        x += w * 0.94;
      }
      for (let i = 0; i < (x1 - x0) * 0.9; i++) { const x = x0 + r() * (x1 - x0), t = (x - x0) / (x1 - x0), h = h0 + (h1 - h0) * t, y = y0 + (y1 - y0) * t + 3; stroke(c, x, y + r() * 5, h * 0.2 * r(), -h * (0.2 + r() * 0.5), 1, at(snow ? '#eef4fa' : ['#74ad6a', '#a5cc74', '#4f9068'][Math.floor(r() * 3)], r()), ); }
    };
    run(-10, 424, 934, 894, 36, 19);
    run(562, 910, 882, 902, 17, 30);
    for (const [x, y, a] of [[430, 899, 6], [441, 904, 4], [553, 886, 4], [262, 932, 6]]) { dab(c, x, y + a * 0.2, a, a * 0.6, 0, at('#7d7f78', 0.1), r); dab(c, x, y, a * 0.94, a * 0.56, 0, at(snow ? '#eef4fa' : '#cfc7b6', 0.8), r); }
    wander(s, 1.6, 6, 13);
    sheet.put(s);
  }

  /** One great tree at the edge of the hill, bent by years of the same wind. Its leaves are laid on mass by mass, each
      with its own deep, middle and struck side. */
  function tree(): void {
    const r = chance(41), s = sheet.like(), c = s.ctx, bark = at('#7a6553', 0.15), pale = at('#bfa582', 0.9);
    const limb = (x0: number, y0: number, x1: number, y1: number, w0: number, w1: number) => { for (const [col, off, k] of [[bark, 0, 1], [pale, 0.3, 0.3]] as const) { c.fillStyle = col; c.beginPath(); c.moveTo(x0 - w0 * k + w0 * off * 2, y0); c.quadraticCurveTo((x0 + x1) / 2 - w1, (y0 + y1) / 2 + 6, x1 - w1 * k, y1); c.lineTo(x1 + w1 * k, y1); c.quadraticCurveTo((x0 + x1) / 2 + w1, (y0 + y1) / 2 + 10, x0 + w0 * k + w0 * off, y0); c.fill(); } };
    limb(88, 886, 104, 770, 14, 8); limb(101, 800, 30, 742, 6, 2.4); limb(104, 792, 186, 748, 6, 2.4); limb(104, 776, 120, 700, 6, 2.4); limb(150, 768, 236, 762, 3.4, 1.4); limb(60, 768, -6, 752, 3, 1.4);
    for (let i = 0; i < 9; i++) limb(80 + i * 2, 876, 52 + i * 9, 892 + (i % 3) * 2, 3, 1);
    // The masses, from the far and low ones to the near and high ones.
    const masses: [x: number, y: number, a: number, b: number][] = [[-14, 758, 40, 22], [30, 770, 44, 22], [92, 776, 46, 20], [160, 778, 44, 20], [222, 768, 40, 20], [262, 752, 28, 15], [2, 728, 46, 28], [62, 742, 50, 28], [128, 748, 52, 28], [194, 740, 48, 27], [240, 726, 32, 19], [28, 696, 42, 27], [88, 706, 50, 30], [152, 704, 52, 30], [206, 698, 38, 23], [58, 668, 38, 23], [112, 666, 46, 27], [168, 666, 38, 23], [132, 641, 32, 17]];
    const [deep, middle, struck] = snow ? [['#6d8089', '#7f939d'], ['#a3b5c2', '#c0cedb'], ['#ffffff', '#eef4fb']] : [['#4b8270', '#558c74', '#477b72'], ['#74aa74', '#86b87a', '#689f73'], ['#c3d883', '#d9e296', '#abcd7c']];
    const lay = ([x, y, a, b]: (typeof masses)[number], colours: string[], k: number, count: number, dx: number, dy: number, reach: number, o: number) => {
      for (let i = 0; i < count * (a * b) / 1300; i++) { const q = r() * 6.3, m = Math.sqrt(r()) * reach * (0.82 + 0.36 * noise(q * 1.6, x, 5)); dab(c, x + dx * a + Math.cos(q) * a * m, y + dy * b + Math.sin(q) * b * m, 2 + r() * 3.8, 1.4 + r() * 2.2, r() * 3, at(colours[Math.floor(r() * colours.length)], k, 0, o), r); }
    };
    for (const m of masses) {
      const high = clamp((790 - m[1]) / 150), side = clamp((m[0] + 20) / 280);
      lay(m, deep, 0.1, 150, 0, 0.1, 1.06, 0.9);
      lay(m, middle, 0.45 + 0.2 * high, 130, 0.08, -0.16, 0.86, 0.85);
      lay(m, struck, 0.75 + 0.25 * side, 34 + 70 * high * (0.5 + side), 0.26, -0.46, 0.56, 0.85);
    }
    for (let i = 0; i < 70; i++) { const q = r() * 6.3; dab(c, 120 + Math.cos(q) * (136 + r() * 16), 716 + Math.sin(q) * (70 + r() * 10), 1.6 + r() * 2.4, 1.2 + r() * 1.4, r() * 3, at(middle[i % middle.length], 0.6, 0, 0.85), r); }
    for (let i = 0; i < 80; i++) { const x = 50 + r() * 90; stroke(c, x, 893 + r() * 6, 2 + r() * 8, -(6 + r() * 14), 1.2, at(snow ? '#f2f7fc' : ['#8dbb7f', '#6ea67c', '#b4d088'][i % 3], r())); }
    // Its shade lies on the grass, away from the sun.
    const shade = sheet.like();
    for (let i = 0; i < 46; i++) wash(shade.ctx, -10 + r() * 190, 886 + r() * 18, 26 + r() * 46, 5 + r() * 5, lit(hex(snow ? '#8ea6c8' : '#4b8270'), 0), 0.17);
    sheet.put(shade);
    wander(s, 2, 8, 23);
    sheet.put(s);
  }
}

/** The last touch, once a sheet is whole. */
export function finish(sheet: Sheet, scale: number): Sheet { brushed(sheet, Math.max(1, Math.round(1.2 * scale))); paper(sheet, 10, 7, 60); return sheet; }

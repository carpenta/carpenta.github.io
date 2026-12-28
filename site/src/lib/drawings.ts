import type { DrawingId } from '../data/types';

/**
 * 첫 화면의 그림을 SVG 문자열로 만든다. 빌드할 때 한 번 돌고, 씨앗이 고정이라 결과가 늘 같다.
 * 색은 styles/story.css의 클래스가 정한다.
 */
export type Point = [x: number, y: number];
export type Curve = [Point, Point, Point, Point];
type Random = () => number;

export const randomFrom = (seed: number): Random => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const round = (n: number) => +n.toFixed(1);
export const range = (n: number) => [...Array(n).keys()];

export function shuffle(n: number, random: Random): number[] {
  const order = range(n);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** 0…n-1의 자리를 -1…1로 편다. */
export const spread = (place: number, n: number) => (place / (n - 1)) * 2 - 1;

const dots = (points: Point[], cls: string, width: number) =>
  `<path class="${cls}" d="${points.map(([x, y]) => `M${round(x)} ${round(y)}h0`).join('')}" stroke-width="${width}" stroke-linecap="round"/>`;
const strokes = (parts: string[], cls: string, width: number) => `<path class="${cls}" d="${parts.join('')}" stroke-width="${width}"/>`;
const text = (x: number, y: number, content: string, cls = '', anchor = '') =>
  `<text class="lb${cls && ` ${cls}`}" x="${x}" y="${y}"${anchor && ` text-anchor="${anchor}"`}>${content}</text>`;

/* ---------- 경력의 장 다섯. 모두 720×450 ----------
   …Shapes는 다 그려진 그림의 자리를 정한다. 여기서는 SVG로 쓰고, 스크롤로 움직일 때는 scenes.ts가 같은 자리를 쓴다. */

const marks = (...parts: string[]) => `<g class="marks">${parts.join('')}</g>`;

export const GATE = 440;

/** 점들이 문을 지나고, 빨간 점은 문 앞에서 떨어져 쌓인다. */
export function spamShapes() {
  const random = randomFrom(11);
  const lanes = range(66).map((lane) => {
    const y = 34 + lane * 4.5;
    let x = random() * 14;
    const phase = random() * 6;
    const wave = 0.01 + random() * 0.012;
    const flying: { x: number; tail: number; size: number; caught: boolean }[] = [];
    while (x < GATE - 9) {
      const tail = 5 + random() * 13;
      const caught = random() < 0.16;
      flying.push({ x, tail, caught, size: caught ? 0 : Math.floor(random() * 3) });
      x += 11 + random() * 15;
    }
    const cleared: number[] = [];
    for (let q = GATE + 18 + (lane % 2) * 8; q < 716; q += 16) cleared.push(q);
    return { y, flying, cleared, at: (along: number) => y + Math.sin(along * wave + phase) * 9 * (1 - along / GATE) };
  });
  const falling = range(230).map((i) => ({
    fall: Math.pow(random(), 0.8),
    drift: Math.pow(random(), 2.2),
    tail: i % 2 ? 4 + random() * 10 : 0,
  }));
  const heap = range(520).map(() => {
    const u = (random() + random() + random()) / 1.5 - 1;
    return { x: GATE - 16 + u * 170, up: random() * 48 * Math.exp(-u * u * 5) };
  });
  return { lanes, falling, heap };
}
export const fallAt = (fall: number, drift: number): Point => [GATE - 7 - drift * (26 - fall * 12), 40 + fall * 346];
export const HEAP_FLOOR = 427;

function spam(): string {
  const { lanes, falling, heap } = spamShapes();
  const passing: Point[][] = [[], [], []];
  const caught: Point[] = [];
  const passingTails: string[] = [];
  const caughtTails: string[] = [];
  for (const lane of lanes) {
    for (const dot of lane.flying) {
      const y = lane.at(dot.x);
      (dot.caught ? caught : passing[dot.size]).push([dot.x, y]);
      (dot.caught ? caughtTails : passingTails).push(`M${round(dot.x)} ${round(y)}h-${round(dot.tail)}`);
    }
  }
  for (const { fall, drift, tail } of falling) {
    const [x, y] = fallAt(fall, drift);
    caught.push([x, y]);
    if (tail) caughtTails.push(`M${round(x)} ${round(y)}v-${round(tail)}`);
  }
  const cleared = lanes.flatMap((lane) => lane.cleared.map((q): Point => [q, lane.y]));
  const clearedTails = cleared.map(([x, y]) => `M${x} ${round(y)}h-10`);

  return marks(strokes(passingTails, 'k t2', 0.7), strokes(clearedTails, 'k t2', 0.7), strokes(caughtTails, 'r t2', 0.8),
    dots(passing[0], 'k', 1.7), dots(passing[1], 'k', 2.2), dots(passing[2], 'k', 2.8), dots(cleared, 'k', 2.2),
    dots(caught, 'r', 2.4), dots(heap.map(({ x, up }): Point => [x, HEAP_FLOOR - up]), 'r', 2.1),
    strokes([`M${GATE} 22V340`], 'k', 1.6), strokes([`M${GATE + 5} 22V340`], 'k t', 0.7));
}

/** 왼쪽 기록 하나가 오른쪽 기록 하나와 짝지어진다. */
export function payShapes() {
  const random = randomFrom(403359580);
  const count = 74;
  const widths = range(count).map(() => 40 + random() * 196);
  const match = range(count);
  for (let i = 0; i < count; i++) {
    const j = Math.min(count - 1, Math.max(0, i + Math.round((random() - 0.5) * 26)));
    [match[i], match[j]] = [match[j], match[i]];
  }
  const yOf = (i: number) => 52 + i * 4.9;
  return widths.map((width, i) => ({ width, from: yOf(i), to: yOf(match[i]), place: match[i] / count }));
}

function pay([logs, records]: string[]): string {
  const pairs = payShapes();
  const left = pairs.map(({ width, from }) => `M${round(252 - width)} ${from}H252`);
  const right = pairs.map(({ width, to }) => `M468 ${to}h${round(width)}`);
  const threads = pairs.map(({ from, to }) => `M260 ${from}C340 ${from} 380 ${to} 460 ${to}`);
  const ends = [260, 460].flatMap((x) => pairs.map(({ from }): Point => [x, from]));

  return marks(strokes(left, 'k', 2.1), strokes(right, 'k', 2.1), strokes(threads, 'k t', 0.7), dots(ends, 'k', 2.4))
    + text(252, 32, logs, '', 'end') + text(468, 32, records);
}

/** 흩어진 선이 점 78개와 450개의 두 덩어리로 모인다. */
export function dataShapes() {
  const random = randomFrom(1260283602);
  const block = (count: number, columns: number, left: number, top: number, from: number, to: number) => {
    const source = shuffle(count, random);
    return range(count).map((i) => {
      const y = top + Math.floor(i / columns) * 8.4;
      const start = from + ((source[i] + 0.5) / count) * (to - from);
      const curve: Curve = [[0, start], [170 + random() * 110, start], [250 + random() * 70, y], [left - 10, y]];
      return { curve, dot: [left + (i % columns) * 8.4, y] as Point, order: i / count };
    });
  };
  return [...block(78, 6, 476, 30, 14, 130), ...block(450, 25, 476, 196, 160, 430)];
}

function data([perSecond, before, after]: string[]): string {
  const records = dataShapes();
  const threads = records.map(({ curve: [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] }) =>
    `M${x0} ${round(y0)}C${round(x1)} ${round(y1)} ${round(x2)} ${round(y2)} ${x3} ${round(y3)}`);

  return '<defs><linearGradient id="thread-fade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="470" y2="0">'
    + '<stop class="gs" offset="0" stop-opacity=".1"/><stop class="gs" offset=".55" stop-opacity=".42"/><stop class="gs" offset="1" stop-opacity=".95"/></linearGradient></defs>'
    + marks(`<path stroke="url(#thread-fade)" stroke-width=".6" d="${threads.join('')}"/>`, dots(records.map(({ dot }) => dot), 'k', 4.2))
    + text(546, 78, perSecond) + text(546, 112, before, 'n') + text(472, 382, perSecond) + text(472, 416, after, 'n');
}

/** 하루 시계 두 개. 눈금 하나가 5분이고 하나만 빨갛다. */
export const CLOCK = { centers: [186, 534], y: 236, radius: 156, hub: 82, ticks: 288 };
export const onClock = (day: number, angle: number, r: number): Point => [CLOCK.centers[day] + Math.sin(angle) * r, CLOCK.y - Math.cos(angle) * r];
/** 두 시계의 눈금 576개를 시간순으로. 첫 눈금이 빨간 5분이다. */
export const clockTicks = () => CLOCK.centers.flatMap((_, day) => range(CLOCK.ticks).map((i) => ({
  day,
  angle: ((i + 0.5) / CLOCK.ticks) * 2 * Math.PI,
  length: i % 72 === 0 ? 34 : i % 12 === 0 ? 25 : 15,
  hour: i % 12 === 0,
})));

function infra([wholeDay, firstDay, secondDay, fiveMinutes]: string[]): string {
  const { centers, y: cy, radius, hub } = CLOCK;
  const line = (day: number, angle: number, inner: number, outer: number) =>
    [inner, outer].map((r, end) => `${end ? 'L' : 'M'}${onClock(day, angle, r).map(round).join(' ')}`).join('');
  const [first, ...rest] = clockTicks();
  const ticks = rest.filter(({ hour }) => !hour).map(({ day, angle, length }) => line(day, angle, radius - length, radius));
  const hours = rest.filter(({ hour }) => hour).map(({ day, angle, length }) => line(day, angle, radius - length, radius));
  const rings = centers.flatMap((cx) => [hub, radius + 5].map((r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 -${2 * r} 0`));
  const labels = centers.map((cx, day) =>
    [[0, -1, 0], [1, 0, 6], [0, 1, 12], [-1, 0, 18]].map(([dx, dy, hour]) => text(cx + dx * 103, cy + dy * 103 + 5, String(hour), 'hr', 'middle')).join('')
    + text(cx, cy + 4, wholeDay, 'n', 'middle') + text(cx, cy + 32, day ? secondDay : firstDay, '', 'middle')).join('');

  return marks(strokes(ticks, 'k', 1.25), strokes(hours, 'k', 2), strokes(rings, 'k t', 0.8),
    `<path class="r" d="${line(0, first.angle, radius - 34, radius + 26)}" stroke-width="3.4"/>`)
    + text(198, 42, fiveMinutes, 'n rt') + labels;
}

/** 0.01초 한 칸씩, 위는 320칸 아래는 85칸. `.run`은 기다려 보기 단추가 움직인다. */
export const BARS = { unit: 2.08, left: 27, width: 18.6, rows: [{ count: 320, top: 94 }, { count: 85, top: 242 }] };
export const barAt = (i: number, top: number): Point => [BARS.left + Math.floor(i / 10) * BARS.unit * 10, top + (i % 10) * 7.6];
export const axisLines = () => {
  const { left, unit } = BARS;
  return [
    [left, 360, left + 320 * unit, 360],
    ...range(4).map((s) => [left + s * 100 * unit, 352, left + s * 100 * unit, 368]),
    ...range(33).map((i) => [left + i * 10 * unit, 356, left + i * 10 * unit, 360]),
  ];
};

function ai([before, beforeTime, after, afterTime, second]: string[]): string {
  const { unit, left, width, rows } = BARS;
  const bars = ({ count, top }: { count: number; top: number }) => range(count).map((i) => {
    const [x, y] = barAt(i, top);
    return `M${round(x)} ${y}h${width}`;
  });
  const axis = axisLines().map(([x1, y1, x2, y2]) => (y1 === y2 ? `M${x1} ${y1}H${round(x2)}` : `M${round(x1)} ${y1}V${y2}`));
  const title = (y: number, name: string, time: string) => text(left, y, `${name} <tspan dx="4" class="n">${time}</tspan>`);

  return marks(`<g class="run before">${strokes(bars(rows[0]), 'k', 3.4)}</g><g class="run after">${strokes(bars(rows[1]), 'yl', 3.4)}</g>`,
    strokes(axis, 'k t', 1))
    + title(72, before, beforeTime) + title(220, after, afterTime)
    + range(4).map((s) => text(round(left + s * 100 * unit), 394, `${s}${second}`, 's', s ? 'middle' : 'start')).join('');
}

const DRAWINGS: Record<DrawingId, (labels: string[]) => string> = { spam, pay, data, infra, ai };

export const drawing = (id: DrawingId, labels: string[]) => DRAWINGS[id](labels);

/* ---------- 여러 가닥으로 엮은 노선 ---------- */

/** 색이 다른 다섯 묶음으로 나눈 가닥. */
const bundle = (strands: string[]) =>
  range(5).map((tone) => `<path class="s${tone}" d="${strands.filter((_, k) => k % 5 === tone).join('')}"/>`).join('');

/** 첫 화면 노선. 가닥이 역마다 원 안(±5)으로 모였다가 그 사이에서 퍼진다. */
function weave(seed: number, count: number, stops: number[], vertical: boolean, [swell, jitter]: Point): string {
  const random = randomFrom(seed);
  const drift = [-7, 9, -10, 6, -8, 10, -6, 8, -8, 6];
  const orders = stops.map(() => shuffle(count, random));
  const at = (along: number, across: number) => (vertical ? `${round(across)} ${round(along)}` : `${round(along)} ${round(across)}`);

  return bundle(range(count).map((k) => {
    let from = 50 + spread(orders[0][k], count) * 5;
    let d = `M${at(stops[0], from)}`;
    for (let s = 0; s < stops.length - 1; s++) {
      const start = stops[s];
      const length = stops[s + 1] - start;
      const middle = 50 + drift[s] * (vertical ? 0.5 : 1) + spread(orders[s + 1][k], count) * (swell + random() * jitter);
      const to = 50 + spread(orders[(s * 3 + 2) % orders.length][k], count) * 5;
      d += `C${at(start + 0.2 * length, from)} ${at(start + 0.22 * length, middle)} ${at(start + (0.46 + random() * 0.08) * length, middle)}`
        + `S${at(start + 0.8 * length, to)} ${at(start + length, to)}`;
      from = to;
    }
    return d;
  }));
}

/** 가로 노선(700×100, 7칸 격자의 역 가운데)과 폰의 세로 노선(100×500, 역 다섯과 첫 회사 제목까지). */
export const routeAcross = weave(2054824132, 60, [50, 150, 250, 450, 650, 750, 850, 950], false, [20, 18]);
export const routeDown = weave(1630488893, 16, [50, 150, 250, 350, 450, 622.6], true, [7, 5]);

export interface CableOptions {
  seed: number;
  /** 물결의 수. 구간이 길수록 크게 준다. */
  waves: number;
  /** 양 끝에서 모이는 구간의 비율. */
  gather?: number;
  /** 모이지 않고 흘러 나가는 쪽. */
  open?: 'top' | 'bottom';
}

/** 경력 사이를 잇는 세로 노선(40×1000, 세로로 늘려 쓴다). 양 끝은 원 안으로 모인다. */
export function cable({ seed, waves, gather = 0.09, open }: CableOptions): string {
  const random = randomFrom(seed);
  const count = 14;
  const steps = Math.round(18 + waves * 12);
  const heads = shuffle(count, random);
  const tails = shuffle(count, random);
  const ease = (t: number) => {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
  };

  return bundle(range(count).map((k) => {
    const wide = 3.5 + random() * 3.5;
    const narrow = 1.5 + random() * 2.5;
    const phase1 = random() * 6.28;
    const phase2 = random() * 6.28;
    const wave1 = waves * (1 + (k % 2) * 0.5);
    const wave2 = waves * (1.6 + (k % 3) * 0.4);
    const head = spread(heads[k], count) * 4.6;
    const tail = spread(tails[k], count) * 4.6;
    const xs = range(steps + 1).map((i) => {
      const t = i / steps;
      const loose = (open === 'top' ? 1 : ease(t / gather)) * (open === 'bottom' ? 1 : ease((1 - t) / gather));
      return 20 + head + (tail - head) * t + loose * (wide * Math.sin(6.283 * wave1 * t + phase1) + narrow * Math.sin(6.283 * wave2 * t + phase2));
    });
    const step = 1000 / steps;
    const slope = (i: number) => (i === 0 || i === steps ? 0 : (xs[i + 1] - xs[i - 1]) / 2);
    let d = `M${round(xs[0])} 0C${round(xs[0])} ${round(step / 3)}`;
    for (let i = 1; i <= steps; i++) {
      d += `${i > 1 ? 'S' : ' '}${round(xs[i] - slope(i) / 3)} ${round(i * step - step / 3)} ${round(xs[i])} ${round(i * step)}`;
    }
    return d;
  }));
}

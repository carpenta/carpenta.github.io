import type { DrawingId } from '../data/types';

/**
 * 첫 화면의 그림을 SVG 문자열로 만든다. 빌드할 때 한 번 돌고, 씨앗이 고정이라 결과가 늘 같다.
 * 색은 styles/story.css의 클래스가 정한다.
 */
type Point = [x: number, y: number];
type Random = () => number;

const randomFrom = (seed: number): Random => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const round = (n: number) => +n.toFixed(1);
const range = (n: number) => [...Array(n).keys()];

function shuffle(n: number, random: Random): number[] {
  const order = range(n);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/** 0…n-1의 자리를 -1…1로 편다. */
const spread = (place: number, n: number) => (place / (n - 1)) * 2 - 1;

const dots = (points: Point[], cls: string, width: number) =>
  `<path class="${cls}" d="${points.map(([x, y]) => `M${round(x)} ${round(y)}h0`).join('')}" stroke-width="${width}" stroke-linecap="round"/>`;
const strokes = (parts: string[], cls: string, width: number) => `<path class="${cls}" d="${parts.join('')}" stroke-width="${width}"/>`;
const text = (x: number, y: number, content: string, cls = '', anchor = '') =>
  `<text class="lb${cls && ` ${cls}`}" x="${x}" y="${y}"${anchor && ` text-anchor="${anchor}"`}>${content}</text>`;

/* ---------- 경력의 장 다섯. 모두 720×450 ---------- */

/** 점들이 문을 지나고, 빨간 점은 문 앞에서 떨어져 쌓인다. */
function spam(): string {
  const random = randomFrom(11);
  const gate = 440;
  const passing: Point[][] = [[], [], []];
  const caught: Point[] = [];
  const cleared: Point[] = [];
  const heap: Point[] = [];
  const passingTails: string[] = [];
  const caughtTails: string[] = [];
  const clearedTails: string[] = [];

  for (let lane = 0; lane < 66; lane++) {
    const y = 34 + lane * 4.5;
    let x = random() * 14;
    const phase = random() * 6;
    const wave = 0.01 + random() * 0.012;
    while (x < gate - 9) {
      const wavy = y + Math.sin(x * wave + phase) * 9 * (1 - x / gate);
      const tail = `M${round(x)} ${round(wavy)}h-${round(5 + random() * 13)}`;
      if (random() < 0.16) {
        caught.push([x, wavy]);
        caughtTails.push(tail);
      } else {
        passing[Math.floor(random() * 3)].push([x, wavy]);
        passingTails.push(tail);
      }
      x += 11 + random() * 15;
    }
    for (let q = gate + 18 + (lane % 2) * 8; q < 716; q += 16) {
      cleared.push([q, y]);
      clearedTails.push(`M${q} ${round(y)}h-10`);
    }
  }
  for (let i = 0; i < 230; i++) {
    const fall = Math.pow(random(), 0.8);
    const x = gate - 7 - Math.pow(random(), 2.2) * (26 - fall * 12);
    const y = 40 + fall * 346;
    caught.push([x, y]);
    if (i % 2) caughtTails.push(`M${round(x)} ${round(y)}v-${round(4 + random() * 10)}`);
  }
  for (let i = 0; i < 520; i++) {
    const u = (random() + random() + random()) / 1.5 - 1;
    const height = 48 * Math.exp(-u * u * 5);
    heap.push([gate - 16 + u * 170, 427 - random() * height]);
  }

  return strokes(passingTails, 'k t2', 0.7) + strokes(clearedTails, 'k t2', 0.7) + strokes(caughtTails, 'r t2', 0.8)
    + dots(passing[0], 'k', 1.7) + dots(passing[1], 'k', 2.2) + dots(passing[2], 'k', 2.8) + dots(cleared, 'k', 2.2)
    + dots(caught, 'r', 2.4) + dots(heap, 'r', 2.1)
    + strokes([`M${gate} 22V340`], 'k', 1.6) + strokes([`M${gate + 5} 22V340`], 'k t', 0.7);
}

/** 왼쪽 기록 하나가 오른쪽 기록 하나와 짝지어진다. */
function pay([logs, records]: string[]): string {
  const random = randomFrom(403359580);
  const count = 74;
  const yOf = (i: number) => 52 + i * 4.9;
  const widths = range(count).map(() => 40 + random() * 196);
  const match = range(count);
  for (let i = 0; i < count; i++) {
    const j = Math.min(count - 1, Math.max(0, i + Math.round((random() - 0.5) * 26)));
    [match[i], match[j]] = [match[j], match[i]];
  }
  const left = widths.map((w, i) => `M${round(252 - w)} ${yOf(i)}H252`);
  const right = widths.map((w, i) => `M468 ${yOf(match[i])}h${round(w)}`);
  const threads = widths.map((_, i) => `M260 ${yOf(i)}C340 ${yOf(i)} 380 ${yOf(match[i])} 460 ${yOf(match[i])}`);
  const ends = [260, 460].flatMap((x) => widths.map((_, i): Point => [x, yOf(i)]));

  return strokes(left, 'k', 2.1) + strokes(right, 'k', 2.1) + strokes(threads, 'k t', 0.7) + dots(ends, 'k', 2.4)
    + text(252, 32, logs, '', 'end') + text(468, 32, records);
}

/** 흩어진 선이 점 78개와 450개의 두 덩어리로 모인다. */
function data([perSecond, before, after]: string[]): string {
  const random = randomFrom(1260283602);
  const points: Point[] = [];
  const threads: string[] = [];
  const block = (count: number, columns: number, left: number, top: number, from: number, to: number) => {
    const source = shuffle(count, random);
    for (let i = 0; i < count; i++) {
      const y = top + Math.floor(i / columns) * 8.4;
      const start = from + ((source[i] + 0.5) / count) * (to - from);
      points.push([left + (i % columns) * 8.4, y]);
      threads.push(`M0 ${round(start)}C${round(170 + random() * 110)} ${round(start)} ${round(250 + random() * 70)} ${round(y)} ${left - 10} ${round(y)}`);
    }
  };
  block(78, 6, 476, 30, 14, 130);
  block(450, 25, 476, 196, 160, 430);

  return '<defs><linearGradient id="thread-fade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="470" y2="0">'
    + '<stop class="gs" offset="0" stop-opacity=".1"/><stop class="gs" offset=".55" stop-opacity=".42"/><stop class="gs" offset="1" stop-opacity=".95"/></linearGradient></defs>'
    + `<path stroke="url(#thread-fade)" stroke-width=".6" d="${threads.join('')}"/>` + dots(points, 'k', 4.2)
    + text(546, 78, perSecond) + text(546, 112, before, 'n') + text(472, 382, perSecond) + text(472, 416, after, 'n');
}

/** 하루 시계 두 개. 눈금 하나가 5분이고 하나만 빨갛다. */
function infra([wholeDay, firstDay, secondDay, fiveMinutes]: string[]): string {
  const radius = 156;
  const ticks: string[] = [];
  const hours: string[] = [];
  const rings: string[] = [];
  let labels = '';
  let marked = '';
  [186, 534].forEach((cx, day) => {
    const cy = 236;
    for (let i = 0; i < 288; i++) {
      const angle = ((i + 0.5) / 288) * 2 * Math.PI;
      const tick = (inner: number, outer: number) => [inner, outer]
        .map((r, end) => `${end ? 'L' : 'M'}${round(cx + Math.sin(angle) * r)} ${round(cy - Math.cos(angle) * r)}`).join('');
      if (day === 0 && i === 0) {
        marked = `<path class="r" d="${tick(radius - 34, radius + 26)}" stroke-width="3.4"/>`;
        continue;
      }
      const length = i % 72 === 0 ? 34 : i % 12 === 0 ? 25 : 15;
      (i % 12 === 0 ? hours : ticks).push(tick(radius - length, radius));
    }
    for (const r of [82, radius + 5]) rings.push(`M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 -${2 * r} 0`);
    for (const [dx, dy, hour] of [[0, -1, 0], [1, 0, 6], [0, 1, 12], [-1, 0, 18]]) {
      labels += text(cx + dx * 103, cy + dy * 103 + 5, String(hour), 'hr', 'middle');
    }
    labels += text(cx, cy + 4, wholeDay, 'n', 'middle') + text(cx, cy + 32, day ? secondDay : firstDay, '', 'middle');
  });
  return strokes(ticks, 'k', 1.25) + strokes(hours, 'k', 2) + strokes(rings, 'k t', 0.8) + marked + text(198, 42, fiveMinutes, 'n rt') + labels;
}

/** 0.01초 한 칸씩, 위는 320칸 아래는 85칸. `.run`은 기다려 보기 단추가 움직인다. */
function ai([before, beforeTime, after, afterTime, second]: string[]): string {
  const unit = 2.08;
  const left = 27;
  const bars = (count: number, top: number) => range(count).map((i) => `M${round(left + Math.floor(i / 10) * unit * 10)} ${top + (i % 10) * 7.6}h18.6`);
  const seconds = range(4).map((s) => `M${round(left + s * 100 * unit)} 352V368`);
  const tenths = range(33).map((i) => `M${round(left + i * 10 * unit)} 356V360`);
  const title = (y: number, name: string, time: string) => text(left, y, `${name} <tspan dx="4" class="n">${time}</tspan>`);

  return `<g class="run before">${strokes(bars(320, 94), 'k', 3.4)}</g><g class="run after">${strokes(bars(85, 242), 'yl', 3.4)}</g>`
    + strokes([`M${left} 360H${round(left + 320 * unit)}`, ...seconds, ...tenths], 'k t', 1)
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

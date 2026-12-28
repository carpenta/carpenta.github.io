import type { DrawingId } from '../data/types';
import {
  axisLines, barAt, BARS, CLOCK, clockTicks, dataShapes, fallAt, GATE, HEAP_FLOOR, onClock, payShapes, spamShapes,
  type Curve, type Point,
} from './drawings';

/**
 * 스크롤로 움직이는 그림. 진행 p(0…1)에 맞는 한 장면을 720×450 캔버스에 그린다.
 * p가 1이면 drawings.ts의 다 그려진 그림과 같다. 글자는 캔버스 위의 SVG에 그대로 있다.
 */
export interface Brush {
  ctx: CanvasRenderingContext2D;
  /** story.css의 --mark, --alert, 노란 칸의 색. */
  mark: string;
  alert: string;
  lit: string;
}
type Scene = (brush: Brush, p: number) => void;

export const clamp = (n: number) => Math.max(0, Math.min(1, n));
export const ease = (n: number) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const wrap = (n: number, period: number) => ((n % period) + period) % period;

type Line = [x1: number, y1: number, x2: number, y2: number];

function lines({ ctx }: Brush, list: Line[], color: string, width: number, alpha = 1): void {
  if (!list.length) return;
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (const [x1, y1, x2, y2] of list) {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.stroke();
}

function dots({ ctx }: Brush, list: Point[], color: string, size: number): void {
  if (!list.length) return;
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [x, y] of list) {
    ctx.moveTo(x + size / 2, y);
    ctx.arc(x, y, size / 2, 0, 7);
  }
  ctx.fill();
}

/** 곡선의 처음부터 t까지. 마지막 점이 곧 t의 자리다. */
function upTo([a, b, c, d]: Curve, t: number): Curve {
  const between = (p: Point, q: Point): Point => [mix(p[0], q[0], t), mix(p[1], q[1], t)];
  const ab = between(a, b);
  const bc = between(b, c);
  const abc = between(ab, bc);
  return [a, ab, abc, between(abc, between(bc, between(c, d)))];
}

function curves({ ctx }: Brush, list: Curve[], color: string | CanvasGradient, width: number, alpha = 1): void {
  if (!list.length) return;
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (const [a, b, c, d] of list) {
    ctx.moveTo(...a);
    ctx.bezierCurveTo(...b, ...c, ...d);
  }
  ctx.stroke();
}

/** 흐름이 왼쪽에서 문까지 와서, 빨간 점은 떨어져 쌓이고 나머지는 지나간다. */
function spam(): Scene {
  const { lanes, falling, heap } = spamShapes();
  // 점들은 문까지의 거리를 두 번 흘러 온다. 두 번째 바퀴의 끝이 다 그려진 그림이다.
  const journey = GATE * 2;
  return (brush, p) => {
    const front = p * journey;
    const behind = journey - front;
    const passing: Point[][] = [[], [], []];
    const caught: Point[] = [];
    const cleared: Point[] = [];
    const passingTails: Line[] = [];
    const caughtTails: Line[] = [];
    const clearedTails: Line[] = [];
    for (const lane of lanes) {
      for (const dot of lane.flying) {
        const x = wrap(dot.x - behind, GATE);
        if (x > front) continue;
        const y = lane.at(x);
        (dot.caught ? caught : passing[dot.size]).push([x, y]);
        (dot.caught ? caughtTails : passingTails).push([x, y, x - dot.tail, y]);
      }
      for (const place of [lane.cleared[0] - 16, ...lane.cleared]) {
        const x = place + wrap(front, 16);
        if (x <= GATE + 10 || x > front || x >= 716) continue;
        cleared.push([x, lane.y]);
        clearedTails.push([x, lane.y, x - 10, lane.y]);
      }
    }
    const reach = (front - GATE) / 190;
    for (const { fall, drift, tail } of falling) {
      const now = wrap(fall - (1 - p) * 4, 1);
      if (now > reach) continue;
      const [x, y] = fallAt(now, drift);
      caught.push([x, y]);
      if (tail) caughtTails.push([x, y, x, y - tail]);
    }
    // 첫 점이 바닥에 닿은 뒤부터 쌓인다.
    const piled = clamp((front - GATE - 180) / (GATE - 180));
    const height = Math.sqrt(piled);
    const pile = heap.slice(0, Math.round(piled * heap.length)).map(({ x, up }): Point => [x, HEAP_FLOOR - up * height]);

    lines(brush, passingTails, brush.mark, 0.7, 0.34);
    lines(brush, clearedTails, brush.mark, 0.7, 0.34);
    lines(brush, caughtTails, brush.alert, 0.8, 0.34);
    passing.forEach((list, size) => dots(brush, list, brush.mark, [1.7, 2.2, 2.8][size]));
    dots(brush, cleared, brush.mark, 2.2);
    dots(brush, caught, brush.alert, 2.4);
    dots(brush, pile, brush.alert, 2.1);
    lines(brush, [[GATE, 22, GATE, 340]], brush.mark, 1.6);
    lines(brush, [[GATE + 5, 22, GATE + 5, 340]], brush.mark, 0.7, 0.6);
  };
}

/** 양쪽 기록이 펼쳐지고, 위에서부터 하나씩 짝을 찾아간다. */
function pay(): Scene {
  const pairs = payShapes();
  return (brush, p) => {
    const bars: Line[] = [];
    const threads: Curve[] = [];
    const ends: Point[] = [];
    pairs.forEach(({ width, from, to, place }, i) => {
      const order = i / pairs.length;
      const left = ease((p - order * 0.22) / 0.14);
      const right = ease((p - 0.06 - place * 0.22) / 0.14);
      if (left) bars.push([252 - width * left, from, 252, from]);
      if (right) bars.push([468, to, 468 + width * right, to]);
      const joined = ease((p - 0.3 - order * 0.5) / 0.2);
      if (!joined) return;
      const thread = upTo([[260, from], [340, from], [380, to], [460, to]], joined);
      threads.push(thread);
      ends.push([260, from], thread[3]);
    });
    lines(brush, bars, brush.mark, 2.1);
    curves(brush, threads, brush.mark, 0.7, 0.6);
    dots(brush, ends, brush.mark, 2.4);
  };
}

/** 같은 시간 동안 위에는 78건, 아래에는 450건이 들어와 쌓인다. */
function data(): Scene {
  const records = dataShapes();
  return (brush, p) => {
    const threads: Curve[] = [];
    const points: Point[] = [];
    for (const { curve, dot, order } of records) {
      const t = (p - order * 0.6) / 0.38;
      if (t <= 0) continue;
      const drawn = t >= 0.8 ? curve : upTo(curve, ease(t / 0.8));
      threads.push(drawn);
      const settled = ease((t - 0.8) / 0.2);
      points.push([mix(drawn[3][0], dot[0], settled), mix(drawn[3][1], dot[1], settled)]);
    }
    // SVG의 #thread-fade와 같은 그러데이션.
    const fade = brush.ctx.createLinearGradient(0, 0, 470, 0);
    const [r, g, b] = brush.mark.match(/[\d.]+/g) ?? [];
    for (const [offset, alpha] of [[0, 0.1], [0.55, 0.42], [1, 0.95]]) fade.addColorStop(offset, `rgba(${r}, ${g}, ${b}, ${alpha})`);
    curves(brush, threads, fade, 0.6);
    dots(brush, points, brush.mark, 4.2);
  };
}

/** 바늘이 두 시계를 돌며 48시간을 채우고, 끝에 5분 눈금 하나가 빨갛게 솟는다. */
function infra(): Scene {
  const { centers, y: cy, radius, hub } = CLOCK;
  const ticks = clockTicks();
  const line = (day: number, angle: number, inner: number, outer: number): Line => [...onClock(day, angle, inner), ...onClock(day, angle, outer)];
  return (brush, p) => {
    const { ctx } = brush;
    const passed = clamp(p / 0.82) * ticks.length;
    const rise = ease((p - 0.84) / 0.14);
    const lit: Line[][] = [[], []];
    const ahead: Line[][] = [[], []];
    ticks.forEach(({ day, angle, length, hour }, i) => {
      if (i === 0 && rise > 0) return;
      (i < passed ? lit : ahead)[hour ? 1 : 0].push(line(day, angle, radius - length, radius));
    });
    centers.forEach((cx, day) => {
      const turn = clamp((passed - day * CLOCK.ticks) / CLOCK.ticks) * 2 * Math.PI;
      if (!turn) return;
      // 지나간 시간의 부채꼴. 다 돈 뒤에는 옅어져 사라진다.
      ctx.fillStyle = brush.mark;
      ctx.globalAlpha = 0.09 * (1 - rise);
      ctx.beginPath();
      ctx.arc(cx, cy, radius, -Math.PI / 2, turn - Math.PI / 2);
      ctx.arc(cx, cy, hub, turn - Math.PI / 2, -Math.PI / 2, true);
      ctx.fill();
      if (turn < 2 * Math.PI) lines(brush, [line(day, turn, hub, radius + 5)], brush.mark, 1.6);
    });
    [1.25, 2].forEach((width, hour) => {
      lines(brush, ahead[hour], brush.mark, width, 0.2);
      lines(brush, lit[hour], brush.mark, width);
    });
    ctx.strokeStyle = brush.mark;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 0.8;
    for (const cx of centers) {
      for (const r of [hub, radius + 5]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, 7);
        ctx.stroke();
      }
    }
    if (rise > 0) lines(brush, [line(0, ticks[0].angle, radius - 34, mix(radius, radius + 26, rise))], brush.alert, mix(2, 3.4, rise));
  };
}

/** 두 줄이 같은 빠르기로 차오르고, 아래는 0.85초에 먼저 끝난다. */
function ai(): Scene {
  const axis = axisLines() as Line[];
  const rows = BARS.rows.map(({ count, top }) => Array.from({ length: count }, (_, i): Line => {
    const [x, y] = barAt(i, top);
    return [x, y, x + BARS.width, y];
  }));
  return (brush, p) => {
    const passed = Math.round(clamp(p / 0.94) * rows[0].length);
    rows.forEach((bars, row) => {
      const color = row ? brush.lit : brush.mark;
      lines(brush, bars.slice(passed), color, 3.4, 0.16);
      lines(brush, bars.slice(0, passed), color, 3.4);
    });
    lines(brush, axis, brush.mark, 1, 0.6);
    if (passed > 0 && passed < rows[0].length) {
      const x = BARS.left + passed * BARS.unit;
      lines(brush, [[x, 84, x, 368]], brush.mark, 1.2, 0.7);
    }
  };
}

/** 부르면 그림의 자리를 한 번 계산해 두고, 장면을 그리는 함수를 돌려준다. */
export const SCENES: Record<DrawingId, () => Scene> = { spam, pay, data, infra, ai };

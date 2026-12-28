import { describe, expect, it } from 'vitest';
import { chapters } from '../../src/data/story';
import { cable, drawing, routeAcross, routeDown } from '../../src/lib/drawings';

const draw = (id: (typeof chapters)[number]['id'], locale: 'ko' | 'en' = 'ko') => {
  const chapter = chapters.find((c) => c.id === id);
  if (!chapter) throw new Error(id);
  return drawing(id, chapter.drawing.labels.map((label) => label[locale]));
};
/** 그 클래스의 path마다 그리는 조각(M…)의 수. */
const marks = (svg: string, cls: string) =>
  [...svg.matchAll(new RegExp(`<path class="${cls}" d="([^"]*)"`, 'g'))].map(([, d]) => (d.match(/M/g) ?? []).length);

describe('chapter pictures', () => {
  it('draws exactly the amounts the captions promise', () => {
    // 점 하나 = 1건: 78건과 450건
    expect(marks(draw('data'), 'k')).toEqual([78 + 450]);
    // 눈금 하나 = 5분: 48시간이면 576칸, 그중 하나가 빨갛다
    const [ticks, hours] = marks(draw('infra'), 'k');
    expect(ticks + hours).toBe(575);
    expect(marks(draw('infra'), 'r')).toEqual([1]);
    // 한 칸 = 0.01초: 3.2초와 0.85초
    expect(marks(draw('ai'), 'k')).toEqual([320]);
    expect(marks(draw('ai'), 'yl')).toEqual([85]);
  });

  it('pairs every payment log with one record', () => {
    const ends = [...draw('pay').matchAll(/M260 ([\d.]+)C340 \1 380 ([\d.]+) 460 \2/g)];
    expect(ends).toHaveLength(74);
    expect(new Set(ends.map(([, from]) => from)).size).toBe(74);
    expect(new Set(ends.map(([, , to]) => to)).size).toBe(74);
  });

  it('writes every label in the picture, in both languages', () => {
    for (const chapter of chapters) {
      for (const locale of ['ko', 'en'] as const) {
        const svg = draw(chapter.id, locale);
        expect(svg).not.toMatch(/undefined|NaN/);
        for (const label of chapter.drawing.labels) expect(svg, chapter.id).toContain(label[locale]);
      }
    }
  });
});

describe('route', () => {
  /** 가닥마다 지나는 좌표를 차례로. */
  const strands = (svg: string) => [...svg.matchAll(/M[^M"]*/g)].map(([d]) => (d.match(/-?[\d.]+/g) ?? []).map(Number));

  it('is drawn the same on every build', () => {
    expect(cable({ seed: 5, waves: 2 })).toBe(cable({ seed: 5, waves: 2 }));
    expect(draw('spam')).toBe(draw('spam'));
  });

  it('gathers every strand inside the circle at both ends', () => {
    for (const waves of [0.6, 1, 2.4]) {
      const all = strands(cable({ seed: 11, waves }));
      expect(all).toHaveLength(14);
      for (const points of all) {
        expect(Math.abs(points[0] - 20)).toBeLessThan(5);
        expect(Math.abs(points[points.length - 2] - 20)).toBeLessThan(5);
      }
    }
    // 가로 노선은 y가, 세로 노선은 x가 가운데(50) 언저리에서 시작하고 끝난다.
    for (const points of strands(routeAcross)) expect(Math.abs(points[1] - 50)).toBeLessThanOrEqual(5);
    for (const points of strands(routeDown)) expect(Math.abs(points[points.length - 2] - 50)).toBeLessThanOrEqual(5);
  });
});

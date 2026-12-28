// The 27 chapters in the order of the Korean 2022 revised middle-school curriculum (중1 from 2025, 중2 from 2026,
// 중3 from 2027). Titles are English; each Korean unit name shows on a long press.
import type { S } from './types';

export interface Entry {
  id: string;
  year: 1 | 2 | 3;
  /** The English title and the Korean unit's name. */
  title: S;
}

export const OUTLINE: readonly Entry[] = [
  { id: 'prime-factorization', year: 1, title: ['Prime Factorization', '소인수분해'] },
  { id: 'integers-rationals', year: 1, title: ['Integers and Rational Numbers', '정수와 유리수'] },
  { id: 'expressions', year: 1, title: ['Using Letters in Expressions', '문자의 사용과 식'] },
  { id: 'linear-equations', year: 1, title: ['Linear Equations', '일차방정식'] },
  { id: 'coordinate-plane', year: 1, title: ['The Coordinate Plane and Graphs', '좌표평면과 그래프'] },
  { id: 'basic-figures', year: 1, title: ['Points, Lines and Angles', '기본 도형'] },
  { id: 'constructions-congruence', year: 1, title: ['Constructions and Congruence', '작도와 합동'] },
  { id: 'plane-figures', year: 1, title: ['Properties of Plane Figures', '평면도형의 성질'] },
  { id: 'solid-figures', year: 1, title: ['Properties of Solid Figures', '입체도형의 성질'] },
  { id: 'organizing-data', year: 1, title: ['Organizing and Reading Data', '자료의 정리와 해석'] },

  { id: 'repeating-decimals', year: 2, title: ['Rational Numbers and Repeating Decimals', '유리수와 순환소수'] },
  { id: 'exponents-polynomials', year: 2, title: ['Exponents and Polynomials', '식의 계산'] },
  { id: 'linear-inequalities', year: 2, title: ['Linear Inequalities', '일차부등식'] },
  { id: 'systems-of-equations', year: 2, title: ['Systems of Linear Equations', '연립일차방정식'] },
  { id: 'linear-functions', year: 2, title: ['Linear Functions and Their Graphs', '일차함수와 그래프'] },
  { id: 'functions-and-equations', year: 2, title: ['Linear Functions and Linear Equations', '일차함수와 일차방정식의 관계'] },
  { id: 'triangles-quadrilaterals', year: 2, title: ['Properties of Triangles and Quadrilaterals', '삼각형과 사각형의 성질'] },
  { id: 'similarity', year: 2, title: ['Similar Figures', '도형의 닮음'] },
  { id: 'pythagorean-theorem', year: 2, title: ['The Pythagorean Theorem', '피타고라스 정리'] },
  { id: 'probability', year: 2, title: ['Counting and Probability', '경우의 수와 확률'] },

  { id: 'square-roots', year: 3, title: ['Square Roots and Real Numbers', '제곱근과 실수'] },
  { id: 'factoring', year: 3, title: ['Multiplying and Factoring Polynomials', '다항식의 곱셈과 인수분해'] },
  { id: 'quadratic-equations', year: 3, title: ['Quadratic Equations', '이차방정식'] },
  { id: 'quadratic-functions', year: 3, title: ['Quadratic Functions and Their Graphs', '이차함수와 그래프'] },
  { id: 'trig-ratios', year: 3, title: ['Trigonometric Ratios', '삼각비'] },
  { id: 'circles', year: 3, title: ['Properties of Circles', '원의 성질'] },
  { id: 'statistics', year: 3, title: ['Spread, Box Plots and Correlation', '산포도와 상관관계'] },
];

export const YEARS: readonly { year: 1 | 2 | 3; title: S }[] = [
  { year: 1, title: ['Year 1', '중학교 1학년'] },
  { year: 2, title: ['Year 2', '중학교 2학년'] },
  { year: 3, title: ['Year 3', '중학교 3학년'] },
];

/** The chapter's number in the book, 1 to 27. */
export const chapterNo = (id: string): number => OUTLINE.findIndex((e) => e.id === id) + 1;
export const entryOf = (id: string): Entry | undefined => OUTLINE.find((e) => e.id === id);

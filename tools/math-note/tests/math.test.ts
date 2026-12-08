import { describe, expect, it } from 'vitest';
import { MATH_LONG, mathPieces, mathPlain, parseMath } from '../src/math';

// The pieces a line of math is set in: each stays on one line, and a narrow phone breaks only between them.
const pieces = (src: string) => mathPieces(parseMath(src)).map(mathPlain);

describe('where math may break on a narrow phone', () => {
  it('breaks after each relation, which stays at the end of its line', () => {
    expect(pieces('3x = x + 40')).toEqual(['3x =', 'x + 40']);
    expect(pieces('a ≤ b < c')).toEqual(['a ≤', 'b <', 'c']);
  });

  it('keeps a stretch between relations whole while it is short, signs and all', () => {
    expect(pieces('(3x - 2y)^2 = (3x)^2 - 2 × 3x × 2y + (2y)^2 = 9x^2')).toEqual(['(3x − 2y)² =', '(3x)² − 2 × 3x × 2y + (2y)² =', '9x²']);
  });

  it('breaks a long stretch after its signs too, but never inside brackets or after a minus sign that starts a number', () => {
    const long = '(a + 1) + (a + 2) + (a + 3) + (a + 4) - 10 × (-3)';
    expect(mathPlain(parseMath(long)).length).toBeGreaterThan(MATH_LONG);
    expect(pieces(long)).toEqual(['(a + 1) +', '(a + 2) +', '(a + 3) +', '(a + 4) −', '10 ×', '(−3)']);
  });

  it('keeps a condition in brackets whole', () => {
    expect(pieces('\\sqrt{a^2b} = a\\sqrt{b} (a > 0, b > 0)')).toEqual(['√(a²b) =', 'a√(b) (a > 0, b > 0)']);
  });

  it('breaks a list after its commas, but keeps a point such as (2, -3) whole', () => {
    expect(pieces('1, 2, 4, 5')).toEqual(['1,', '2,', '4,', '5']);
    expect(pieces('A(2, -3)')).toEqual(['A(2, −3)']);
  });

  it('keeps fractions and roots whole, and loses no part of the line', () => {
    const src = '\\frac{1}{2} + \\sqrt{3} = x';
    expect(pieces(src)).toEqual(['1/2 + √(3) =', 'x']);
    expect(pieces(src).join(' ')).toBe(mathPlain(parseMath(src)));
  });
});

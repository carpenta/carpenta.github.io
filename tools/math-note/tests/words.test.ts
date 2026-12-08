import { describe, expect, it } from 'vitest';
import { termsIn, type Term } from '../src/words';

const TERMS: Term[] = [['factor', '인수'], ['prime factor', '소인수'], ['prime', '소수'], ['base', '밑'], ['square root', '제곱근'], ['radical sign', '근호']];

describe('the key words in a sentence', () => {
  it('finds whole words and their plurals, in the order they come', () => {
    expect(termsIn('The bases are equal, and 2 is a factor.', TERMS)).toEqual([['base', '밑'], ['factor', '인수']]);
    expect(termsIn('Its factors are 1 and 7.', TERMS)).toEqual([['factor', '인수']]);
  });

  it('lets a longer word stand for a shorter one inside it', () => {
    expect(termsIn('Each **prime factor** of 12 is small.', TERMS)).toEqual([['prime factor', '소인수']]);
    expect(termsIn('A prime has two factors.', TERMS).map(([en]) => en)).toEqual(['prime', 'factor']);
  });

  it('finds no word inside another word, and at most four', () => {
    expect(termsIn('Basement and refactored.', TERMS)).toEqual([]);
    expect(termsIn('prime, base, factor, square root, prime factor', TERMS)).toHaveLength(4);
  });
});

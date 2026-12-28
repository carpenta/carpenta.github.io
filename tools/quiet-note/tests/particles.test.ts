import { describe, expect, it } from 'vitest';
import { particle } from '../src/particles';

describe('particle', () => {
  it('takes the first form after a final consonant', () => {
    expect(particle('사랑', '이')).toBe('이');
    expect(particle('사랑', '을')).toBe('을');
    expect(particle('가족 건강', '과')).toBe('과');
  });

  it('takes the second form after a syllable with no final consonant', () => {
    expect(particle('목자', '이')).toBe('가');
    expect(particle('목자', '을')).toBe('를');
    expect(particle('감사', '과')).toBe('와');
    expect(particle('동생과 화해', '과')).toBe('와');
  });

  it('gives both forms when the word does not end in a Hangul syllable', () => {
    expect(particle('Psalm 23', '을')).toBe('을(를)');
    expect(particle('AI', '과')).toBe('과(와)');
    expect(particle('', '이')).toBe('이(가)');
  });
});

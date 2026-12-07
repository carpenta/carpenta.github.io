import { describe, expect, it } from 'vitest';
import { classify, linkFirst, openLink, plain, plainIndex, snip, targetKey, targetLabel, targetsIn, tokenize } from '../src/links';

describe('links', () => {
  it('reads a link to a page, a day, a passage, and one with words of its own', () => {
    const tokens = tokenize('[[용서]]와 [[2026-11-30]], [[롬 5:8]] 그리고 [[동생과 화해|동생]]');
    const links = tokens.filter((t) => t.kind === 'link');
    expect(links.map((t) => t.kind === 'link' && [t.target.kind, t.label])).toEqual([
      ['page', '용서'], ['date', '11월 30일'], ['passage', '롬 5:8'], ['page', '동생'],
    ]);
    expect(plain('[[용서]]와 [[2026-11-30]]에 쓴 것')).toBe('용서와 11월 30일에 쓴 것');
  });

  it('reads a bare reference as a link to its passage, and keeps the words around it', () => {
    const tokens = tokenize('사랑이 먼저다. 롬 5:8과 같은 말.');
    expect(tokens.map((t) => t.kind)).toEqual(['text', 'link', 'text']);
    const link = tokens[1];
    expect(link.kind === 'link' && link.bare && link.label).toBe('롬 5:8');
    expect(link.kind === 'link' && targetKey(link.target)).toBe('passage:rom 5');
  });

  it('keys every verse of a chapter as the chapter, a day by its date, a page by its name', () => {
    expect(targetKey(classify('롬 5:8'))).toBe(targetKey(classify('로마서 5장')));
    expect(targetKey(classify('2026-11-30'))).toBe('date:2026-11-30');
    expect(targetKey(classify(' 용서 '))).toBe('page:용서');
    expect(targetLabel(classify('2026-11-30'))).toBe('11월 30일');
    // A date that is no day is a page's name.
    expect(classify('2026-02-30').kind).toBe('page');
  });

  it('lists the targets of a text in order', () => {
    expect(targetsIn('[[용서]] 롬 5:8 [[용서]]').map(targetKey)).toEqual(['page:용서', 'passage:rom 5', 'page:용서']);
    expect(targetsIn('[[ ]] 빈 괄호와 [[|]]')).toEqual([{ kind: 'page', name: '' }]);
  });

  it('finds a name standing outside any link, particles and all, and links the first', () => {
    const text = '[[용서]]를 구했다. 오늘도 용서를 생각했다.';
    expect(plainIndex(text, '용서')).toBe(text.indexOf('용서를 생각'));
    expect(linkFirst('아버지는 용서를 묻지도 않고', '용서')).toBe('아버지는 [[용서]]를 묻지도 않고');
    expect(linkFirst('[[용서]]만 있다', '용서')).toBeNull();
    expect(plainIndex('아무것도', '')).toBe(-1);
  });

  it('cuts a line around a word for a list, the word apart to set bold', () => {
    expect(snip('세는 것을 그만두는 것이 [[용서]]다.', '용서')).toEqual({ before: '세는 것을 그만두는 것이 ', match: '용서', after: '다.' });
    const long = snip(`${'가'.repeat(40)} 용서 ${'나'.repeat(60)}`, '용서');
    expect(long.before.startsWith('…')).toBe(true);
    expect(long.after.endsWith('…')).toBe(true);
    expect(snip('줄\n바꿈', '없는 말')).toEqual({ before: '', match: '', after: '줄 바꿈' });
  });

  it('sees the [[ still open at the caret, and what was typed after it', () => {
    expect(openLink('오늘 [[용', 7)).toEqual({ start: 3, query: '용' });
    expect(openLink('오늘 [[', 5)).toEqual({ start: 3, query: '' });
    expect(openLink('[[용서]] 다음', 9)).toBeNull();
    expect(openLink('[[용서|', 6)).toBeNull();
  });
});

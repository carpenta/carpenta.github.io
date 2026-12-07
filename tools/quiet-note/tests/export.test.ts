import { describe, expect, it } from 'vitest';
import { dailyNote, exportName, obsidianLink, toMarkdown, vaultFiles, vaultZip } from '../src/export';
import { classify } from '../src/links';
import { emptyEntry, newPage, type Entry } from '../src/notes';
import { crc32, zipStore } from '../src/zip';

const entry = (date: string, extra: Partial<Entry> = {}): Entry => ({ ...emptyEntry(date), updatedAt: 1, ...extra });

describe('the Obsidian export', () => {
  it('writes links Obsidian follows: a passage to its chapter\'s file at its verse, a bare reference too', () => {
    expect(obsidianLink(classify('롬 5:8'), '롬 5:8')).toBe('[[로마서 5장#8절|롬 5:8]]');
    expect(obsidianLink(classify('시 23'), null)).toBe('[[시편 23편|시 23]]');
    expect(toMarkdown('롬 5:8과 같은 말. [[2026-11-30]]에 쓴 [[용서]], [[동생과 화해|동생]].')).toBe('[[로마서 5장#8절|롬 5:8]]과 같은 말. [[2026-11-30]]에 쓴 [[용서]], [[동생과 화해|동생]].');
  });

  it('writes a day as a daily note: properties with quoted links, the passage, the verse quoted, the three parts', () => {
    const note = dailyNote(entry('2026-12-07', {
      passage: { book: 'jhn', chapter: 3, from: 16, to: 21, version: 'GAE' },
      verse: '하나님이 세상을 이처럼 사랑하사',
      seen: '롬 5:8과 같은 말. [[용서]]와 이어진다.',
      todo: '연락하기',
      todoDone: 'done',
      prayer: '[[동생과 화해]]: 용기를.',
    }), [newPage('동생과 화해', 'prayer', '2026-10-03', 1)]);
    expect(note).toBe([
      '---',
      'date: 2026-12-07',
      'passage: "[[요한복음 3장]]"',
      'version: 개역개정',
      'topics:',
      '  - "[[용서]]"',
      'prayers:',
      '  - "[[동생과 화해]]"',
      'todo: 했음',
      '---',
      '',
      '# 요한복음 3장 16~21절',
      '',
      '> 하나님이 세상을 이처럼 사랑하사',
      '>',
      '> — [[요한복음 3장#16절|요 3:16-21]], 개역개정',
      '',
      '## 보인 것',
      '',
      '[[로마서 5장#8절|롬 5:8]]과 같은 말. [[용서]]와 이어진다.',
      '',
      '## 오늘 할 일',
      '',
      '연락하기',
      '',
      '## 기도',
      '',
      '[[동생과 화해]]: 용기를.',
      '',
    ].join('\n'));
  });

  it('writes a file a chapter with a heading a verse named, a file a page, and an empty one for a topic only linked', () => {
    const entries = [
      entry('2026-12-07', { seen: '롬 5:8 [[용서]] [[새 주제]]' }),
      entry('2026-11-30', { passage: { book: 'rom', chapter: 5, from: 8, to: null, version: 'GAE' }, prayer: '[[동생과 화해]]' }),
    ];
    const pages = [
      { ...newPage('동생과 화해', 'prayer', '2026-10-03', 1), status: 'answered' as const, answers: [{ date: '2026-11-02', text: '먼저\n연락이 왔다' }] },
      { ...newPage('용서', 'topic', '2026-11-30', 1), memo: '일곱 번씩 일흔 번' },
      { ...newPage('로마서 5장', 'passage', '2026-11-30', 1), memo: '화평' },
    ];
    const files = Object.fromEntries(vaultFiles(entries, pages).map((f) => [f.path, f.text]));
    expect(Object.keys(files).sort()).toEqual([
      '묵상 노트/daily/2026-11-30.md', '묵상 노트/daily/2026-12-07.md', '묵상 노트/passages/로마서 5장.md',
      '묵상 노트/prayers/동생과 화해.md', '묵상 노트/topics/새 주제.md', '묵상 노트/topics/용서.md',
    ]);
    expect(files['묵상 노트/passages/로마서 5장.md']).toBe('화평\n\n## 8절\n\n- [[2026-11-30]]\n- [[2026-12-07]]\n');
    expect(files['묵상 노트/prayers/동생과 화해.md']).toBe('---\nstatus: 응답\nstarted: 2026-10-03\n---\n\n## 응답\n\n- 2026-11-02: 먼저 연락이 왔다\n');
    expect(files['묵상 노트/topics/용서.md']).toBe('---\ncreated: 2026-11-30\n---\n\n일곱 번씩 일흔 번\n');
    expect(files['묵상 노트/topics/새 주제.md']).toBe('');
    expect(exportName(new Date(2026, 11, 7))).toBe('quiet-note-obsidian-2026-12-07.zip');
  });
});

describe('the zip', () => {
  it('computes CRC-32 as zip readers check it', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
    expect(crc32(new Uint8Array())).toBe(0);
  });

  it('stores each file whole under its UTF-8 name, with a central directory that finds it', () => {
    const text = new TextEncoder().encode('## 보인 것\n');
    const zip = zipStore([{ path: '묵상 노트/daily/2026-12-07.md', data: text }, { path: 'b.md', data: new Uint8Array() }], new Date(2026, 11, 7, 6, 42, 10));
    const view = new DataView(zip.buffer);
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    expect(view.getUint16(6, true) & 0x0800).toBe(0x0800);
    expect(view.getUint16(8, true)).toBe(0);
    expect(view.getUint32(14, true)).toBe(crc32(text));
    const nameLength = view.getUint16(26, true);
    expect(new TextDecoder().decode(zip.slice(30, 30 + nameLength))).toBe('묵상 노트/daily/2026-12-07.md');
    expect(new TextDecoder().decode(zip.slice(30 + nameLength, 30 + nameLength + text.length))).toBe('## 보인 것\n');
    // The date: 2026-12-07 06:42:10.
    expect(view.getUint16(10, true)).toBe((6 << 11) | (42 << 5) | 5);
    expect(view.getUint16(12, true)).toBe(((2026 - 1980) << 9) | (12 << 5) | 7);
    const end = zip.length - 22;
    expect(view.getUint32(end, true)).toBe(0x06054b50);
    expect(view.getUint16(end + 10, true)).toBe(2);
    const central = view.getUint32(end + 16, true);
    expect(view.getUint32(central, true)).toBe(0x02014b50);
    expect(view.getUint32(central + 42, true)).toBe(0);
  });

  it('zips the whole vault', () => {
    const zip = vaultZip([entry('2026-12-07', { seen: '[[용서]]' })], [], new Date(2026, 11, 7));
    expect(new DataView(zip.buffer).getUint16(zip.length - 22 + 10, true)).toBe(2);
  });
});

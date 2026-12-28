import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { tools } from '../../src/data/tools';

const path = (relative: string) => fileURLToPath(new URL(`../../${relative}`, import.meta.url));
const read = (relative: string) => readFileSync(path(relative), 'utf8');

describe('font pieces', () => {
  const css = read('src/styles/pretendard.css');
  const faces = css.match(/@font-face\s*{[^}]*}/g) ?? [];
  const urls = faces.map((face) => face.match(/url\(([^)]+)\)/)?.[1] ?? '');

  it('declares every shipped piece once and ships every declared piece', () => {
    expect(faces.length).toBeGreaterThan(50);
    expect(new Set(urls).size).toBe(urls.length);
    const shipped = readdirSync(path('public/fonts/pretendard')).map((file) => `/fonts/pretendard/${file}`);
    expect([...urls].sort()).toEqual(shipped.sort());
  });

  it('limits every piece to its own characters', () => {
    for (const face of faces) expect(face).toMatch(/unicode-range:\s*U\+/);
  });

  it('is the only font source of the site and the résumé, and keeps its license', () => {
    for (const file of ['src/styles/global.css', 'src/styles/resume.css']) {
      expect(read(file), file).toContain("@import './pretendard.css';");
      expect(read(file), file).not.toContain('@font-face');
    }
    expect(existsSync(path('public/fonts/PretendardVariable.woff2'))).toBe(false);
    expect(read('public/fonts/LICENSE.txt')).toContain('SIL OPEN FONT LICENSE');
    for (const url of urls) expect(statSync(path(`public${url}`)).size, url).toBeLessThan(100_000);
  });
});

describe('pictures', () => {
  it('has one small screenshot for every tool, described in both languages, and none left over', () => {
    expect(readdirSync(path('public/shots')).sort()).toEqual(tools.map((tool) => `${tool.slug}.webp`).sort());
    for (const tool of tools) {
      expect(tool.imageAlt?.ko, tool.slug).toMatch(/[가-힣]/);
      expect(tool.imageAlt?.en, tool.slug).toMatch(/^[^가-힣]+$/);
      expect(statSync(path(`public/shots/${tool.slug}.webp`)).size, tool.slug).toBeLessThan(60_000);
    }
  });

  it('has a 1200×630 share picture for each language', () => {
    for (const locale of ['ko', 'en']) {
      const png = readFileSync(path(`public/og/${locale}.png`));
      expect(png.subarray(1, 4).toString('latin1')).toBe('PNG');
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
      expect(png.length, locale).toBeLessThan(300_000);
    }
  });
});

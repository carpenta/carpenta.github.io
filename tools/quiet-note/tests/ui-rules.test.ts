import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHAPES, SIZES } from '../src/icon-set';

// The design system's rules, read from the source as text: a plain white page. Ink for the words, one colour (쪽빛) for
// what is pressed and where you are, nothing drawn that is not information; what is read is set in a serif, a verse a
// paragraph with its number hanging in the margin.
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const raw = read('src/style.css');
const css = raw.replace(/\/\*[\s\S]*?\*\//g, '');
const rules = (text: string) => [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1].trim().replace(/\s+/g, ' '), body: m[2] }));
const declared = (property: string) => rules(css)
  .filter(({ selector }) => selector !== ':root')
  .flatMap(({ selector, body }) => [...body.matchAll(new RegExp(`(?:^|;)\\s*(${property})\\s*:\\s*([^;]+)`, 'g'))].map((m) => ({ selector, property: m[1], value: m[2].trim().replace(/\s*!important$/, '') })));
const root = rules(css).filter(({ selector }) => selector === ':root').map(({ body }) => body).join(';');
const body = (selector: string) => rules(css).find((r) => r.selector === selector)?.body ?? '';
const sources = () => readdirSync(new URL('../src/', import.meta.url)).filter((f) => f.endsWith('.ts'));

describe('the stylesheet', () => {
  it('takes every colour and shade from the palette block', () => {
    const literal = rules(css).filter(({ selector, body }) => selector !== ':root' && /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(body)).map(({ selector }) => selector);
    expect(literal).toEqual([]);
  });

  it('names the page\'s colours once, in the palette block: white, ink, and 쪽빛 the one colour', () => {
    for (const [name, value] of [['paper', '#ffffff'], ['ink', '#1b1c1f'], ['ink-soft', '#6f7278'], ['rule', '#e6e7ea'], ['rule-strong', '#8a8e95'], ['accent', '#2b4a9e'], ['warn', '#b3261e']]) {
      expect(root, name).toMatch(new RegExp(`--${name}: ${value};`));
    }
  });

  it('is a light page only: the paper is paper, whatever the phone\'s setting (a night screen is a later release)', () => {
    expect(root).toMatch(/color-scheme: only light/);
    expect(css).not.toMatch(/prefers-color-scheme/);
  });

  it('takes every weight from the two tokens', () => {
    expect(css).toMatch(/--w-text: 400; --w-head: 600;/);
    expect(declared('font-weight').filter(({ value }) => !/^var\(--w-(text|head)\)$/.test(value))).toEqual([]);
  });

  it('takes every size from the five type tokens', () => {
    expect(css).toMatch(/--t-xs: \.6875rem; --t-s: \.8125rem; --t-m: \.9375rem; --t-l: 1\.0625rem; --t-xl: 1\.75rem;/);
    expect(declared('font-size').filter(({ value }) => !/^var\(--t-(xs|s|m|l|xl)\)$/.test(value))).toEqual([]);
  });

  it('takes every family from the two tokens: the sans for the app and what is written, the serif for the verses alone', () => {
    expect(declared('font-family').filter(({ value }) => !/^var\(--f-(sans|serif)\)$/.test(value))).toEqual([]);
    expect(declared('font-family').filter(({ value }) => value === 'var(--f-serif)').map(({ selector }) => selector)).toEqual(['.verse-text']);
    expect(read('src/fonts.css')).not.toMatch(/Figures|digits/);
  });

  it('rounds with three radii: a control, a sheet, and the dot under a written day', () => {
    expect(css).toMatch(/--r-ctl: 8px; --r-sheet: 14px; --r-dot: 50%;/);
    const corner = /^(var\(--r-(ctl|sheet|dot)\)|0)$/;
    expect(declared('border-radius').filter(({ value }) => !value.split(/\s+/).every((part) => corner.test(part)))).toEqual([]);
  });

  it('is a plain white page: no cover, no gilt, no ribbons, no drop cap, the bars and sheets white as the page', () => {
    expect(css).not.toMatch(/leather|gilt|fore-edge|ribbon|dropcap|--gold|--red\b/);
    expect(existsSync(new URL('../src/leather.svg', import.meta.url))).toBe(false);
    expect(read('src/main.ts')).not.toMatch(/ribbon|dropcap/);
    expect(body('html, body')).toMatch(/background: var\(--paper\);/);
    for (const bar of ['.top', '.tabbar', '.toolbar', 'dialog.sheet', '.update-prompt']) expect(body(bar), bar).toMatch(/background: var\(--paper\);/);
    // Shade only under what lies over the page.
    expect(declared('box-shadow').map(({ selector }) => selector).sort()).toEqual(['.suggest', '.write:focus', 'dialog.sheet']);
  });

  it('writes on plain lines 28px apart over one hairline, and sets the verses in the serif, each number in the margin', () => {
    expect(root).toMatch(/--line: 28px;/);
    expect(read('src/editor.ts')).toContain('const LINE = 28;');
    expect(body('.textbox')).toMatch(/border-bottom: 1px solid var\(--rule\);/);
    expect(body('.textbox')).not.toMatch(/gradient|--f-serif/);
    expect(body('.verse-text')).toMatch(/font-family: var\(--f-serif\);/);
    expect(body('.verse-text')).not.toMatch(/border/);
    // The number hangs left of the column by its own width and gap; the column is 28px in, room for three digits.
    expect(body('.verse-no')).toMatch(/width: 20px;\s*margin: 0 7px 0 -27px;/);
    expect(body('.verse-no')).toMatch(/color: var\(--accent\);/);
    expect(root).toMatch(/--edge: 28px;/);
  });

  it('defines each custom property once in a block, and reads only custom properties it defines', () => {
    for (const { body: block } of rules(css).filter(({ selector }) => selector === ':root')) {
      const names = [...block.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]);
      expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
    }
    const defined = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
    const used = [...new Set([...css.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]))];
    // --kb is set by the editor from the visual viewport, so the toolbar sits on the keyboard.
    expect(used.filter((name) => !defined.has(name) && name !== '--kb')).toEqual([]);
    expect(read('src/editor.ts')).toContain("'--kb'");
  });

  it('never transitions "all"', () => {
    expect(css).not.toMatch(/transition:\s*all|transition-property:\s*all|will-change:\s*all/);
  });

  it('sizes icons by role, each a token', () => {
    expect(SIZES).toEqual(['pill', 'ctl', 'nav']);
    for (const role of SIZES) expect(css, role).toMatch(new RegExp(`svg\\[data-size='${role}'\\] \\{ width: var\\(--ic-${role}\\); height: var\\(--ic-${role}\\); \\}`));
  });

  it('keeps Korean words whole, and fields at 17px so iOS does not zoom in', () => {
    expect(css).toMatch(/html:lang\(ko\) body \{ word-break: keep-all;/);
    expect(body('.textbox')).toMatch(/font-size: var\(--t-l\);/);
    expect(body('.text-input')).toMatch(/font-size: var\(--t-l\);/);
    expect(css).toMatch(/--t-l: 1\.0625rem;/);
  });

  it('hides the tab bar while writing, so the keyboard\'s toolbar has the foot of the screen', () => {
    expect(body('body[data-writing] .tabbar')).toMatch(/display: none;/);
  });

  it('turns the soft words to full ink when the phone asks for more contrast', () => {
    const more = /@media \(prefers-contrast: more\) \{\s*:root \{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(more).toContain(`--ink-soft: ${/--ink: (#[0-9a-f]{6});/.exec(root)?.[1]};`);
  });

  it('shows only characters the bundled fonts have: the app\'s own words all in KS X 1001, the subset of Pretendard it ships', () => {
    const ks = new Set<string>();
    const euckr = new TextDecoder('euc-kr');
    for (let lead = 0xa1; lead <= 0xfe; lead++) for (let trail = 0xa1; trail <= 0xfe; trail++) {
      const ch = euckr.decode(new Uint8Array([lead, trail]));
      if (ch.length === 1 && ch !== '�') ks.add(ch);
    }
    expect(ks.has('가') && ks.has('‘') && ks.has('·')).toBe(true);
    // Read but never shown: a byte-order mark stripped from loaded files, and in refs.ts the en dash a pasted reference
    // may carry and 힣, the end of the Hangul range its patterns match. export.ts writes Markdown files for Obsidian,
    // set in the reader's own font there, never in the app's.
    const parseOnly = new Set(['﻿', '–', '힣']);
    const shown = (text: string) => text.replace(/<!--[\s\S]*?-->/g, '').replace(/<title>[\s\S]*?<\/title>/, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    const texts = [read('index.html'), ...sources().filter((f) => f !== 'export.ts').map((f) => read(`src/${f}`))];
    const outside = new Set<string>();
    for (const text of texts) for (const ch of shown(text)) if (ch.charCodeAt(0) > 0x7e && !ks.has(ch) && !parseOnly.has(ch)) outside.add(ch);
    expect([...outside]).toEqual([]);
  });
});

describe('the page', () => {
  const html = read('index.html');

  it('keeps the CSP that allows no request beyond its own files', () => {
    expect(html).toContain(`content="default-src 'self'; script-src 'self'; connect-src 'none'; img-src 'self' data:; style-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'"`);
    expect(html).not.toMatch(/\sstyle="/);
    expect(html).not.toMatch(/https?:\/\//);
    // No <select>: Playwright's WebKit logs a CSP error for each one under style-src 'self' (Range Note's WEBKIT-QA).
    expect(html).not.toMatch(/<select\b/);
  });

  it('puts the white page in the browser\'s bar and under the iPhone\'s status bar, whose words stay dark', () => {
    expect(html).toMatch(/<meta name="theme-color" content="#ffffff" \/>/);
    expect(html).toMatch(/<meta name="apple-mobile-web-app-status-bar-style" content="default" \/>/);
    const manifest = JSON.parse(read('public/manifest.webmanifest'));
    expect(manifest.theme_color).toBe('#ffffff');
    expect(manifest.background_color).toBe('#ffffff');
    expect(manifest.lang).toBe('ko');
  });

  it('names only icons of the set, each with a size role', () => {
    const icons = [...html.matchAll(/<svg\b([^>]*)><\/svg>/g)].map((m) => m[1]);
    expect(icons.length).toBeGreaterThan(10);
    for (const attrs of icons) {
      expect(attrs).toMatch(/data-size="(pill|ctl|nav)"/);
      expect(Object.keys(SHAPES)).toContain(/data-icon="([\w-]+)"/.exec(attrs)?.[1]);
    }
  });

  it('puts 오늘, 이번 주, 기도 and 메뉴 in the tab bar, and the way back to the site in 메뉴', () => {
    const bar = /<nav class="tabbar"[\s\S]*?<\/nav>/.exec(html)?.[0] ?? '';
    for (const id of ['tab-day', 'tab-week', 'tab-prayers', 'menu-btn']) expect(bar).toContain(`id="${id}"`);
    const menu = /<dialog class="sheet" tabindex="-1" id="menu-sheet"[\s\S]*?<\/dialog>/.exec(html)?.[0] ?? '';
    expect(menu).toMatch(/<a class="btn" id="home-link" href="\.\.\/\.\.\/">/);
  });

  it('lets a sheet take focus itself as it opens, so no ring sits on its ✕ until the keyboard reaches it', () => {
    const sheets = [...html.matchAll(/<dialog\b[^>]*>/g)].map((m) => m[0]);
    expect(sheets.length).toBe(4);
    for (const sheet of sheets) expect(sheet).toContain('tabindex="-1"');
    expect(read('src/main.ts')).toMatch(/dialog\.showModal\(\);[\s\S]{0,400}?dialog\.focus\(\);/);
  });

  it('opens the 공회 성경 in a new tab that is told nothing of the page it came from', () => {
    const main = read('src/main.ts');
    expect(main).toMatch(/target: '_blank'/);
    expect(main).toMatch(/rel: 'noreferrer noopener'/);
    expect(read('src/refs.ts')).toContain('https://www.bskorea.or.kr/bible/korbibReadpage.php');
  });

  it('builds elements from nodes in the scripts, never from HTML strings', () => {
    for (const file of sources().filter((f) => f !== 'icons.ts')) {
      expect(read(`src/${file}`), file).not.toMatch(/\.innerHTML\s*=|insertAdjacentHTML|outerHTML\s*=/);
    }
  });

  it('ships both fonts\' licences beside them, and lists them in 정보', () => {
    for (const file of ['Pretendard-LICENSE.txt', 'NotoSerifKR-LICENSE.txt']) {
      expect(html).toContain(`./assets/${file}`);
      expect(read(`src/fonts/${file}`)).toMatch(/SIL OPEN FONT LICENSE/i);
    }
  });
});

import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HOLD_MS } from '../src/gloss';
import { SHAPES, SIZES } from '../src/icon-set';

// The design system's rules, read from the source as text: a school notebook bound in navy cloth, its leaf graph
// paper, the lessons read in a serif, a highlighter for the long press and a navy slip with the Korean.
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const raw = read('src/style.css');
const css = raw.replace(/\/\*[\s\S]*?\*\//g, '');
const rules = (text: string) => [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1].trim().replace(/\s+/g, ' ').replace(/^@media[^{]*$/, ''), body: m[2] }));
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

  it('names the notebook\'s colours once, in the palette block', () => {
    for (const [name, value] of [['navy', '#1d2b4c'], ['paper', '#fbfcfe'], ['grid', '#e8edf5'], ['ink', '#172038'], ['ink-soft', '#535d74'], ['rule', '#dbe1eb'], ['rule-strong', '#868fa3'], ['link', '#23489b'], ['hl', '#ffe25a']]) {
      expect(root, name).toMatch(new RegExp(`--${name}: ${value};`));
    }
  });

  it('is a light page only: paper is paper, whatever the phone\'s setting', () => {
    expect(root).toMatch(/color-scheme: only light/);
    expect(css).not.toMatch(/prefers-color-scheme/);
  });

  it('takes every weight from the two tokens', () => {
    expect(css).toMatch(/--w-text: 400; --w-head: 600;/);
    expect(declared('font-weight').filter(({ value }) => !/^var\(--w-(text|head)\)$/.test(value))).toEqual([]);
  });

  it('takes every size from the six type tokens', () => {
    expect(css).toMatch(/--t-xs: \.75rem; --t-s: \.8125rem; --t-m: \.9375rem; --t-l: 1\.0625rem; --t-xl: 1\.375rem; --t-xxl: 1\.875rem;/);
    expect(declared('font-size').filter(({ value }) => !/^var\(--t-(xs|s|m|l|xl|xxl)\)$/.test(value))).toEqual([]);
  });

  it('takes every family from the two tokens: the sans for the app\'s words and the reader\'s, the serif for the lessons', () => {
    expect(declared('font-family').filter(({ value }) => !/^var\(--f-(sans|serif)\)$/.test(value))).toEqual([]);
    for (const selector of ['.para', '.lesson-title', '.steps li', '.points li', '.math']) expect(body(selector), selector).toMatch(/font-family: var\(--f-serif\);/);
    expect(body('.write')).toMatch(/font-family: var\(--f-sans\);/);
  });

  it('rounds with five radii: the leaf, a control, a graph square, a sheet and the slip', () => {
    expect(css).toMatch(/--r-leaf: 4px; --r-ctl: 6px; --r-box: 2px; --r-sheet: 12px; --r-slip: 8px;/);
    const corner = /^(var\(--r-(leaf|ctl|box|sheet|slip)\)|0)$/;
    expect(declared('border-radius').filter(({ value }) => !value.split(/\s+/).every((part) => corner.test(part)))).toEqual([]);
  });

  it('weaves the cloth wherever it shows, and lays the leaf on it as graph paper', () => {
    expect(body('html, body, .top, .tabbar, .update-prompt')).toMatch(/background-color: var\(--navy\);\s*background-image: url\('\.\/cloth\.svg'\);/);
    expect(body('.leaf')).toMatch(/background-color: var\(--paper\);\s*background-image: var\(--graph\);\s*background-size: var\(--sq\) var\(--sq\);/);
    expect(root).toMatch(/--sq: 26px;/);
    // An XML comment cannot hold a double hyphen: one would stop the whole texture from loading.
    const comments = read('src/cloth.svg').match(/<!--[\s\S]*?-->/g) ?? [];
    expect(comments.length).toBeGreaterThan(0);
    for (const comment of comments) expect(comment.slice(4, -3)).not.toContain('--');
  });

  it('runs the highlighter across a held sentence in the time the press takes, and not at all for reduced motion', () => {
    expect(root).toMatch(new RegExp(`--hold: ${HOLD_MS}ms;`));
    expect(body('.s')).toMatch(/background-image: var\(--marker\);/);
    expect(body('.s')).toMatch(/background-size: 0 100%;/);
    expect(body('.s.pressing')).toMatch(/background-size: 100% 100%; transition: background-size var\(--hold\) linear;/);
    expect(body('.s.on')).toMatch(/background-size: 100% 100%;/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.s, \.s\.pressing \{ transition: none; \}/);
  });

  it('keeps the press the sentence\'s own: no selection and no callout menu', () => {
    expect(body('.s')).toMatch(/-webkit-user-select: none;\s*user-select: none;\s*-webkit-touch-callout: none;/);
  });

  it('defines each custom property once in a block, and reads only custom properties it defines', () => {
    for (const { body: block } of rules(css).filter(({ selector }) => selector === ':root')) {
      const names = [...block.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]);
      expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
    }
    const defined = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
    const used = [...new Set([...css.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]))];
    // --arrow-x is set by the slip from the sentence it opens under, so its arrow points there.
    expect(used.filter((name) => !defined.has(name) && name !== '--arrow-x')).toEqual([]);
    expect(read('src/gloss.ts')).toContain("'--arrow-x'");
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
    expect(css).toMatch(/\[lang='ko'\] \{ word-break: keep-all;/);
    expect(body('.write')).toMatch(/font-size: var\(--t-l\);/);
    expect(css).toMatch(/--t-l: 1\.0625rem;/);
  });

  it('turns the soft words to full ink when the phone asks for more contrast', () => {
    const more = /@media \(prefers-contrast: more\) \{\s*:root \{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(more).toContain(`--ink-soft: ${/--ink: (#[0-9a-f]{6});/.exec(root)?.[1]};`);
  });

  it('shows only characters the bundled fonts have: the app\'s own words in KS X 1001, the Pretendard subset it ships', () => {
    const ks = new Set<string>();
    const euckr = new TextDecoder('euc-kr');
    for (let lead = 0xa1; lead <= 0xfe; lead++) for (let trail = 0xa1; trail <= 0xfe; trail++) {
      const ch = euckr.decode(new Uint8Array([lead, trail]));
      if (ch.length === 1 && ch !== '�') ks.add(ch);
    }
    expect(ks.has('가') && ks.has('×')).toBe(true);
    // Read but never shown: a byte-order mark stripped from loaded files. The en dash of the IM titles is set in the
    // serif (the credits and a chapter's sources), which has it. The chapters' own text, and math.ts, which sets their
    // math (− for a minus sign, superscript digits in the plain text read out for a figure), are checked against the
    // serif in content.test.ts.
    const allowed = new Set(['﻿', '–']);
    const shown = (text: string) => text.replace(/<!--[\s\S]*?-->/g, '').replace(/<title>[\s\S]*?<\/title>/, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    const texts = [read('index.html'), ...sources().filter((f) => f !== 'math.ts').map((f) => read(`src/${f}`))];
    const outside = new Set<string>();
    for (const text of texts) for (const ch of shown(text)) if (ch.charCodeAt(0) > 0x7e && !ks.has(ch) && !allowed.has(ch)) outside.add(ch);
    expect([...outside]).toEqual([]);
    expect(body('.credits p')).toMatch(/font-family: var\(--f-serif\);/);
    expect(body('.sources a')).toMatch(/font-family: var\(--f-serif\);/);
  });
});

describe('the page', () => {
  const html = read('index.html');
  const main = read('src/main.ts');

  it('keeps the CSP that allows no request beyond its own files', () => {
    expect(html).toContain(`content="default-src 'self'; script-src 'self'; connect-src 'none'; img-src 'self' data:; style-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'"`);
    expect(html).not.toMatch(/\sstyle="/);
    expect(html).not.toMatch(/https?:\/\//);
    // No <select>: Playwright's WebKit logs a CSP error for each one under style-src 'self' (Range Note's WEBKIT-QA).
    expect(html).not.toMatch(/<select\b/);
  });

  it('is an English page, with the Korean slip marked as Korean', () => {
    expect(html).toMatch(/<html lang="en">/);
    expect(html).toMatch(/<p class="gloss-ko" id="gloss-ko" lang="ko"><\/p>/);
    expect(read('src/render.ts')).toMatch(/'data-ko': ko/);
  });

  it('puts the navy cloth in the browser\'s bar and the installed app', () => {
    expect(html).toMatch(/<meta name="theme-color" content="#1d2b4c" \/>/);
    const manifest = JSON.parse(read('public/manifest.webmanifest'));
    expect(manifest.theme_color).toBe('#1d2b4c');
    expect(manifest.background_color).toBe('#1d2b4c');
    expect(manifest.lang).toBe('en');
  });

  it('names only icons of the set, each with a size role', () => {
    const icons = [...html.matchAll(/<svg\b([^>]*)><\/svg>/g)].map((m) => m[1]);
    expect(icons.length).toBeGreaterThan(10);
    for (const attrs of icons) {
      expect(attrs).toMatch(/data-size="(pill|ctl|nav)"/);
      expect(Object.keys(SHAPES)).toContain(/data-icon="([\w-]+)"/.exec(attrs)?.[1]);
    }
  });

  it('puts Chapters, Notes, Words and Menu in the tab bar, and the way back to the site in Menu', () => {
    const bar = /<nav class="tabbar"[\s\S]*?<\/nav>/.exec(html)?.[0] ?? '';
    for (const id of ['tab-chapters', 'tab-notes', 'tab-words', 'menu-btn']) expect(bar).toContain(`id="${id}"`);
    const menu = /<dialog class="sheet" tabindex="-1" id="menu-sheet"[\s\S]*?<\/dialog>/.exec(html)?.[0] ?? '';
    expect(menu).toMatch(/<a class="btn" id="home-link" href="\.\.\/\.\.\/">/);
  });

  it('lets a sheet take focus itself as it opens, so no ring sits on its close button until the keyboard reaches it', () => {
    const sheets = [...html.matchAll(/<dialog\b[^>]*>/g)].map((m) => m[0]);
    expect(sheets.length).toBe(3);
    for (const sheet of sheets) expect(sheet).toContain('tabindex="-1"');
    expect(main).toMatch(/dialog\.showModal\(\);[\s\S]{0,400}?dialog\.focus\(\);/);
  });

  it('opens a source in a new tab that is told nothing of the page it came from', () => {
    expect(main).toMatch(/target: '_blank', rel: 'noreferrer noopener'/);
    expect(main.match(/target: '_blank'/g)).toHaveLength(2);
  });

  it('builds elements from nodes in the scripts, never from HTML strings', () => {
    for (const file of sources().filter((f) => f !== 'icons.ts')) {
      expect(read(`src/${file}`), file).not.toMatch(/\.innerHTML\s*=|insertAdjacentHTML|outerHTML\s*=/);
    }
  });

  it('ships both fonts\' licences beside them, and lists them in About', () => {
    for (const file of ['Pretendard-LICENSE.txt', 'NotoSerifKR-LICENSE.txt']) {
      expect(html).toContain(`./assets/${file}`);
      expect(read(`src/fonts/${file}`)).toMatch(/SIL OPEN FONT LICENSE/i);
    }
  });

  it('credits Illustrative Mathematics with the licence, and says the lessons were changed', () => {
    expect(main).toContain('authored by Illustrative Mathematics and licensed under ');
    expect(main).toContain("'https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0'");
    expect(main).toContain('originally developed by Open Up Resources');
    expect(main).toMatch(/Changes: the lessons were rewritten/);
    expect(main).toContain('not affiliated with or endorsed by Illustrative Mathematics or OpenStax');
  });
});

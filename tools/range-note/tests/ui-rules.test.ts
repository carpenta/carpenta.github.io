import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHAPES } from '../src/icon-set';

// The design system's rules, read from the source as text (Fairway Note's ui-rules, for this app's tokens).
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const css = read('src/style.css').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = (text: string) => [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1].trim().replace(/\s+/g, ' '), body: m[2] }));
const declared = (property: string) => rules(css)
  .filter(({ selector }) => selector !== ':root')
  .flatMap(({ selector, body }) => [...body.matchAll(new RegExp(`(?:^|;)\\s*(${property})\\s*:\\s*([^;]+)`, 'g'))].map((m) => ({ selector, value: m[2].trim().replace(/\s*!important$/, '') })));

describe('the stylesheet', () => {
  it('takes every colour from the palette block', () => {
    const literal = rules(css).filter(({ selector, body }) => selector !== ':root' && /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(body)).map(({ selector }) => selector);
    expect(literal).toEqual([]);
  });

  it('takes every weight from the three tokens', () => {
    expect(css).toMatch(/--w-value: 800; --w-label: 600; --w-help: 400;/);
    expect(declared('font-weight').filter(({ value }) => !/^var\(--w-(value|label|help)\)$/.test(value))).toEqual([]);
  });

  it('takes every size from the five type tokens', () => {
    expect(css).toMatch(/--t-s: \.8125rem; --t-m: \.9375rem; --t-l: 1\.0625rem; --t-xl: 1\.375rem; --t-2xl: 2\.125rem;/);
    expect(declared('font-size').filter(({ value }) => !/^var\(--t-(s|m|l|xl|2xl)\)$/.test(value))).toEqual([]);
  });

  it('rounds with three radii, and fully only what is as wide as it is tall', () => {
    expect(css).toMatch(/--r-round: 999px; --r-ctl: 12px; --r-card: 16px;/);
    const corner = /^(var\(--r-(round|ctl|card)\)|0)$/;
    expect(declared('border-radius').filter(({ value }) => !value.split(/\s+/).every((part) => corner.test(part)))).toEqual([]);
    const size = (body: string, prop: string) => new RegExp(`(?:^|;)\\s*${prop}: ([^;]+)`).exec(body)?.[1].trim();
    const round = rules(css).filter(({ body }) => /border-radius: var\(--r-round\)/.test(body));
    expect(round.length).toBeGreaterThan(0);
    expect(round.filter(({ body }) => !(size(body, 'width') && size(body, 'width') === size(body, 'height'))).map(({ selector }) => selector)).toEqual([]);
  });

  it('casts the two shadows only, on floating things', () => {
    expect(declared('box-shadow').filter(({ value }) => !/^var\(--sh-(float|sheet)\)$/.test(value)).map(({ selector }) => selector)).toEqual([]);
    expect(declared('box-shadow').map(({ selector }) => selector).sort()).toEqual(['.toast, .update-prompt', 'dialog.sheet']);
  });

  it('never transitions "all", and reads only custom properties it defines', () => {
    expect(css).not.toMatch(/transition:\s*all|transition-property:\s*all|will-change:\s*all/);
    const defined = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
    const used = [...new Set([...css.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1]))];
    expect(used.filter((name) => !defined.has(name))).toEqual([]);
  });

  it('keeps Korean words whole, and fields at 16px or more so iOS does not zoom in', () => {
    expect(css).toMatch(/html:lang\(ko\) body \{ word-break: keep-all;/);
    expect(css).toMatch(/\.field input, \.field textarea \{[^}]*font-size: var\(--t-l\);/);
  });
});

describe('the page', () => {
  const html = read('index.html');

  it('keeps the CSP that allows no request beyond its own files', () => {
    expect(html).toContain(`content="default-src 'self'; script-src 'self'; connect-src 'none'; img-src 'self' data:; style-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'"`);
    expect(html).not.toMatch(/\sstyle="/);
    expect(html).not.toMatch(/https?:\/\//);
    // No <select>: Playwright's WebKit logs a CSP error for each one under style-src 'self' (docs/WEBKIT-QA.md).
    expect(html).not.toMatch(/<select\b/);
  });

  it('names only icons of the set, each with a size role', () => {
    const icons = [...html.matchAll(/<svg\b([^>]*)><\/svg>/g)].map((m) => m[1]);
    expect(icons.length).toBeGreaterThan(10);
    for (const attrs of icons) {
      expect(attrs).toMatch(/data-size="(s|m|l)"/);
      expect(Object.keys(SHAPES)).toContain(/data-icon="([\w-]+)"/.exec(attrs)?.[1]);
    }
  });

  it('builds elements from nodes in the scripts, never from HTML strings', () => {
    for (const file of readdirSync(new URL('../src/', import.meta.url)).filter((f) => f.endsWith('.ts') && f !== 'icons.ts')) {
      expect(read(`src/${file}`), file).not.toMatch(/\.innerHTML\s*=|insertAdjacentHTML|outerHTML\s*=/);
    }
  });
});

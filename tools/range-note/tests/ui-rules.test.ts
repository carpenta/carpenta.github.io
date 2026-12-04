import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHAPES, SIZES } from '../src/icon-set';

// The design system's rules, read from the source as text. v2 moved the app onto Fairway Note's glass (its v39–v54): a
// painted range under dark glass, white type, a 1px lime edge on what is chosen and on the main action, one glow.
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const css = read('src/style.css').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = (text: string) => [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1].trim().replace(/\s+/g, ' '), body: m[2] }));
const declared = (property: string) => rules(css)
  .filter(({ selector }) => selector !== ':root')
  .flatMap(({ selector, body }) => [...body.matchAll(new RegExp(`(?:^|;)\\s*(${property})\\s*:\\s*([^;]+)`, 'g'))].map((m) => ({ selector, property: m[1], value: m[2].trim().replace(/\s*!important$/, '') })));
const root = rules(css).filter(({ selector }) => selector === ':root').map(({ body }) => body).join(';');

describe('the stylesheet', () => {
  it('takes every colour, shade and blur from the palette block', () => {
    const literal = rules(css).filter(({ selector, body }) => selector !== ':root' && /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|drop-shadow\(|blur\(/i.test(body)).map(({ selector }) => selector);
    expect(literal).toEqual([]);
  });

  it('is a dark page: native controls, the time fields among them, draw for a dark ground', () => {
    expect(root).toMatch(/color-scheme: dark/);
  });

  it('takes every weight from the three tokens', () => {
    expect(css).toMatch(/--w-value: 800; --w-label: 600; --w-help: 400;/);
    expect(declared('font-weight').filter(({ value }) => !/^var\(--w-(value|label|help)\)$/.test(value))).toEqual([]);
  });

  it('takes every size from the five type tokens', () => {
    expect(css).toMatch(/--t-s: \.8125rem; --t-m: \.9375rem; --t-l: 1\.0625rem; --t-xl: 1\.375rem; --t-2xl: 2\.125rem;/);
    expect(declared('font-size').filter(({ value }) => !/^var\(--t-(s|m|l|xl|2xl)\)$/.test(value))).toEqual([]);
  });

  it('rounds with four radii (Fairway Note v46), and fully only what is as wide as it is tall', () => {
    expect(css).toMatch(/--r-round: 999px; --r-ctl: 12px; --r-card: 16px; --r-tile: 8px;/);
    const corner = /^(var\(--r-(round|ctl|card|tile)\)|0)$/;
    expect(declared('border-radius').filter(({ value }) => !value.split(/\s+/).every((part) => corner.test(part)))).toEqual([]);
    const size = (body: string, prop: string) => new RegExp(`(?:^|;)\\s*${prop}: ([^;]+)`).exec(body)?.[1].trim();
    const round = rules(css).filter(({ body }) => /border-radius: var\(--r-round\)/.test(body));
    expect(round.length).toBeGreaterThan(0);
    expect(round.filter(({ body }) => !(size(body, 'width') && size(body, 'width') === size(body, 'height'))).map(({ selector }) => selector)).toEqual([]);
  });

  it('draws every line 1px: borders, edges and hairlines', () => {
    expect(declared('border(?:-top|-bottom|-left|-right)?').filter(({ value }) => !/^(0|none|1px solid var\(--[\w-]+\))$/.test(value))).toEqual([]);
    expect(root).toMatch(/--chosen-edge: inset 0 0 0 1px var\(--lime\);/);
    expect(root).toMatch(/--panel-line: inset 0 0 0 1px rgb\(255 255 255 \/ \.1\);/);
  });

  it('casts shadows from the glass tokens only, and the one glow on the ring alone', () => {
    const layer = /^var\(--(glass-drop|panel-line|chosen-edge|ring-edge|ring-glow)\)$/;
    expect(declared('box-shadow').filter(({ value }) => value !== 'none' && !value.split(/,\s*/).every((part) => layer.test(part))).map(({ selector }) => selector)).toEqual([]);
    expect(declared('box-shadow').filter(({ value }) => value.includes('--ring-glow')).map(({ selector }) => selector)).toEqual(['.ring']);
    expect(declared('text-shadow').filter(({ value }) => value !== 'var(--text-shade)' && value !== 'none')).toEqual([]);
  });

  it('frosts only with the glass blurs (and the backdrop\'s light one), and turns the glass solid when the phone asks for more contrast', () => {
    expect(declared('(?:-webkit-)?backdrop-filter').filter(({ value }) => !/^(var\(--(map|deep|backdrop)-blur\)|none)$/.test(value))).toEqual([]);
    const more = /@media \(prefers-contrast: more\) \{\s*:root \{([^}]*)\}/.exec(read('src/style.css').replace(/\/\*[\s\S]*?\*\//g, ''))?.[1] ?? '';
    expect(more).toMatch(/--map-blur: none;/);
    expect(more).toMatch(/--deep-blur: none;/);
    expect(more).toMatch(/--ring-glow: 0 0 0 0 transparent;/);
    for (const glass of ['--map-glass', '--deep-glass', '--sheet-glass', '--veil']) expect(more, glass).toMatch(new RegExp(`${glass}: (#[0-9a-f]{6}|linear-gradient\\(180deg, #[0-9a-f]{6}, #[0-9a-f]{6}\\));`));
  });

  it('never fills a control with lime (Fairway Note v39: no lime slabs); lime is an edge, a tab\'s icon and its dot', () => {
    expect(declared('background(?:-color)?').filter(({ value }) => value.includes('--lime')).map(({ selector }) => selector)).toEqual([".tab[aria-selected='true']::after"]);
    expect(css).not.toMatch(/--action\b/);
  });

  it('defines each custom property once in a block, so no token quietly replaces another', () => {
    // v2 found one: the data bars' colour and the top bar's height were both --bar, the later won, the bars went blank.
    for (const { body } of rules(css).filter(({ selector }) => selector === ':root')) {
      const names = [...body.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]);
      expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
    }
  });

  it('never transitions "all", and reads only custom properties it defines', () => {
    expect(css).not.toMatch(/transition:\s*all|transition-property:\s*all|will-change:\s*all/);
    const defined = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
    const used = [...new Set([...css.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1]))];
    expect(used.filter((name) => !defined.has(name))).toEqual([]);
  });

  it('sizes icons by role, each a token, with the golf set\'s detail and solid parts', () => {
    expect(SIZES).toEqual(['pill', 'ctl', 'nav', 'card', 'home']);
    for (const role of SIZES) expect(css, role).toMatch(new RegExp(`svg\\[data-size='${role}'\\] \\{ width: var\\(--ic-${role}\\); height: var\\(--ic-${role}\\); \\}`));
    expect(css).toMatch(/svg\[data-icon\] \.ic-d \{ stroke-width: var\(--ic-detail\); \}/);
    expect(css).toMatch(/svg\[data-icon\] \.ic-s \{ fill: currentColor; stroke: none; \}/);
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

  it('paints the range on a canvas under everything, hidden from assistive technology', () => {
    expect(html).toMatch(/<canvas id="ground" aria-hidden="true"><\/canvas>\s*<canvas id="marks" aria-hidden="true" hidden><\/canvas>/);
  });

  it('puts the views and 메뉴 on one floating island at the thumb', () => {
    const bar = /<nav class="tabbar"[\s\S]*?<\/nav>/.exec(html)?.[0] ?? '';
    expect([...bar.matchAll(/role="tab"/g)]).toHaveLength(3);
    expect(bar).toMatch(/<button class="bar-menu" id="menu-btn" type="button" aria-haspopup="dialog"[^>]*>/);
  });

  it('names only icons of the set, each with a size role', () => {
    const icons = [...html.matchAll(/<svg\b([^>]*)><\/svg>/g)].map((m) => m[1]);
    expect(icons.length).toBeGreaterThan(10);
    for (const attrs of icons) {
      expect(attrs).toMatch(/data-size="(pill|ctl|nav|card|home)"/);
      expect(Object.keys(SHAPES)).toContain(/data-icon="([\w-]+)"/.exec(attrs)?.[1]);
    }
  });

  it('builds elements from nodes in the scripts, never from HTML strings', () => {
    for (const file of readdirSync(new URL('../src/', import.meta.url)).filter((f) => f.endsWith('.ts') && f !== 'icons.ts')) {
      expect(read(`src/${file}`), file).not.toMatch(/\.innerHTML\s*=|insertAdjacentHTML|outerHTML\s*=/);
    }
  });
});

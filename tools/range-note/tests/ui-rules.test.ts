import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SHAPES, SIZES } from '../src/icon-set';

// The design system's rules, read from the source as text. v14 moved the app off Fairway Note's glass (v2–v13) onto the
// tee-up machine at a 인도어 연습장 bay: a graphite body, plates set into it, metal keys with small square corners (v17),
// and one light, the display's amber LED, whose glow is the only glow. Nothing is see-through or blurred.
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const css = read('src/style.css').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = (text: string) => [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1].trim().replace(/\s+/g, ' '), body: m[2] }));
const declared = (property: string) => rules(css)
  .filter(({ selector }) => selector !== ':root')
  .flatMap(({ selector, body }) => [...body.matchAll(new RegExp(`(?:^|;)\\s*(${property})\\s*:\\s*([^;]+)`, 'g'))].map((m) => ({ selector, property: m[1], value: m[2].trim().replace(/\s*!important$/, '') })));
const root = rules(css).filter(({ selector }) => selector === ':root').map(({ body }) => body).join(';');
/** The machine's grounds: the body, the page under the lid and the lid (v20), its plates, the metal keys and pressed in, a plate pressed in, a field, the display, the tape, the bars. */
const GROUNDS = ['housing', 'housing-deep', 'plate', 'plate-up', 'lid', 'gun', 'gun-down', 'silver', 'silver-down', 'key-down', 'well', 'lcd', 'tape', 'tape-ink', 'tape-track', 'data', 'track'];
/** The fine grain laid over every key's face, under its label (v17), and the lighter grain on the silver keys. */
const GRAIN = '.btn::before, .club::before, .tab::before, .bar-menu::before';
const SILVER_GRAIN = ".btn.primary::before, .btn[aria-pressed='true']::before, .club[aria-pressed='true']::before, .tab[aria-selected='true']::before, .bar-menu[aria-expanded='true']::before";
/** The lid's top strip (v21): the model name cut into it, the power lamp, and the lamp lit while a session runs. */
const STRIP = '.dock::before, .dock[hidden] + .tabbar::before';
const LAMP = '.dock::after, .dock[hidden] + .tabbar::after';
const LIT = '.app[data-session] .dock::after, .app[data-session] .dock[hidden] + .tabbar::after';

describe('the stylesheet', () => {
  it('takes every colour, shade and filter from the palette block', () => {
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

  it('takes every size from the five type tokens, and the lid\'s cut model name its own mark size (v21)', () => {
    expect(css).toMatch(/--t-s: \.8125rem; --t-m: \.9375rem; --t-l: 1\.0625rem; --t-xl: 1\.375rem; --t-2xl: 2\.125rem;/);
    expect(declared('font-size').filter(({ selector, value }) => !/^var\(--t-(s|m|l|xl|2xl)\)$/.test(value) && !(selector === STRIP && value === 'var(--t-mark)'))).toEqual([]);
    expect(css).toMatch(/--t-2xl: 2\.125rem; --t-mark: \.625rem;/);
  });

  it('rounds with four radii, every corner a little square (v17): the keys 6px, the lid\'s top corners 14px (v20), and nothing round', () => {
    expect(css).toMatch(/--r-key: 6px; --r-ctl: 8px; --r-card: 14px; --r-tile: 6px;/);
    const corner = /^(var\(--r-(key|ctl|card|tile)\)|0)$/;
    // The grain over a key's face takes the key's own corners; every other corner is a token.
    expect(declared('border-radius').filter(({ selector, value }) => !(selector === GRAIN && value === 'inherit') && !value.split(/\s+/).every((part) => corner.test(part)))).toEqual([]);
    // The keys, and the icon keys' ground when pressed, take a key's corners.
    expect(rules(css).filter(({ body }) => /border-radius: var\(--r-key\)/.test(body)).map(({ selector }) => selector)).toEqual(['.btn', '.icon-btn', '.club', LAMP, '.tab, .bar-menu']);
    // The lid (v20): its top corners a plate's, its foot square on the screen's edge.
    expect(rules(css).find(({ selector }) => selector === '.dock')?.body).toMatch(/border-radius: var\(--r-card\) var\(--r-card\) 0 0;/);
  });

  it('lays the machine over the page\'s foot as a lid (v20): the dock and the views\' keys one panel in the lid\'s colour, the top one lit along its edge with a lip and its shade up the page, over the views by the room they keep at their foot', () => {
    const body = (selector: string) => rules(css).find((r) => r.selector === selector)?.body ?? '';
    expect(root).toMatch(/--lid-overlap: \d+px;/);
    for (const part of ['.dock', '.tabbar']) expect(body(part), part).toMatch(/background: var\(--lid\);/);
    // The top piece: the machine in a session, the views' keys alone before one and on the other views.
    const top = 'box-shadow: var(--lid-edge), var(--lid-lip), var(--lid-drop);';
    for (const part of ['.dock', '.dock[hidden] + .tabbar']) {
      expect(body(part), part).toContain(top);
      expect(body(part), part).toContain('margin-top: calc(-1 * var(--lid-overlap));');
    }
    expect(body('.views')).toContain('padding-bottom: var(--lid-overlap);');
    // The lid a step lighter than the page under it, and its shade falls up the page.
    const light = (name: string) => { const n = parseInt(new RegExp(`--${name}: #([0-9a-f]{6});`).exec(root)?.[1] ?? '0', 16); return (n >> 16) + ((n >> 8) & 255) + (n & 255); };
    expect(light('lid')).toBeGreaterThan(light('housing-deep'));
    for (const page of ['html', 'body']) expect(body(page), page).toContain('background: var(--housing-deep);');
    expect(root).toMatch(/--lid-drop: 0 -\d+px \d+px rgb\(0 0 0 \/ \.\d+\);/);
    expect(root).toMatch(/--lid-edge: inset 0 1px 0 rgb\(255 255 255 \/ \.\d+\);/);
  });

  it('draws every line 1px: borders, rules and edges', () => {
    expect(declared('border(?:-top|-bottom|-left|-right)?').filter(({ value }) => !/^(0|none|1px solid var\(--[\w-]+\))$/.test(value))).toEqual([]);
    expect(root).toMatch(/--led-edge: inset 0 0 0 1px var\(--led\);/);
    expect(root).toMatch(/--tape-edge: inset 0 0 0 1px var\(--tape-ink\);/);
    expect(root).toMatch(/--window-rim: 0 0 0 1px var\(--lip\);/);
  });

  it('stands on opaque grounds: no blur, nothing see-through but the sheets\' backdrop, and the keys flat metal, gunmetal or silver, a fine grain over each and no sheen (v17)', () => {
    expect(declared('(?:-webkit-)?backdrop-filter')).toEqual([]);
    for (const name of GROUNDS) expect(root, name).toMatch(new RegExp(`--${name}: #[0-9a-f]{6};`));
    // No light laid over a key: v17's first keys had a white gloss at the top and a band across the middle, and the user
    // found it old (2026-12-05). The faces are flat; the grain is fine lines across the face, lighter and darker.
    expect(css).not.toMatch(/radial-gradient|(?<!repeating-)linear-gradient/);
    for (const grain of ['metal-grain', 'silver-grain']) expect(root, grain).toMatch(new RegExp(`--${grain}: repeating-linear-gradient\\(180deg, [^;]+\\);`));
    const ground = new RegExp(`^(var\\(--(${GROUNDS.join('|')}|backdrop|metal-grain|silver-grain|lamp-off|red-dot)\\)|transparent|none)$`);
    expect(declared('background(?:-color)?').filter(({ value }) => !ground.test(value)).map(({ selector, value }) => `${selector}: ${value}`)).toEqual([]);
    expect(declared('background(?:-color)?').filter(({ value }) => value === 'var(--backdrop)').map(({ selector }) => selector)).toEqual(['dialog.sheet::backdrop']);
    expect(declared('background(?:-color)?').filter(({ value }) => value === 'var(--metal-grain)').map(({ selector }) => selector)).toEqual([GRAIN]);
    expect(declared('background(?:-color)?').filter(({ value }) => value === 'var(--silver-grain)').map(({ selector }) => selector)).toEqual([SILVER_GRAIN]);
    // The power lamp's colours are the lamp's alone (v21).
    expect(declared('background(?:-color)?').filter(({ value }) => /var\(--(lamp-off|red-dot)\)/.test(value)).map(({ selector, value }) => `${selector}: ${value}`)).toEqual([`${LAMP}: var(--lamp-off)`, `${LIT}: var(--red-dot)`]);
  });

  it('casts shadows from the machine\'s tokens only: a metal key\'s cut edge, its seat and pressed in, a plate\'s bed and light, the window, the drop, a 1px edge', () => {
    const layer = /^var\(--(metal-edge|silver-edge|metal-seat|metal-pressed|pressed|bed|plate-light|window|window-rim|drop|led-edge|tape-edge|lid-edge|lid-lip|lid-drop|top-lip|top-drop|lamp-glow)\)$/;
    expect(declared('box-shadow').filter(({ value }) => value !== 'none' && !value.split(/,\s*/).every((part) => layer.test(part))).map(({ selector }) => selector)).toEqual([]);
    // A key's edge is cut evenly all round, not lit along its top (v17).
    for (const edge of ['metal-edge', 'silver-edge']) expect(root, edge).toMatch(new RegExp(`--${edge}: inset 0 0 0 1px rgb\\(255 255 255 / \\.\\d+\\);`));
  });

  it('glows only on the display\'s lit segments, and the lid\'s power lamp while a session runs (v21); no word glows (a glow on the display\'s words blurred them), and the cut name\'s lit edge is no glow', () => {
    const shaded = declared('text-shadow').filter(({ value }) => value !== 'none' && value !== 'var(--engrave-light)');
    expect(shaded.map(({ selector, value }) => `${selector}: ${value}`)).toEqual([]);
    expect(declared('filter').filter(({ value }) => value !== 'none').map(({ selector, value }) => `${selector}: ${value}`)).toEqual(['.led .on: var(--led-drop)']);
    expect(declared('text-shadow').filter(({ value }) => value === 'var(--engrave-light)').map(({ selector }) => selector)).toEqual([STRIP]);
    expect(declared('box-shadow').filter(({ value }) => value.includes('var(--lamp-glow)')).map(({ selector }) => selector)).toEqual([LIT]);
  });

  it('cuts the model name into the lid\'s top strip with a power lamp by it, lit while a session runs whichever view is up (v21); the name decoration that screen readers are given nothing for', () => {
    const body = (selector: string) => rules(css).find((r) => r.selector === selector)?.body ?? '';
    expect(body(STRIP)).toMatch(/content: 'RANGE NOTE {3}RN-20' \/ '';/);
    expect(body(STRIP)).toContain('color: var(--engrave);');
    expect(body(LAMP)).toContain('background: var(--lamp-off);');
    expect(body(LIT)).toContain('background: var(--red-dot);');
    // Room for the strip at the lid's top, on the machine and on the views' keys alone.
    expect(body('.dock')).toMatch(/padding: 32px /);
    expect(body('.dock[hidden] + .tabbar')).toContain('padding-top: 32px;');
    expect(read('src/main.ts')).toContain("$('app').toggleAttribute('data-session', session !== null);");
  });

  it('lays the top bar over the page\'s head as the lid lies over its foot (v24): the lid\'s ground, its foot rounded, the lid\'s lip and shade turned to fall down the page, and the page starting clear of it', () => {
    const body = (selector: string) => rules(css).find((r) => r.selector === selector)?.body ?? '';
    expect(body('.top')).toContain('background: var(--lid);');
    expect(body('.top')).toContain('border-radius: 0 0 var(--r-card) var(--r-card);');
    expect(body('.top')).toContain('box-shadow: var(--top-lip), var(--top-drop);');
    expect(body('.top')).toContain('margin-bottom: calc(-1 * var(--lid-overlap));');
    expect(body('.views')).toContain('padding-top: calc(var(--lid-overlap) + 8px);');
    expect(root).toMatch(/--lid-lip: 0 -1px 0 rgb\(0 0 0 \/ \.6\);/);
    expect(root).toMatch(/--top-lip: 0 1px 0 rgb\(0 0 0 \/ \.6\);/);
    expect(root).toMatch(/--lid-drop: 0 -12px 28px rgb\(0 0 0 \/ \.6\);/);
    expect(root).toMatch(/--top-drop: 0 12px 28px rgb\(0 0 0 \/ \.6\);/);
  });

  it('puts the tempo on a display of its own (v24): the LED\'s window, and cells lit as the count\'s segments are, so no new light', () => {
    const body = (selector: string) => rules(css).find((r) => r.selector === selector)?.body ?? '';
    expect(body('.meter')).toContain('background: var(--lcd);');
    expect(body('.meter')).toContain('box-shadow: var(--window), var(--window-rim);');
    expect(read('src/main.ts')).toContain("class: 'meter-bar led'");
    expect(read('src/main.ts')).toContain("class: 'meter-count led'");
  });

  it('rings what has focus in silver, the keys\' chosen metal, never the LED\'s amber (v21)', () => {
    const body = (selector: string) => rules(css).find((r) => r.selector === selector)?.body ?? '';
    for (const focus of [':focus-visible', '.place:focus-within', '.step-edit .balls:focus-within']) expect(body(focus), focus).toMatch(/outline: 2px solid var\(--silver\); outline-offset: 2px;/);
    expect(declared('outline(?:-color)?').filter(({ value }) => /--led\b/.test(value))).toEqual([]);
    expect(declared('box-shadow').filter(({ selector, value }) => /focus/.test(selector) && /--led-edge/.test(value))).toEqual([]);
  });

  it('lights the LED only as light: a word, a segment or an edge, never a key\'s face', () => {
    expect(declared('background(?:-color)?').filter(({ value }) => /--led\b/.test(value)).map(({ selector }) => selector)).toEqual([]);
    expect(css).not.toMatch(/--lime\b|--action\b|--glass\b/);
  });

  it('faces a screen\'s main action and what is chosen in silver, and no other key; 가운데\'s target dot the one red (v17)', () => {
    const faced = (name: string) => declared('background(?:-color)?').filter(({ value }) => new RegExp(`^var\\(--${name}(-down)?\\)$`).test(value)).map(({ selector }) => selector);
    expect(faced('silver')).toEqual(['.btn.primary', '.btn.primary:active:not(:disabled)', ".btn[aria-pressed='true']", ".club[aria-pressed='true']", ".tab[aria-selected='true'], .bar-menu[aria-expanded='true']"]);
    expect(declared('box-shadow').filter(({ value }) => value.includes('var(--silver-edge)')).map(({ selector }) => selector)).toEqual(['.btn.primary', ".btn[aria-pressed='true']", ".club[aria-pressed='true']", ".tab[aria-selected='true'], .bar-menu[aria-expanded='true']"]);
    expect(declared('fill').filter(({ value }) => value === 'var(--red-dot)').map(({ selector }) => selector)).toEqual(['#dir-center svg .ic-s']);
  });

  it('turns the light down when the phone asks for more contrast: no glow, the unlit segments gone, every second word at full strength, no grain on the keys', () => {
    const more = /@media \(prefers-contrast: more\) \{\s*:root \{([^}]*)\}/.exec(read('src/style.css').replace(/\/\*[\s\S]*?\*\//g, ''))?.[1] ?? '';
    expect(more).toMatch(/--led-drop: none;/);
    // The unlit segments take the window's own colour, so nothing of them shows.
    const lcd = /--lcd: (#[0-9a-f]{6});/.exec(root)?.[1];
    expect(more).toContain(`--led-off: ${lcd};`);
    expect(more).toContain(`--led-soft: ${/--led: (#[0-9a-f]{6});/.exec(root)?.[1]};`);
    expect(more).toContain(`--label-soft: ${/--label: (#[0-9a-f]{6});/.exec(root)?.[1]};`);
    expect(more).toMatch(/--metal-grain: none; --silver-grain: none;/);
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

  it('draws the keys\' grain one device pixel fine on screens of two and three device pixels to a CSS pixel, before the contrast block that takes it off (v21)', () => {
    const raw = read('src/style.css').replace(/\/\*[\s\S]*?\*\//g, '');
    const at = (query: string) => raw.indexOf(query);
    expect(/@media \(min-resolution: 2dppx\) \{[^@]*--metal-grain: repeating-linear-gradient\(180deg, [^;]* 0 \.5px, transparent \.5px/.test(raw)).toBe(true);
    expect(/@media \(min-resolution: 3dppx\) \{[^@]*--metal-grain: repeating-linear-gradient\(180deg, [^;]* 0 \.3334px, transparent \.3334px/.test(raw)).toBe(true);
    expect(at('@media (min-resolution: 2dppx)')).toBeLessThan(at('@media (min-resolution: 3dppx)'));
    expect(at('@media (min-resolution: 3dppx)')).toBeLessThan(at('@media (prefers-contrast: more)'));
  });

  it('shows only characters the bundled font has: the page\'s and the scripts\' words all in KS X 1001, the subset of Pretendard it ships (v21)', () => {
    const ks = new Set<string>();
    const euckr = new TextDecoder('euc-kr');
    for (let lead = 0xa1; lead <= 0xfe; lead++) for (let trail = 0xa1; trail <= 0xfe; trail++) {
      const ch = euckr.decode(new Uint8Array([lead, trail]));
      if (ch.length === 1 && ch !== '�') ks.add(ch);
    }
    expect(ks.has('가') && ks.has('→') && ks.has('―')).toBe(true);
    // Read but never shown: a bullet and a byte-order mark stripped from pasted cues and loaded files. journal.ts writes
    // the journal's own table, where an empty cell has been — all along; it is copied out, not set in the app's font.
    const parseOnly = new Set(['•', '﻿']);
    const shown = (text: string) => text.replace(/<!--[\s\S]*?-->/g, '').replace(/<title>[\s\S]*?<\/title>/, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    const sources = [read('index.html'), ...readdirSync(new URL('../src/', import.meta.url)).filter((f) => f.endsWith('.ts') && f !== 'journal.ts').map((f) => read(`src/${f}`))];
    const outside = new Set<string>();
    for (const text of sources) for (const ch of shown(text)) if (ch.charCodeAt(0) > 0x7e && !ks.has(ch) && !parseOnly.has(ch)) outside.add(ch);
    expect([...outside]).toEqual([]);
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

  it('draws no picture under the screens: the page is the machine\'s darker ground (v14) under the lid (v20) and the top plate, and the browser\'s bar the top plate\'s colour (v24)', () => {
    expect(html).not.toMatch(/<canvas\b/);
    expect(html).toMatch(/<meta name="theme-color" content="#33373d" \/>/);
    expect(read('public/manifest.webmanifest')).toMatch(/"theme_color": "#33373d"/);
    expect(read('public/manifest.webmanifest')).toMatch(/"background_color": "#222428"/);
    expect(root).toMatch(/--lid: #33373d;/);
  });

  it('shows the count on the display in LED digits, its figure kept in words for screen readers', () => {
    const lcd = /<div class="lcd" id="lcd">[\s\S]*?<\/dl>\s*<\/div>/.exec(html)?.[0] ?? '';
    expect(lcd).toMatch(/<button class="club-btn" id="club-btn"/);
    expect(lcd).toMatch(/<span class="led" id="count-led" aria-hidden="true"><\/span><b class="sr" id="count">0<\/b>/);
    expect(lcd).toMatch(/<b id="total">0<\/b>/);
    expect([...lcd.matchAll(/<dd id="split-(left|center|right|miss)">/g)]).toHaveLength(4);
  });

  it('puts the views and 메뉴 in one band of keys at the thumb', () => {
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

  it('keeps the way back to the site in 메뉴, and 마치기 a stop key named for screen readers, with no 홈 key on the top bar (v21)', () => {
    const top = /<header class="top">[\s\S]*?<\/header>/.exec(html)?.[0] ?? '';
    expect(top).not.toMatch(/<a\b/);
    expect(top).toMatch(/<button class="btn finish" id="finish-btn" type="button" aria-haspopup="dialog" aria-label="연습 마치기" hidden><svg data-icon="stop" data-size="ctl"><\/svg><\/button>/);
    const menu = /<dialog class="sheet menu-sheet"[\s\S]*?<\/dialog>/.exec(html)?.[0] ?? '';
    expect(menu).toMatch(/<a class="btn" id="home-link" href="\.\.\/\.\.\/">/);
  });

  it('lets a sheet take focus itself as it opens, so no ring sits on its ✕ until the keyboard reaches it (v21)', () => {
    const sheets = [...html.matchAll(/<dialog\b[^>]*>/g)].map((m) => m[0]);
    expect(sheets.length).toBeGreaterThan(10);
    for (const sheet of sheets) expect(sheet).toContain('tabindex="-1"');
    expect(read('src/main.ts')).toMatch(/dialog\.showModal\(\);[\s\S]{0,400}?dialog\.focus\(\);/);
  });

  it('builds elements from nodes in the scripts, never from HTML strings', () => {
    for (const file of readdirSync(new URL('../src/', import.meta.url)).filter((f) => f.endsWith('.ts') && f !== 'icons.ts')) {
      expect(read(`src/${file}`), file).not.toMatch(/\.innerHTML\s*=|insertAdjacentHTML|outerHTML\s*=/);
    }
  });
});

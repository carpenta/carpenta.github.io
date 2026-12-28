import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Rules the stylesheet and the on-screen words keep (v23). They read the source files as text.
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const css = read('src/style.css').replace(/\/\*[\s\S]*?\*\//g, '');
/** Round on purpose (v46) but sized by another rule: each is as wide as it is tall there. */
const ROUND_SIZED_ELSEWHERE: string[] = [
  '.badge.celebrate::after',   // the score badge's own circle (inset 0 on .badge, var(--badge) square)
];

/** Every innermost rule as its selector and declarations; an at-rule's own block is skipped, its rules are kept. */
function rules(text: string): { selector: string; body: string }[] {
  return [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ selector: m[1].trim().replace(/\s+/g, ' '), body: m[2] }));
}

describe('the stylesheet (v23)', () => {
  // Since v25 on 기록 too: its chips, notes, penalty counts, the 0 … 5+ picker and the hole info take the tokens.
  it('takes every font weight from the three tokens, on every screen: values, labels and helper text', () => {
    const literal = rules(css)
      .filter(({ selector, body }) => selector !== ':root' && /font-weight:\s*(\d|bold)/.test(body))
      .map(({ selector }) => selector);
    expect(literal).toEqual([]);
    // The shorthand too: no `font: 700 15px …` naming a weight (a size such as `font: 16px/1.45 …` is no weight).
    const shorthand = /(^|;)\s*font:(?:[^;]*\s)?(?:[1-9]00|bold|bolder|lighter)\s/;
    expect(shorthand.test('font: 700 15px/1 var(--font)') && !shorthand.test('font: 16px/1.45 var(--font)')).toBe(true);
    expect(rules(css).filter(({ selector, body }) => selector !== ':root' && shorthand.test(body)).map(({ selector }) => selector)).toEqual([]);
    expect(css).toMatch(/--w-value: 800; --w-label: 600; --w-help: 400;/);
  });

  it('never transitions or prepares "all" properties', () => {
    expect(css).not.toMatch(/transition:\s*all|transition-property:\s*all|will-change:\s*all/);
  });

  it('defines every custom property it reads without a fallback', () => {
    const defined = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
    // Set from the page's script instead (CSSOM).
    for (const file of readdirSync(new URL('../src/', import.meta.url)).filter((f) => f.endsWith('.ts'))) {
      for (const m of read(`src/${file}`).matchAll(/setProperty\('(--[\w-]+)'/g)) defined.add(m[1]);
    }
    const used = [...new Set([...css.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1]))];
    expect(used.filter((name) => !defined.has(name))).toEqual([]);
  });
});

describe('one design system (v30)', () => {
  const declared = (property: RegExp) => rules(css)
    .filter(({ selector }) => selector !== ':root')
    .flatMap(({ selector, body }) => [...body.matchAll(new RegExp(`(?:^|;)\\s*(${property.source})\\s*:\\s*([^;]+)`, 'g'))]
      .map((m) => ({ selector, property: m[1], value: m[2].trim().replace(/\s*!important$/, '') })));

  // v39 adds one named exception: the scorecard table's 6px corners (the user: "표의 round 를 줄여줘"). v46 (the user:
  // "조금 더 선이 깔끔하게 떨어지고 edge 가 있었으면, 약간 유아틱"; their pick of mock-up A, design/v46/): no more pills.
  // Controls 12px, cards 16px, tiles 8px, and full round only for what is round on purpose (next test).
  // v56 (the user's pick of 시안 C, Range Note's keys): a fifth, the keys' 6px corners (`--r-key`).
  it('rounds corners with five radii only: round, control, card, tile and the keys\' 6px, and the scorecard table\'s 6px (v56)', () => {
    expect(css).toMatch(/--r-round: 999px; --r-ctl: 12px; --r-card: 16px; --r-tile: 8px;/);
    expect(css).toMatch(/--r-key: 6px;/);
    expect(css).not.toMatch(/--r-full/);
    const corner = /^(var\(--r-(round|ctl|card|tile|key)\)|0|inherit)$/;
    const off = declared(/border(?:-(?:top|bottom)-(?:left|right))?-radius/)
      .filter(({ selector, value }) => !(selector === '.ct' && value === '6px'))
      .filter(({ value }) => !value.split(/\s+/).every((part) => corner.test(part)))
      .map(({ selector, value }) => `${selector}: ${value}`);
    expect(off).toEqual([]);
  });

  // What is round on purpose (v46): a rule that rounds fully draws a circle, as wide as it is tall (the hole ring, the
  // score, icon buttons, birdie and eagle marks, dots, the switch knob). Everything else that used to be a pill is a
  // 12px control now.
  it('rounds fully only what is as wide as it is tall (v46)', () => {
    const size = (body: string, prop: string) => new RegExp(`(?:^|;)\\s*${prop}: ([^;]+)`).exec(body)?.[1].trim();
    const round = rules(css).filter(({ body }) => /border-radius: var\(--r-round\)/.test(body));
    expect(round.length).toBeGreaterThan(10);
    const off = round
      .filter(({ selector, body }) => !(size(body, 'width') && size(body, 'width') === size(body, 'height')) && !ROUND_SIZED_ELSEWHERE.includes(selector))
      .map(({ selector }) => selector);
    expect(off).toEqual([]);
  });

  // v39 (the user's glow mock-up): one more drop, the glass's own (--glass-drop), and lime light for what is chosen. A
  // shadow is made of these layers alone: the three v30 drops, the glass drop, the lime edge (the token or inset), a lime
  // glow (a blur with no offset, in --lime-glow), and since v46 a panel's 1px hairline (--panel-line) where the panels
  // had a lime halo. One exception, the tee dots in the tee list: a 1px dark ring so a white tee's dot reads on the glass.
  // v46: every lime edge is 1px (the user: "선이 깔끔하게").
  // v56 (the user's pick of 시안 C): Range Note's materials, each a token defined once: a key's cut edge, its lime edge
  // when chosen, OB's sand edge, the gap it sits in and its foot, pressed; a window's shade; an engraved groove's lit
  // edge; the island's lit top edge; the lamp set into the name plate.
  it('casts the v30 drops, the glass drop, a 1px lime edge, the panel hairline, the ring\'s glow and v56\'s key and window materials only (v56)', () => {
    expect(css).toMatch(/--key-edge: inset 0 0 0 1px rgb\(255 255 255 \/ \.1\);/);
    expect(css).toMatch(/--key-edge-on: inset 0 0 0 1px var\(--lime\);/);
    expect(css).toMatch(/--key-seat: 0 0 0 1px rgb\(0 0 0 \/ \.55\), 0 1px 0 1px rgb\(0 0 0 \/ \.3\);/);
    expect(css).toMatch(/--window-shade: inset 0 2px 8px rgb\(0 0 0 \/ \.7\), [^;]+;/);
    expect(css).toMatch(/--sh-float: [^;]+;/);
    expect(css).toMatch(/--sh-raise: [^;]+;/);
    expect(css).toMatch(/--sh-sheet: [^;]+;/);
    expect(css).toMatch(/--glass-drop: 0 6px 16px rgb\(0 0 0 \/ \.28\);/);
    expect(css).toMatch(/--chosen-edge: 0 0 0 1px var\(--lime\);/);
    expect(css).toMatch(/--panel-line: inset 0 0 0 1px rgb\(255 255 255 \/ \.1\);/);
    const layer = new RegExp([
      String.raw`var\(--sh-(float|raise|sheet)\)`,
      String.raw`var\(--glass-drop\)`,
      String.raw`var\(--chosen-edge\)`,
      String.raw`var\(--panel-line\)`,
      String.raw`inset 0 0 0 1px var\(--lime\)`,
      String.raw`0 0 \d+px( \d+px)? var\(--lime-glow\)`,
      String.raw`var\(--key-(edge|edge-on|edge-ob|seat|pressed)\)`,
      String.raw`var\(--(window-shade|groove-cut|island-edge|lamp-shade)\)`,
    ].map((s) => `^(${s})$`).join('|'));
    const off = declared(/box-shadow/)
      .filter(({ selector, value }) => !(selector === '.tee-dot' && value === 'inset 0 0 0 1px rgb(0 0 0 / .25)'))
      .filter(({ value }) => value !== 'none' && !value.split(/,\s*(?![^(]*\))/).every((part) => layer.test(part.trim())))
      .map(({ selector, value }) => `${selector}: ${value}`);
    expect(off).toEqual([]);
    // The lime glow stays small: the ring's, no halo.
    const blurs = [...css.matchAll(/0 0 (\d+)px(?: \d+px)? var\(--lime-glow\)/g)].map((m) => Number(m[1]));
    expect(blurs.length).toBeGreaterThan(0);
    expect(Math.max(...blurs)).toBeLessThanOrEqual(16);
    // No lime light in a shadow other than through the tokens (the panels' 26px halo is gone, v46).
    expect(declared(/box-shadow/).filter(({ value }) => /rgb\(196 224 79/.test(value)).map(({ selector }) => selector)).toEqual([]);
  });

  // v42 (the user's call on the research's glow budget): a glow marked two things, where you are (the hole ring) and what
  // to do next (the main action). v46 (the user's call: "홀 링에만 남기기"): the ring alone; a main action keeps its 1px
  // lime edge, unlit, as everything chosen does.
  // v56 (the user's pick: Range Note's power lamp): and the name plate's lamp, lit while a round is open.
  it('glows on the hole ring and the name plate\'s lit lamp only (v56)', () => {
    const glow = /0 0 \d+px(?: \d+px)? (?:var\(--lime-glow\)|rgb\(196 224 79 \/ \.(?:2[5-9]|[3-9])\d*\))/;
    const allowed = /\.hole-title|^\.pb-lamp\.on$/;
    /** A selector list split at its top-level commas, each :is(…) list opened into its own entries. */
    const atoms = (selector: string): string[] => selector.split(/,(?![^(]*\))/).flatMap((part) => {
      const inner = /:is\(([^]*)\)/.exec(part);
      return inner ? inner[1].split(',').map((s) => s.trim()) : [part.trim()];
    });
    const glowing = rules(css).filter(({ body }) => [...body.matchAll(/box-shadow:([^;]*)/g)].some((m) => glow.test(m[1])));
    expect(glowing.length).toBeGreaterThan(0);
    const off = glowing.flatMap(({ selector }) => atoms(selector).filter((a) => !allowed.test(a)));
    expect(off).toEqual([]);
  });

  // v46 (the user: "선이 깔끔하게"): a control's outline, a section's rule and a chosen edge are 1px. 1.5px stays only in
  // the score marks' strokes (eagle, double) and the hole strip's dashed later/missed cells, which are glyphs, not lines.
  it('draws every control line and rule at 1px (v46)', () => {
    const thick = declared(/outline(?:-offset)?|border(?:-(?:top|bottom|left|right))?|border-width|box-shadow/)
      .filter(({ value }) => /(^|[^\d.])1\.5px/.test(value))
      .filter(({ selector }) => !/\.m\[data-mark='(eagle|double)'\]|\.scell\[data-st='(later|missed)'\]/.test(selector))
      .map(({ selector, property, value }) => `${selector} { ${property}: ${value} }`);
    expect(thick).toEqual([]);
  });

  // v48: the sizes in rem, so a browser's own text size reaches every word. At the default 16px root they are the
  // v30 steps to the pixel (13, 15, 17, 22, 34 and 56), so nobody's screen changes unless their browser's text does.
  it('sets type in six sizes in rem: 13, 15, 17, 22, 34 and the counts at a 16px root, plus the ring\'s and the badge\'s own (v48)', () => {
    expect(css).toMatch(/--t-s: \.8125rem; --t-m: \.9375rem; --t-l: 1\.0625rem; --t-xl: 1\.375rem; --t-2xl: 2\.125rem; --t-count: 3\.5rem;/);
    const off = declared(/font-size/)
      // A size fitted to a narrow line, or 큰 글씨's, is a step times a factor; the counts are fluid up to theirs.
      .filter(({ value }) => !/^(var\(--t-(s|m|l|xl|2xl|count)\)|inherit|clamp\(.*var\(--t-count\)\)|calc\(var\(--t-(s|m|l|xl|2xl)\) \* \.?\d+(\.\d+)?\))$/.test(value))
      // v39 adds sizes from the user's mock-up, each in its one place: the hole number in the switcher's ring (2rem, 32px
      // at the default root, fixed so 큰 글씨 cannot push it out of the 80px circle)…
      .filter(({ selector, value }) => !(value === '2rem' && /\.hole-nav (#hole-title )?\.hole-n$/.test(selector)))
      // …and 1.625rem (26px) in the smaller ring of a short screen (under 700px tall), so 상세 fits without scrolling.
      .filter(({ selector, value }) => !(value === '1.625rem' && /\.hole-nav #hole-title \.hole-n$/.test(selector)))
      // The score badge laid out as the ring is (the user: too tight before): a 1.25rem (20px) number, and Ace, shown
      // alone, at .9375rem (15px).
      .filter(({ selector, value }) => !((value === '1.25rem' && selector === '.badge #hole-strokes') || (value === '.9375rem' && selector === '.badge.hio .badge-name')))
      // v56: the name plate's spaced capitals at one mark size (10px), as Range Note's engraved name, and nowhere else.
      .filter(({ selector, value }) => !(value === 'var(--t-mark)' && selector === '.pb-name, .pb-model'))
      .map(({ selector, value }) => `${selector}: ${value}`);
    expect(off).toEqual([]);
    expect(css).toMatch(/--t-mark: \.625rem;/);
    // No size in px: a word set in px would stay small when the browser's text grows. (The counts' clamp keeps its px
    // floor: it fits the number between the capsule's glyphs, which are drawn in px.)
    expect(declared(/font-size/).filter(({ value }) => /\dpx/.test(value) && !value.startsWith('clamp(')).map(({ selector, value }) => `${selector}: ${value}`)).toEqual([]);
  });

  // v48 (the user's call): 큰 글씨 raises the three text steps themselves, so every screen grows with it (the picker,
  // 지난 라운드, 넣기 and the summary had stayed as they were): 13→16, 15→18, 17→20. The titles (22, 34) are big already.
  it('raises the three text steps in 큰 글씨: 13→16, 15→18, 17→20 (v48)', () => {
    const big = rules(css).filter(({ selector }) => selector === 'body.big').map(({ body }) => body).join(';');
    expect(big).toMatch(/--t-s: 1rem; --t-m: 1\.125rem; --t-l: 1\.25rem;/);
    // A 큰 글씨 rule never sets a word back to the smallest step, which the raised token already gives (a no-op that
    // reads as if it did something).
    const redundant = declared(/font-size/).filter(({ selector, value }) => selector.startsWith('body.big') && value === 'var(--t-s)').map(({ selector }) => selector);
    expect(redundant).toEqual([]);
  });

  // v38 let the drawing show through the chip row's pills alone. v39 (the user's glow mock-up) made glass the system: a
  // see-through surface is one of the glass tokens and nothing else. Map glass (dark green 50%, blur 4px) over the hole,
  // deep glass (a 62→74% gradient, blur 18px) for the card and the island, and a white tint (10%, 18% pressed) for a
  // chosen control or a primary action. A token counts as see-through if it mixes with transparent or has an alpha.
  const seeThrough = () => {
    const root = rules(css).filter(({ selector }) => selector === ':root').map(({ body }) => body).join(';');
    const clear = new Set([...root.matchAll(/(--[\w-]+):\s*([^;]+);/g)]
      .filter((m) => /transparent\)|\/ \.?\d/.test(m[2])).map((m) => m[1]));
    return declared(/background(?:-color)?/)
      .filter(({ selector }) => !selector.includes('::backdrop'))
      // A gradient that fades from transparent into a solid is the scroll fade, not a surface.
      .filter(({ value }) => !/gradient\(transparent/.test(value))
      // v56: a key's fine grain over its opaque face (at rest or pressed in) is a texture on a solid, not a see-through surface.
      .filter(({ value }) => !/^var\(--key-grain\), var\(--key(-on)?(-down)?\)$/.test(value))
      .filter(({ value }) => /transparent\)|\/ \.?\d/.test(value) || [...clear].some((name) => value.includes(`var(${name})`)));
  };
  // Besides the two glass tokens, a see-through colour is one of three tints, alone or in a gradient: the dark green of
  // the glass itself (each channel at most 40: the pressed map glass, the toast, the dialogs, the shades and veils of the
  // screens that show the painted course), white as light glass on dark (a chosen control 10%, pressed 18%, the
  // scorecard's cells and triple's soft disc, never past 24%), and lime for the scorecard's current hole (10% at most).
  const tint = (rgb: string, alpha: number) => {
    const [r, g, b] = rgb.split(' ').map(Number);
    if (r === 255 && g === 255 && b === 255) return alpha <= 0.24;
    if (r === 196 && g === 224 && b === 79) return alpha <= 0.1;
    return Math.max(r, g, b) <= 40;
  };
  const isGlass = (value: string) => {
    // v56: a window set into the glass (the hole switcher, the badge, the figures, the search field) is its own token,
    // the glass's dark green (checked below).
    if (['var(--map-glass)', 'var(--deep-glass)', 'var(--window)'].includes(value)) return true;
    const colours = [...value.matchAll(/rgb\((\d+ \d+ \d+) \/ (\.?\d+(?:\.\d+)?)\)/g)];
    // Nothing else may colour it: no hex, named colour, token or mix beside the tints.
    const rest = value.replace(/rgb\([^)]*\)/g, '').replace(/linear-gradient\(|\d+deg|\d+%|[,()\s]/g, '');
    return colours.length > 0 && rest === '' && colours.every((m) => tint(m[1], Number(m[2])));
  };

  it('paints a see-through surface from the glass tokens alone (v39)', () => {
    // v42 (the user's call): the map glass frostier, .5 and 4px → .64 and 10px, so its words hold over sand and greens.
    expect(css).toMatch(/--map-glass: rgb\(10 24 16 \/ \.64\);/);
    expect(css).toMatch(/--map-blur: blur\(10px\)/);
    expect(css).toMatch(/--deep-glass: linear-gradient\(180deg, rgb\(14 30 21 \/ \.62\), rgb\(10 22 15 \/ \.74\)\);/);
    expect(css).toMatch(/--deep-blur: blur\(18px\)/);
    // v56: the windows in the glass's own dark green (each channel at most 40), solid in 대비 높게.
    expect(css).toMatch(/--window: rgb\(4 12 8 \/ \.78\);/);
    expect(css).toMatch(/body\.contrast \{ --key-grain: none; --window: rgb\(4 12 8\); \}/);
    // v38's rule for the chip pills is still in the file, overridden by the map glass on #hole-info (the e2e checks the
    // computed glass); it is the one old value allowed to remain.
    const off = seeThrough()
      .filter(({ selector, value }) => !isGlass(value) && !(value === 'var(--chip-on-art)' && selector.startsWith('.meta, .progress')))
      .map(({ selector, value }) => `${selector}: ${value}`);
    expect(off).toEqual([]);
  });

  it('puts the map glass on what floats over the hole and the deep glass on the card and the island (v39)', () => {
    const on = (token: string) => seeThrough().filter(({ value }) => value === token).map(({ selector }) => selector).join(' | ');
    for (const part of ['.badge', '#hole-info .meta', '#hole-info .info-chip', '.hole-nav .round', '.nav-pill']) expect(on('var(--map-glass)')).toContain(part);
    for (const part of ['.sheet', '.tabbar']) expect(on('var(--deep-glass)')).toContain(part);
    // Every glass surface blurs what is behind it, with the blur of its own glass.
    for (const { selector, value } of seeThrough().filter(({ value }) => value === 'var(--map-glass)' || value === 'var(--deep-glass)')) {
      const body = rules(css).filter((r) => r.selector === selector).map((r) => r.body).join(';');
      if (selector.startsWith('.badge[data-tone]')) continue; // the tone's override of .badge, which sets the blur
      expect(body, selector).toContain(value === 'var(--map-glass)' ? 'backdrop-filter: var(--map-blur)' : 'backdrop-filter: var(--deep-blur)');
    }
  });

  // v39: no lime slab is left (the user could not bear the bright green buttons); the rule that still sets the accent
  // on these selectors is overridden by the light-glass rule below (checked next, and on screen by the e2e).
  it('keeps the accent for the primary action alone: 라운드 마치기, 이 코스로 시작, 지난 라운드에 보관', () => {
    const accent = declared(/background(?:-color)?/)
      .filter(({ value }) => value.includes('var(--action'))
      .map(({ selector }) => selector)
      // The primary buttons: 다음 홀, .primary (이 코스로 시작, 지난 라운드에 보관, 그대로 마치기 …), the empty scorecard's
      // 홀 기록하기 and 말로 입력's 적용.
      .filter((selector) => !/(^|[\s>+~])(\.next|\.btn\.primary|\.primary|\.sh-go|\.vc-go)(?=$|[:.[\s])/.test(selector));
    expect(accent).toEqual([]);
  });

  it('dresses every primary action and the last hole\'s › as light glass with a lime edge, not a lime slab (v39)', () => {
    const glass = rules(css).find(({ selector, body }) => selector.startsWith('body :is(') && /background: rgb\(255 255 255 \/ \.1\)/.test(body));
    expect(glass).toBeDefined();
    expect(glass!.body).toMatch(/box-shadow: inset 0 0 0 1px var\(--lime\)/);
    for (const part of ['.btn.primary', '.sum-actions .primary', '.check-actions .primary', '.sh-go', '.vc-go', '.next', '.hole-nav .round.finish']) {
      expect(glass!.selector, part).toContain(part);
    }
  });

  // v56 (the user's pick of 시안 C, 2026-12-06): Range Note's keys on v54's colours. Every button, chip and ‹ › is a key (the
  // grain over its face, the cut edge and the seat it sits in); what is chosen and every main action a lighter key with
  // v39's lime edge; pressed, a key sinks 1px into its gap. The e2e checks the computed keys on screen.
  it('makes every button, chip and ‹ › a key, and what is chosen and the main actions a lighter key with the lime edge (v56)', () => {
    const v56 = (re: RegExp) => rules(css).find(({ selector, body }) => selector.startsWith('html body :is(') && re.test(body));
    const keys = v56(/background: var\(--key-grain\), var\(--key\);/);
    const chosen = v56(/background: var\(--key-grain\), var\(--key-on\); color/);
    expect(keys?.body).toMatch(/box-shadow: var\(--key-edge\), var\(--key-seat\); border-radius: var\(--r-key\)/);
    expect(chosen?.body).toMatch(/box-shadow: var\(--key-edge-on\), var\(--key-seat\)/);
    for (const part of ['.btn', '.hole-nav .round', '.lbl-in', '.tchip', '.dir', '.np-row button', '.sp-chip', '.step-sm', '.menu-close',
      '.check-actions button', '.edit', '.fin-pill', '.head-btn', '.picker .chip', '.pk-len button', '.nine-pick button']) {
      expect(keys!.selector, part).toContain(part);
    }
    for (const part of ['.btn.primary', '.sum-actions .primary', '.check-actions .primary', '.sh-go', '.vc-go', '.next', '.hole-nav .round.finish',
      ".picker .chip[aria-pressed='true']", ".pk-len button[aria-pressed='true']", ".nine-pick button[aria-checked='true']"]) {
      expect(chosen!.selector, part).toContain(part);
    }
    // Pressed: the seat closes over it and it sinks 1px; a disabled key does not move.
    const pressed = rules(css).find(({ body }) => /translate: 0 1px/.test(body));
    expect(pressed?.body).toMatch(/box-shadow: var\(--key-pressed\)/);
    expect(pressed?.selector).toContain(':active:not(:disabled)');
  });

  // v57 (the user's pick of B): what changes the view is a tab, what picks a value or does a thing is a key. 스코어카드 |
  // 분석 changes the card's view as 기본·상세·음성 and the island do, so it leaves the keys for the card's underline tabs;
  // 라운드 마치기 beside it stays a key.
  it('draws 스코어카드 | 분석 as the card’s underline tabs, not keys, and keeps 라운드 마치기 a key (v57)', () => {
    const keyed = rules(css).filter(({ body }) => /var\(--key-grain\)|var\(--key-pressed\)|translate: 0 1px/.test(body));
    expect(keyed.length).toBeGreaterThan(0);
    for (const { selector } of keyed) expect(selector, 'a key rule').not.toContain('.sc-switch');
    expect(keyed.some(({ selector }) => selector.includes('.fin-pill')), '라운드 마치기 a key').toBe(true);
    // One underline for every tab on a card: the switch's chosen mark is 기록's, the same rule.
    const mark = rules(css).find(({ selector }) => selector.includes(".sc-switch button[aria-checked='true']::before"));
    expect(mark?.selector).toContain(".sheet .mode[aria-pressed='true']::before");
    expect(mark?.body).toMatch(/width: 22px; height: 2px;/);
    expect(mark?.body).toMatch(/background: var\(--lime\)/);
  });

  // v51 (the user's call): the menu's top stands nearer the screen's so the whole of it fits a 390×844 phone; its foot
  // keeps 32px up, so the island shows under it. It still keeps below a notch or a status bar and above the home
  // indicator: the sheet's place and its height reserve the safe-area insets (a browser test cannot emulate them).
  it('keeps the menu sheet inside the safe area: its place and its height reserve both insets (v51)', () => {
    const sheet = rules(css).filter(({ selector }) => selector === '.menu-sheet').at(-1)!.body;
    expect(sheet).toMatch(/inset-block:\s*max\(8px, env\(safe-area-inset-top\)\) calc\(32px \+ env\(safe-area-inset-bottom\)\)/);
    expect(sheet).toMatch(/max-height:[^;]*env\(safe-area-inset-top\)[^;]*env\(safe-area-inset-bottom\)/);
  });
});

describe('the words on screen (v23)', () => {
  // 해요체 everywhere, 기록's "n번 홀은 비워 두고 넘어가요" too (since the merge into v23). The outgoing report and email
  // (report.ts) stay formal. 말로 입력's parser (voice-commands.ts) lists the endings people say, 습니다 among them, to
  // understand them: words it reads, not words it shows.
  const formal = (text: string) => text.split('\n').filter((line) => /[가-힣]니다/.test(line));
  const NOT_SHOWN = ['report.ts', 'voice-commands.ts'];

  it('speaks 해요체 in every view, status line and question', () => {
    const files = readdirSync(new URL('../src/', import.meta.url)).filter((f) => f.endsWith('.ts') && !NOT_SHOWN.includes(f));
    const found = files.flatMap((file) => formal(read(`src/${file}`)).map((line) => `${file}: ${line.trim()}`));
    expect(found).toEqual([]);
    expect(formal(read('index.html'))).toEqual([]);
  });
});

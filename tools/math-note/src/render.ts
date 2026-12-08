// The chapters' markup as page elements, built from nodes (never from HTML strings). A sentence is a span that holds
// its Korean reading in data-ko for the long press (gloss.ts); a line that is only math takes no press. A figure's
// shapes are read with DOMParser from markup tests/content.test.ts has checked against figures.ts.
import { h } from './dom';
import { mathPieces, onlyMath, parseMath, parseText, plain, type M } from './math';
import type { Block, S } from './types';

function mathNodes(nodes: M[]): Node[] {
  return nodes.map((n): Node => {
    switch (n.t) {
      case 's': return document.createTextNode(n.v);
      case 'v': return h('var', {}, n.v);
      case 'fn': return h('span', { class: 'mf' }, n.v);
      case 'text': return h('span', { class: 'mt' }, n.v);
      case 'sup': return h('sup', {}, ...mathNodes(n.b));
      case 'sub': return h('sub', {}, ...mathNodes(n.b));
      case 'over': return h('span', { class: 'ov' }, ...mathNodes(n.b));
      case 'sqrt': return h('span', { class: 'sqrt' }, h('span', { class: 'rad', 'aria-hidden': 'true' }, '√'), h('span', { class: 'sr' }, 'root of '), h('span', { class: 'radicand' }, ...mathNodes(n.b)));
      case 'frac': return h('span', { class: 'frac' }, h('span', { class: 'num' }, ...mathNodes(n.n)), h('span', { class: 'sr' }, ' over '), h('span', { class: 'den' }, ...mathNodes(n.d)));
    }
  });
}

/** Math as pieces that never break inside (`.mc`), with a breakable space between them (math.ts mathPieces). */
function mathRun(nodes: M[]): Node[] {
  const out: Node[] = [];
  mathPieces(nodes).forEach((piece, i) => {
    if (i) out.push(document.createTextNode(' '));
    out.push(h('span', { class: 'mc' }, ...mathNodes(piece)));
  });
  return out;
}

/** One line of math, as written in a math block. */
export function mathLine(src: string): HTMLElement {
  return h('span', { class: 'm' }, ...mathRun(parseMath(src)));
}

/** Running text: words, $math$ and **key words**. */
export function inline(src: string): DocumentFragment {
  const fragment = document.createDocumentFragment();
  for (const t of parseText(src)) {
    if (t.t === 'plain') fragment.append(t.v);
    else if (t.t === 'term') fragment.append(h('b', { class: 'kw' }, t.v));
    else fragment.append(h('span', { class: 'm' }, ...mathRun(t.m)));
  }
  return fragment;
}

/** A sentence: its English as shown, its Korean kept for the long press. */
export function sentence(s: S, extra: Record<string, string> = {}): HTMLElement {
  const [en, ko] = s;
  if (onlyMath(en)) return h('span', { class: 'mline', ...extra }, inline(en));
  return h('span', { class: 's', tabindex: '-1', 'data-en': en, 'data-ko': ko, ...extra }, inline(en));
}

/** Sentences in a row, a space between them. */
export function sentences(list: readonly S[]): DocumentFragment {
  const fragment = document.createDocumentFragment();
  list.forEach((s, i) => {
    if (i) fragment.append(' ');
    fragment.append(sentence(s));
  });
  return fragment;
}

const SVG = 'http://www.w3.org/2000/svg';

export function figure(b: Extract<Block, { kind: 'figure' }>): HTMLElement {
  const doc = new DOMParser().parseFromString(`<svg xmlns="${SVG}" viewBox="0 0 ${b.w} ${b.h}">${b.svg}</svg>`, 'image/svg+xml');
  const svg = document.importNode(doc.documentElement, true) as unknown as SVGSVGElement;
  svg.setAttribute('width', String(b.w));
  svg.setAttribute('height', String(b.h));
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', plain(b.caption[0]));
  return h('figure', { class: 'fig' }, svg, h('figcaption', {}, sentence(b.caption)));
}

let checks = 0;

export function block(b: Block): HTMLElement {
  switch (b.kind) {
    case 'p': return h('p', { class: 'para' }, sentences(b.s));
    case 'why': return h('aside', { class: 'why' }, h('p', { class: 'box-label' }, 'Why it works'), h('p', { class: 'para' }, sentences(b.s)));
    case 'list': return h('ul', { class: 'points' }, ...b.s.map((s) => h('li', {}, sentence(s))));
    case 'math': return h('div', { class: 'math' }, ...b.lines.map((line) => h('p', {}, mathLine(line))));
    case 'example': return h('section', { class: 'example' },
      h('p', { class: 'box-label' }, 'Example'),
      h('p', { class: 'para ex-q' }, sentence(b.q)),
      h('ol', { class: 'steps' }, ...b.steps.map((s) => h('li', {}, sentence(s)))));
    case 'check': {
      checks += 1;
      const id = `ans-${checks}`;
      const answer = h('div', { class: 'answer', id, hidden: '' }, ...b.a.map((s) => h('p', { class: 'para' }, sentence(s))));
      const show = h('button', { class: 'btn show-answer', type: 'button', 'aria-expanded': 'false', 'aria-controls': id }, 'Show answer');
      show.addEventListener('click', () => {
        const open = answer.hidden;
        answer.hidden = !open;
        show.setAttribute('aria-expanded', String(open));
        show.textContent = open ? 'Hide answer' : 'Show answer';
      });
      return h('section', { class: 'check' }, h('p', { class: 'box-label' }, 'Check yourself'), h('p', { class: 'para' }, sentence(b.q)), show, answer);
    }
    case 'figure': return figure(b);
  }
}

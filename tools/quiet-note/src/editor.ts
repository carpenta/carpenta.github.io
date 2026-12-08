// A writing field on the page: a <textarea> while writing, and outside it the words as they read with their links to
// press. While a field is being written the bar above the keyboard offers [[ ]] 링크, 장절 and 완료, and once [[ is
// typed the places to link to show over it, kept up to date on every input event, so even while a Korean syllable is
// still being put together.
import { h } from './dom';
import type { Candidate } from './graph';
import { openLink } from './links';
import { particle } from './particles';
import { renderText } from './render';

export interface FieldSpec {
  /** The id stem: the textarea is `f-<key>`, the reading view `read-<key>`. */
  key: string;
  value: string;
  max: number;
  /** The lines the field shows when empty. */
  lines: number;
  labelledBy: string;
  describedBy?: string;
  placeholder?: string;
  serif?: boolean;
  onChange(value: string): void;
  /** Draws the reading view; renderText by default. */
  draw?(read: HTMLElement, value: string): void;
}

export interface EditorHost {
  candidates(query: string): Candidate[];
  /** Opens the passage sheet to choose a reference, then calls back with its words. */
  pickRef(done: (text: string) => void): void;
  /** Words for a candidate in the list. */
  describe(candidate: Candidate): { kind: string; name: string; note: string };
}

interface Live {
  spec: FieldSpec;
  ta: HTMLTextAreaElement;
  read: HTMLElement;
}

const LINE = 26;
const fields = new Map<HTMLTextAreaElement, Live>();
let host: EditorHost;
let active: Live | null = null;
/** While the passage sheet is open for 장절: the field and its selection, to put the reference back into. */
let pending: { live: Live; start: number; end: number } | null = null;
let shown: Candidate[] = [];
let chosen = 0;

const $ = (id: string) => document.getElementById(id)!;

function fit(ta: HTMLTextAreaElement, lines: number): void {
  ta.style.height = 'auto';
  ta.style.height = `${Math.max(lines * LINE, Math.ceil(ta.scrollHeight / LINE) * LINE)}px`;
}

function showRead(live: Live): void {
  const { spec, ta, read } = live;
  const empty = ta.value.trim() === '';
  read.replaceChildren();
  if (!empty) {
    if (spec.draw) spec.draw(read, ta.value);
    else read.append(renderText(ta.value));
  }
  read.hidden = empty;
  ta.hidden = !empty;
  if (empty) fit(ta, spec.lines);
}

/** Writes in the field: the textarea in place of the reading view, focused, the caret at `caret` (the end by default). */
export function edit(ta: HTMLTextAreaElement, caret = ta.value.length): void {
  const live = fields.get(ta);
  if (!live) return;
  live.read.hidden = true;
  ta.hidden = false;
  fit(ta, live.spec.lines);
  ta.focus({ preventScroll: false });
  ta.setSelectionRange(caret, caret);
}

export function field(spec: FieldSpec): HTMLElement {
  const ta = h('textarea', {
    class: `write ruled${spec.serif ? ' serif' : ''}`,
    id: `f-${spec.key}`,
    maxlength: String(spec.max),
    rows: String(spec.lines),
    'aria-labelledby': spec.labelledBy,
    autocomplete: 'off',
    spellcheck: 'false',
    ...(spec.describedBy ? { 'aria-describedby': spec.describedBy } : {}),
    ...(spec.placeholder ? { placeholder: spec.placeholder } : {}),
  });
  ta.value = spec.value;
  const read = h('div', {
    class: `read ruled${spec.serif ? ' serif' : ''}`,
    id: `read-${spec.key}`,
    role: 'textbox',
    tabindex: '0',
    'aria-multiline': 'true',
    'aria-labelledby': spec.labelledBy,
  });
  const live: Live = { spec, ta, read };
  fields.set(ta, live);
  read.addEventListener('click', (event) => {
    if ((event.target as Element).closest('a')) return;
    edit(ta);
  });
  read.addEventListener('keydown', (event) => {
    if (event.target !== read || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    edit(ta);
  });
  ta.addEventListener('focus', () => {
    active = live;
    document.body.dataset.writing = '';
    $('toolbar').hidden = false;
    placeBar();
    suggest();
  });
  ta.addEventListener('blur', () => {
    // Taps on the bar or the list keep the focus (mousedown is held back there); anything else ends the writing.
    if (pending?.live === live) return;
    active = null;
    delete document.body.dataset.writing;
    $('toolbar').hidden = true;
    closeSuggest();
    showRead(live);
  });
  ta.addEventListener('input', () => {
    fit(ta, spec.lines);
    spec.onChange(ta.value);
    suggest();
  });
  ta.addEventListener('keydown', (event) => {
    if ($('suggest').hidden || event.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      choose(chosen + (event.key === 'ArrowDown' ? 1 : -1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      pick(shown[chosen]);
    } else if (event.key === 'Escape') {
      closeSuggest();
    }
  });
  queueMicrotask(() => showRead(live));
  return h('div', { class: 'field' }, read, ta);
}

/** Puts text into the field being written in place of its selection, then as if typed. */
function insert(live: Live, start: number, end: number, text: string, caret = start + text.length): void {
  const { ta } = live;
  ta.value = `${ta.value.slice(0, start)}${text}${ta.value.slice(end)}`.slice(0, live.spec.max);
  ta.setSelectionRange(caret, caret);
  fit(ta, live.spec.lines);
  live.spec.onChange(ta.value);
  suggest();
}

function suggest(): void {
  if (!active) return closeSuggest();
  const { ta } = active;
  const open = ta.selectionStart === ta.selectionEnd ? openLink(ta.value, ta.selectionStart) : null;
  if (!open) return closeSuggest();
  shown = host.candidates(open.query);
  const list = $('suggest-list');
  list.replaceChildren(
    ...shown.map((candidate, i) => {
      const words = host.describe(candidate);
      const option = h('li', { class: `opt opt-${candidate.kind}`, id: `opt-${i}`, role: 'option', 'aria-selected': 'false' },
        h('span', { class: 'opt-kind' }, words.kind),
        h('span', { class: 'opt-main' }, h('span', { class: 'opt-name' }, words.name), words.note ? h('span', { class: 'opt-note' }, words.note) : null),
      );
      option.addEventListener('click', () => pick(candidate));
      return option;
    }),
  );
  setText('suggest-head', open.query ? `‘${open.query}’${particle(open.query, '과')} 맞는 곳` : '링크할 곳');
  $('suggest').hidden = shown.length === 0;
  ta.setAttribute('aria-controls', 'suggest-list');
  ta.setAttribute('aria-expanded', String(shown.length > 0));
  choose(0);
}

function setText(id: string, text: string): void {
  const el = $(id);
  if (el.textContent !== text) el.textContent = text;
}

function choose(index: number): void {
  if (!shown.length) return;
  chosen = (index + shown.length) % shown.length;
  for (const [i, option] of [...$('suggest-list').children].entries()) option.setAttribute('aria-selected', String(i === chosen));
  active?.ta.setAttribute('aria-activedescendant', `opt-${chosen}`);
  $(`opt-${chosen}`).scrollIntoView({ block: 'nearest' });
}

function closeSuggest(): void {
  $('suggest').hidden = true;
  shown = [];
  active?.ta.removeAttribute('aria-activedescendant');
  active?.ta.setAttribute('aria-expanded', 'false');
}

/** Puts the chosen place in as a link: [[용서]], [[2026-11-30]], or [[새 이름]] for a new topic. */
function pick(candidate: Candidate | undefined): void {
  if (!active || !candidate) return;
  const { ta } = active;
  const open = openLink(ta.value, ta.selectionStart);
  if (!open) return;
  const name = candidate.kind === 'page' ? candidate.page.name : candidate.kind === 'entry' ? candidate.entry.date : candidate.name;
  // A ]] already standing after the caret (from [[ ]] 링크) is taken in, not doubled.
  const close = ta.value.slice(ta.selectionStart, ta.selectionStart + 2) === ']]' ? 2 : 0;
  insert(active, open.start, ta.selectionStart + close, `[[${name}]]`);
}

/** Keeps the bar and the list just above the keyboard: the visual viewport's foot, which iOS moves as it opens. */
function placeBar(): void {
  const vv = window.visualViewport;
  const covered = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0;
  document.documentElement.style.setProperty('--kb', `${Math.round(covered)}px`);
}

export function setupEditor(next: EditorHost): void {
  host = next;
  window.visualViewport?.addEventListener('resize', placeBar);
  window.visualViewport?.addEventListener('scroll', placeBar);
  // Holding back mousedown keeps the textarea focused, and the keyboard up, as the bar and the list are tapped.
  for (const id of ['toolbar', 'suggest']) $(id).addEventListener('mousedown', (event) => event.preventDefault());
  $('tb-link').addEventListener('click', () => {
    if (!active) return;
    const { ta } = active;
    const [start, end] = [ta.selectionStart, ta.selectionEnd];
    const picked = ta.value.slice(start, end);
    if (picked) insert(active, start, end, `[[${picked}]]`);
    else insert(active, start, end, '[[]]', start + 2);
  });
  $('tb-ref').addEventListener('click', () => {
    if (!active) return;
    const live = active;
    pending = { live, start: live.ta.selectionStart, end: live.ta.selectionEnd };
    host.pickRef((text) => {
      const at = pending;
      pending = null;
      if (!at) return;
      edit(at.live.ta, at.start);
      if (text) insert(at.live, at.start, at.end, text);
      else at.live.ta.setSelectionRange(at.start, at.end);
    });
  });
  $('tb-done').addEventListener('click', () => active?.ta.blur());
}

/** The sheet for 장절 was closed without a choice: back to writing where the caret was. */
export function cancelPick(): void {
  if (!pending) return;
  const at = pending;
  pending = null;
  edit(at.live.ta, at.start);
}

/** Forgets the fields of a view that is drawn again. */
export function dropFields(root: Element): void {
  for (const ta of root.querySelectorAll('textarea')) fields.delete(ta);
}

/** The field being written, if any. */
export const writing = (): boolean => active !== null;

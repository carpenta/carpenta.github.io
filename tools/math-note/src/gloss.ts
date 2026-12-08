// The long press: hold a sentence for half a second and a highlighter runs across it, then a navy slip opens under it
// with its Korean reading, the chapter's key words it holds, and a way to keep it in the note. From the keyboard the
// sentences are one stop: the arrow keys move between them, Enter or Space opens the slip, Escape closes it.
import { $, h } from './dom';
import { inline } from './render';
import { termsIn, type Term } from './words';

export const HOLD_MS = 500;
/** How far a finger may drift before the press counts as a scroll. */
const SLOP = 10;

export interface GlossHost {
  /** The key words of the chapter the sentence is read in. */
  termsFor(el: HTMLElement): readonly Term[];
  /** Whether the sentence can be kept in a note, and whether it is. */
  keepState(el: HTMLElement): { can: boolean; kept: boolean };
  /** Keeps or lets go of the sentence; its new state. */
  toggleKeep(el: HTMLElement): boolean;
}

export interface Gloss {
  close(): void;
  /** After a view is drawn: makes its first sentence the keyboard's stop. */
  refresh(): void;
}

const visible = (el: HTMLElement) => el.offsetParent !== null || el.getClientRects().length > 0;

export function setupGloss(root: HTMLElement, host: GlossHost): Gloss {
  const slip = $('gloss');
  const ko = $('gloss-ko');
  const words = $('gloss-words');
  const keep = $<HTMLButtonElement>('gloss-keep');
  const closeBtn = $<HTMLButtonElement>('gloss-close');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  let press: { el: HTMLElement; id: number; x: number; y: number; timer: number } | null = null;
  let open: HTMLElement | null = null;
  let swallowClick = false;

  const all = () => [...root.querySelectorAll<HTMLElement>('.s')].filter(visible);

  const rove = (el: HTMLElement) => {
    for (const s of root.querySelectorAll<HTMLElement>('.s[tabindex="0"]')) if (s !== el) s.tabIndex = -1;
    el.tabIndex = 0;
  };

  const cancel = () => {
    if (!press) return;
    window.clearTimeout(press.timer);
    press.el.classList.remove('pressing');
    press = null;
  };

  function place(el: HTMLElement, x: number | null) {
    const rects = [...el.getClientRects()];
    const first = rects[0] ?? el.getBoundingClientRect();
    const last = rects[rects.length - 1] ?? first;
    // The slip's words keep the lesson's column: it stands out from the column by its own padding (16px, style.css).
    const column = (root.querySelector('.view') ?? root).getBoundingClientRect();
    const width = column.width + 32;
    const left = column.left - 16;
    slip.style.width = `${width}px`;
    slip.style.left = `${left + window.scrollX}px`;
    const height = slip.offsetHeight;
    const top = $('top').getBoundingClientRect().bottom;
    const bottom = $('tabbar').getBoundingClientRect().top || window.innerHeight;
    const above = last.bottom + 12 + height > bottom && first.top - 12 - height > top;
    slip.classList.toggle('above', above);
    slip.style.top = `${(above ? first.top - 12 - height : last.bottom + 12) + window.scrollY}px`;
    const point = x ?? first.left + Math.min(first.width, 48) / 2;
    slip.style.setProperty('--arrow-x', `${Math.max(18, Math.min(width - 18, point - left))}px`);
  }

  function show(el: HTMLElement, x: number | null, byKeyboard: boolean) {
    close(false);
    open = el;
    el.classList.add('on');
    ko.replaceChildren(inline(el.dataset.ko ?? ''));
    const en = el.dataset.en ?? '';
    const found = termsIn(en, host.termsFor(el)).filter(([term]) => term.toLowerCase() !== en.toLowerCase());
    words.replaceChildren(...found.map(([term, kor]) => h('li', {}, h('span', { class: 'gw-en' }, inline(term)), h('span', { class: 'gw-ko', lang: 'ko' }, kor))));
    words.hidden = found.length === 0;
    const state = host.keepState(el);
    keep.hidden = !state.can;
    setKept(state.kept);
    slip.hidden = false;
    place(el, x);
    if (byKeyboard) slip.focus();
  }

  function setKept(kept: boolean) {
    keep.setAttribute('aria-pressed', String(kept));
    keep.querySelector('span')!.textContent = kept ? 'Kept' : 'Keep';
  }

  function close(focusBack: boolean) {
    if (!open) return;
    const el = open;
    open = null;
    slip.hidden = true;
    el.classList.remove('on');
    if (focusBack && el.isConnected) el.focus();
  }

  root.addEventListener('pointerdown', (e) => {
    swallowClick = false;
    const el = (e.target as Element).closest<HTMLElement>('.s');
    if (!el || !e.isPrimary || e.button !== 0) return;
    cancel();
    const timer = window.setTimeout(() => {
      if (!press) return;
      const { el: held, x } = press;
      press = null;
      held.classList.remove('pressing');
      swallowClick = true;
      try {
        // Chrome allows vibration only after a tap on the page and logs an error before one; a finger held still is
        // not a tap yet, so the very first long press of a visit stays silent.
        if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(8);
      } catch {
        // No vibration here.
      }
      show(held, x, false);
    }, HOLD_MS);
    press = { el, id: e.pointerId, x: e.clientX, y: e.clientY, timer };
    if (!reduce.matches) el.classList.add('pressing');
  });

  root.addEventListener('pointermove', (e) => {
    if (press && e.pointerId === press.id && Math.hypot(e.clientX - press.x, e.clientY - press.y) > SLOP) cancel();
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave'] as const) {
    root.addEventListener(type, (e) => {
      if (press && e.pointerId === press.id) cancel();
    });
  }
  // A finger that starts to scroll ends the press with pointercancel: the browser takes the touch for panning.

  // A long press is not a right click, a tap on a link, or the start of a selection.
  root.addEventListener('contextmenu', (e) => {
    if ((e.target as Element).closest('.s')) e.preventDefault();
  });
  root.addEventListener('click', (e) => {
    if (!swallowClick) return;
    swallowClick = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);

  root.addEventListener('focusin', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('.s');
    if (el) rove(el);
  });

  root.addEventListener('keydown', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('.s');
    if (!el || e.target !== el) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (open === el) close(true);
      else show(el, null, true);
    } else if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) {
      const list = all();
      const next = list[list.indexOf(el) + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1)];
      if (next) {
        e.preventDefault();
        close(false);
        next.focus();
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      close(true);
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (open && !slip.contains(e.target as Node)) close(false);
  });
  window.addEventListener('resize', () => close(false));

  keep.addEventListener('click', () => {
    if (!open) return;
    const kept = host.toggleKeep(open);
    open.classList.toggle('kept', kept);
    setKept(kept);
  });
  closeBtn.addEventListener('click', () => close(true));

  return {
    close: () => close(false),
    refresh() {
      const first = all()[0];
      if (first) rove(first);
    },
  };
}

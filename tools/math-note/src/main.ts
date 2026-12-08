// Math Note: Korean middle-school math, read in English, one chapter at a time, with a note for each chapter in the
// reader's own words. Every sentence holds its Korean reading for the long press (gloss.ts). Everything is kept in this
// browser's localStorage; nothing is sent anywhere (CSP connect-src 'none').
import './fonts.css';
import './style.css';
import { BACKUP_TYPE, backupName, backupText, mergeBackup, parseBackup } from './backup';
import { backupLine, nudgeText, shouldAskBackup, type BackupMark } from './backup-nudge';
import { CHAPTERS, sentences as chapterSentences } from './content';
import { localDate, shortDay } from './dates';
import { $, h, setText } from './dom';
import { setupGloss } from './gloss';
import { icon } from './icons';
import { emptyNote, FIELDS, firstLine, hasWords, LIMITS, noteFor, parseNotes, putNote, toggleKept, type Field, type Note, type Status } from './notes';
import { registerOffline } from './offline';
import { chapterNo, entryOf, OUTLINE, YEARS } from './outline';
import { block, sentence } from './render';
import { DEFAULT_PREFS, KEYS, pageStorage, parsePrefs, Store, type Prefs } from './storage';
import type { Chapter, S } from './types';
import { VERSION_LABEL } from './version';

// ---------- State and storage ----------

const store = new Store(pageStorage());
let notes: Note[] = [];
let prefs: Prefs = { ...DEFAULT_PREFS };
let notices: string[] = [];
let today = localDate();
/** The backup ask, put away for this visit. */
let nudgeAway = false;
let persistAsked = false;

function load(): void {
  const found: string[] = [];
  const read = <T>(key: string, parse: (value: unknown) => T | null, what: string): T | null => {
    const r = store.read(key, parse);
    if (r.state === 'ok') return r.value;
    if (r.state === 'unreadable') found.push(r.copied ? `Your saved ${what} could not be read, so they were set aside on this device. Load a backup file from the menu to bring your notes back.` : `Your saved ${what} could not be read, and nothing more is saved here so they stay as they are. Save new notes in a backup file from the menu.`);
    return null;
  };
  notes = read(KEYS.notes, parseNotes, 'notes') ?? [];
  prefs = read(KEYS.prefs, parsePrefs, 'settings') ?? { ...DEFAULT_PREFS };
  notices = found;
}

function save(key: string, value: unknown): boolean {
  if (!persistAsked) {
    persistAsked = true;
    void navigator.storage?.persist?.()?.catch(() => undefined);
  }
  const ok = store.write(key, value);
  if (!ok && store.available) toast('Could not save. Save a backup file from the menu.');
  return ok;
}

let notesTimer = 0;
let notesDirty = false;

function saveNotesSoon(): void {
  notesDirty = true;
  window.clearTimeout(notesTimer);
  notesTimer = window.setTimeout(flushNotes, 400);
}

function flushNotes(): void {
  window.clearTimeout(notesTimer);
  if (!notesDirty) return;
  notesDirty = false;
  save(KEYS.notes, notes);
  showStatus();
}

const savePrefs = () => save(KEYS.prefs, prefs);

function updateNote(chapter: string, patch: Partial<Note>): Note {
  const next = { ...(noteFor(notes, chapter) ?? emptyNote(chapter)), ...patch, updatedAt: Date.now() };
  notes = putNote(notes, next);
  saveNotesSoon();
  return next;
}

const written = () => notes.filter(hasWords).length;

// ---------- Small parts ----------

let toastTimer = 0;
function toast(text: string): void {
  const el = $('toast');
  el.textContent = text;
  el.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { el.hidden = true; }, 3600);
}

function openSheet(id: string): HTMLDialogElement {
  gloss.close();
  const dialog = $<HTMLDialogElement>(id);
  if (!dialog.open) {
    dialog.showModal();
    // The sheet itself takes focus as it opens, not its ✕ (Range Note's v21).
    dialog.focus();
  }
  return dialog;
}

const STATUS_LABEL: Record<'none' | Status, string> = { none: 'Not yet', reading: 'Reading', understood: 'Got it' };

/** A chapter's state as a graph square: empty, half or full. */
function square(status: Status | null, label = true): HTMLElement {
  const sq = h('span', { class: 'sq', 'aria-hidden': 'true' });
  if (status) sq.dataset.state = status;
  if (!label) return sq;
  return h('span', { class: 'mark' }, sq, h('span', { class: 'sr' }, STATUS_LABEL[status ?? 'none']));
}

const pad2 = (n: number) => String(n).padStart(2, '0');
const clock = (ms: number) => { const d = new Date(ms); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** The chapter's sentence with this English, so a kept sentence shows with its Korean. */
function sentenceIn(chapter: Chapter | undefined, en: string): S {
  return (chapter && chapterSentences(chapter).find(([e]) => e === en)) || [en, ''];
}

// The first lesson the app gives: the long press, tried on the sentence that tells of it.
const TRY: S = ['Press and hold any sentence to read it in Korean. Try it on this one.', '어떤 문장이든 길게 누르면 한국어로 읽을 수 있다. 이 문장에서 해 보자.'];
const TAGLINE: S = ['Korean middle-school math, read in English, one chapter at a time.', '한국 중학교 수학을 영어로, 한 챕터씩 읽는다.'];
const WORDS_TRY: S = ['Press and hold a word to see it in Korean.', '단어를 길게 누르면 한국어 뜻이 보인다.'];

// ---------- Routes ----------

type Route =
  | { view: 'chapters' }
  | { view: 'lesson'; id: string }
  | { view: 'note'; id: string }
  | { view: 'notes' }
  | { view: 'words'; year: 1 | 2 | 3 };

function parseRoute(hash: string): Route {
  let parts: string[];
  try {
    parts = hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  } catch {
    return { view: 'chapters' };
  }
  const [head, a, b] = parts;
  if (head === 'c' && a && CHAPTERS.has(a)) return b === 'note' ? { view: 'note', id: a } : { view: 'lesson', id: a };
  if (head === 'notes') return { view: 'notes' };
  if (head === 'words') {
    const year = Number(a);
    const fallback = (prefs.last && entryOf(prefs.last)?.year) || 1;
    return { view: 'words', year: year === 1 || year === 2 || year === 3 ? year : fallback };
  }
  return { view: 'chapters' };
}

/** How many pages of this app lie behind the one shown in this tab's history, so the top bar's back key goes where the
 * reader came from. Kept in each history entry's state: a page reached again by going back finds its own depth, and a
 * link to the chapter before (which is not going back) gets a new one. */
let depth = -1;

function onRoute(): void {
  const state = history.state as { depth?: unknown } | null;
  if (typeof state?.depth === 'number') depth = state.depth;
  else {
    depth += 1;
    history.replaceState({ depth }, '');
  }
  // A sheet belongs to the page it opened on: going back (Android's back key, the browser's) closes it with the page.
  for (const dialog of document.querySelectorAll<HTMLDialogElement>('dialog[open]')) dialog.close();
  render();
  window.scrollTo(0, 0);
}

function goBack(): void {
  if (depth > 0) history.back();
  else location.hash = '#/';
}

let route: Route = { view: 'chapters' };

function render(): void {
  flushNotes();
  gloss.close();
  today = localDate();
  route = parseRoute(location.hash);
  const leaf = $('leaf');
  const view =
    route.view === 'lesson' ? lessonView(CHAPTERS.get(route.id)!)
    : route.view === 'note' ? noteView(CHAPTERS.get(route.id)!)
    : route.view === 'notes' ? notesView()
    : route.view === 'words' ? wordsView(route.year)
    : chaptersView();
  leaf.replaceChildren(view);
  const current = route.view === 'chapters' ? 'tab-chapters' : route.view === 'notes' ? 'tab-notes' : route.view === 'words' ? 'tab-words' : '';
  for (const id of ['tab-chapters', 'tab-notes', 'tab-words']) {
    if (id === current) $(id).setAttribute('aria-current', 'page');
    else $(id).removeAttribute('aria-current');
  }
  $('back-btn').hidden = current !== '';
  const no = route.view === 'lesson' || route.view === 'note' ? chapterNo(route.id) : 0;
  setText($('top-title'),
    route.view === 'lesson' ? `Chapter ${no} of ${OUTLINE.length}`
    : route.view === 'note' ? `My note, chapter ${no}`
    : route.view === 'notes' ? 'My notes'
    : route.view === 'words' ? 'Key words'
    : 'Math Note');
  if (route.view === 'lesson' && prefs.last !== route.id) {
    prefs = { ...prefs, last: route.id };
    savePrefs();
  }
  showStatus();
  gloss.refresh();
}

function showStatus(): void {
  let text = '';
  if (!store.available) text = 'This browser is not saving';
  else if (route.view === 'note') {
    const note = noteFor(notes, route.id);
    if (note?.updatedAt && !notesDirty) text = `Saved ${clock(note.updatedAt)}`;
  }
  setText($('top-status'), text);
}

// ---------- Chapters ----------

function chaptersView(): HTMLElement {
  const view = h('div', { class: 'view' });
  for (const text of notices) view.append(h('div', { class: 'notice', role: 'alert' }, h('p', {}, text)));
  view.append(h('header', { class: 'book-head' },
    h('h1', { class: 'book-title' }, 'Math Note'),
    h('p', { class: 'book-line' }, sentence(TAGLINE))));
  view.append(h('div', { class: 'try' }, h('p', {}, sentence(TRY))));

  const last = prefs.last ? entryOf(prefs.last) : undefined;
  if (last && CHAPTERS.has(last.id)) {
    view.append(h('a', { class: 'continue', href: `#/c/${last.id}` },
      h('span', { class: 'c-text' }, h('span', { class: 'c-label' }, `Continue: chapter ${chapterNo(last.id)}`), h('span', { class: 'c-title' }, last.title[0])),
      icon('forward', 'ctl')));
  }

  const reason = nudgeAway ? null : shouldAskBackup(written(), backupMark(), today);
  if (reason) {
    const later = h('button', { class: 'btn', type: 'button' }, 'Not now');
    const saveBtn = h('button', { class: 'btn primary', type: 'button' }, icon('download', 'ctl'), 'Save backup file');
    const card = h('div', { class: 'notice', role: 'region', 'aria-label': 'Backup' }, h('p', {}, nudgeText(reason, written(), backupMark(), today)), h('div', { class: 'row' }, saveBtn, later));
    later.addEventListener('click', () => { nudgeAway = true; card.remove(); });
    saveBtn.addEventListener('click', () => { saveBackupFile(); card.remove(); });
    view.append(card);
  }

  for (const y of YEARS) {
    const entries = OUTLINE.filter((e) => e.year === y.year);
    const states = entries.map((e) => noteFor(notes, e.id)?.status ?? null);
    const got = states.filter((s) => s === 'understood').length;
    view.append(h('section', { class: 'year', 'aria-labelledby': `year-${y.year}` },
      h('header', { class: 'year-head' },
        h('h2', { id: `year-${y.year}` }, sentence(y.title)),
        h('span', { class: 'year-count' },
          h('span', { class: 'squares', 'aria-hidden': 'true' }, ...states.map((s) => square(s, false))),
          h('span', { class: 'meta' }, `${got} of ${entries.length} understood`))),
      h('ol', { class: 'toc' }, ...entries.map((e) => {
        const note = noteFor(notes, e.id);
        const no = h('span', { class: 'no' }, String(chapterNo(e.id)));
        if (!CHAPTERS.has(e.id)) return h('li', {}, h('span', { class: 'soon' }, no, ' ', e.title[0]));
        return h('li', {}, h('a', { href: `#/c/${e.id}`, 'data-chapter': e.id },
          no,
          h('span', { class: 'ch-title' }, sentence(e.title)),
          h('span', { class: 'marks' }, note && hasWords(note) ? h('span', { class: 'pen', title: 'Has a note' }, icon('written', 'pill'), h('span', { class: 'sr' }, 'Has a note')) : null, square(note?.status ?? null))));
      }))));
  }
  return view;
}

// ---------- A lesson ----------

function lessonView(c: Chapter): HTMLElement {
  const e = entryOf(c.id)!;
  const no = chapterNo(c.id);
  const note = noteFor(notes, c.id);
  const view = h('article', { class: 'view lesson', 'data-chapter': c.id, 'data-keep': '' });
  view.append(h('header', { class: 'lesson-head' },
    h('p', { class: 'meta' }, `Year ${e.year}`),
    h('h1', { class: 'lesson-title' }, sentence(e.title))));
  view.append(h('section', { class: 'big-idea', 'aria-labelledby': 'big-idea' }, h('p', { class: 'box-label', id: 'big-idea' }, 'The big idea'), h('p', { class: 'para' }, sentence(c.bigIdea))));
  c.sections.forEach((s, i) => {
    view.append(h('section', { class: 'part', 'aria-labelledby': `part-${i + 1}` },
      h('h2', { class: 'part-title', id: `part-${i + 1}` }, h('span', { class: 'part-no' }, `${no}.${i + 1}`), sentence(s.title)),
      ...s.blocks.map(block)));
  });
  view.append(h('section', { class: 'section', 'aria-labelledby': 'key-words' },
    h('h2', { class: 'h2', id: 'key-words' }, 'Key words'),
    h('ul', { class: 'terms' }, ...c.terms.map((t) => h('li', {}, sentence(t))))));
  view.append(h('section', { class: 'section', 'aria-labelledby': 'sources' },
    h('h2', { class: 'h2', id: 'sources' }, 'Sources'),
    h('ul', { class: 'sources' }, ...c.sources.map((s) => h('li', {},
      h('span', { class: 'meta' }, `${s.use === 'adapted' ? 'Adapted from' : 'Read more'}, ${s.licence}`),
      h('a', { class: 'wl', href: s.url, target: '_blank', rel: 'noreferrer noopener' }, s.title, icon('external', 'pill')))))));

  const i = OUTLINE.findIndex((x) => x.id === c.id);
  const prev = OUTLINE.slice(0, i).reverse().find((x) => CHAPTERS.has(x.id));
  const next = OUTLINE.slice(i + 1).find((x) => CHAPTERS.has(x.id));
  view.append(h('footer', { class: 'lesson-foot' },
    h('a', { class: 'btn primary', href: `#/c/${c.id}/note` }, icon('notes', 'ctl'), note && hasWords(note) ? 'Open my note' : 'Write my note'),
    h('nav', { class: 'pager', 'aria-label': 'Chapters' },
      prev ? h('a', { class: 'prev', href: `#/c/${prev.id}` }, h('span', { class: 'meta' }, `Chapter ${chapterNo(prev.id)}`), h('span', { class: 'p-title' }, prev.title[0])) : null,
      next ? h('a', { class: 'next', href: `#/c/${next.id}` }, h('span', { class: 'meta' }, `Chapter ${chapterNo(next.id)}`), h('span', { class: 'p-title' }, next.title[0])) : null)));

  const kept = new Set(note?.kept ?? []);
  for (const el of view.querySelectorAll<HTMLElement>('.s')) if (kept.has(el.dataset.en ?? '')) el.classList.add('kept');
  return view;
}

// ---------- A note ----------

const FIELD_TEXT: Record<Field, { label: string; hint: string }> = {
  understood: { label: 'What I understood', hint: 'The big idea in your own words, with an example you made up.' },
  why: { label: 'Why it works, in my own words', hint: 'Explain it as you would to a friend who missed the lesson.' },
  wonder: { label: 'Still wondering', hint: 'A question to ask, or a step that still feels shaky.' },
};

function grow(area: HTMLTextAreaElement): void {
  area.style.height = 'auto';
  area.style.height = `${area.scrollHeight + 2}px`;
}

function noteView(c: Chapter): HTMLElement {
  const e = entryOf(c.id)!;
  const no = chapterNo(c.id);
  let note = noteFor(notes, c.id) ?? emptyNote(c.id);
  const view = h('div', { class: 'view note', 'data-chapter': c.id });
  view.append(h('header', { class: 'lesson-head' },
    h('p', { class: 'meta' }, `My note on chapter ${no}`),
    h('h1', { class: 'lesson-title' }, sentence(e.title))));

  const choices = ([null, 'reading', 'understood'] as const).map((status) => {
    const b = h('button', { class: 'state', type: 'button', 'aria-pressed': String(note.status === status) }, square(status, false), STATUS_LABEL[status ?? 'none']);
    b.addEventListener('click', () => {
      note = updateNote(c.id, { status });
      for (const [j, other] of choices.entries()) other.setAttribute('aria-pressed', String([null, 'reading', 'understood'][j] === status));
    });
    return b;
  });
  view.append(h('div', { class: 'states', role: 'group', 'aria-label': 'Where I am with this chapter' }, ...choices));

  const areas: HTMLTextAreaElement[] = [];
  for (const f of FIELDS) {
    const area = h('textarea', { class: 'write', id: `f-${f}`, rows: '3', maxlength: String(LIMITS.text), spellcheck: 'true', 'aria-describedby': `h-${f}` });
    area.value = note[f];
    area.addEventListener('input', () => {
      note = updateNote(c.id, { [f]: area.value });
      grow(area);
    });
    areas.push(area);
    view.append(h('div', { class: 'field' },
      h('label', { class: 'field-label', for: `f-${f}` }, FIELD_TEXT[f].label),
      h('span', { class: 'field-hint', id: `h-${f}` }, FIELD_TEXT[f].hint),
      area));
  }
  requestAnimationFrame(() => areas.forEach(grow));

  const keptPart = h('section', { class: 'section', 'aria-labelledby': 'kept' }, h('h2', { class: 'h2', id: 'kept' }, 'Sentences I kept'));
  const drawKept = () => {
    keptPart.replaceChildren(keptPart.firstChild!);
    if (!note.kept.length) {
      keptPart.append(h('p', { class: 'hint' }, 'Press and hold a sentence in the lesson, then choose Keep. It will wait here.'));
      return;
    }
    keptPart.append(h('ul', { class: 'kept-list' }, ...note.kept.map((en) => {
      const remove = h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Remove this sentence' }, icon('close', 'ctl'));
      remove.addEventListener('click', () => {
        note = updateNote(c.id, { kept: toggleKept(note, en).kept });
        drawKept();
        gloss.refresh();
      });
      return h('li', {}, h('span', {}, sentence(sentenceIn(c, en))), remove);
    })));
  };
  drawKept();
  view.append(keptPart);
  view.append(h('div', { class: 'row' }, h('a', { class: 'btn', href: `#/c/${c.id}` }, icon('back', 'ctl'), 'Back to the lesson')));
  return view;
}

// ---------- My notes ----------

function notesView(): HTMLElement {
  const view = h('div', { class: 'view' });
  const list = OUTLINE.map((e) => noteFor(notes, e.id)).filter((n): n is Note => n !== undefined && CHAPTERS.has(n.chapter));
  view.append(h('header', { class: 'book-head' }, h('h1', { class: 'book-title' }, 'My notes'), h('p', { class: 'meta' }, list.length ? `${plural(list.length, 'chapter')} with a note` : 'Nothing written yet')));
  if (!list.length) {
    view.append(h('p', { class: 'hint' }, 'Open a chapter, read it, then write what you understood. Your notes gather here.'));
    view.append(h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/' }, icon('chapters', 'ctl'), 'Go to the chapters')));
    return view;
  }
  view.append(h('ul', { class: 'list' }, ...list.map((n) => {
    const e = entryOf(n.chapter)!;
    const line = firstLine(n);
    const meta = [n.kept.length ? plural(n.kept.length, 'sentence') + ' kept' : '', n.updatedAt ? shortDay(n.updatedAt) : ''].filter(Boolean).join(', ');
    return h('li', {}, h('a', { class: 'note-row', href: `#/c/${n.chapter}/note` },
      h('span', { class: 'no' }, String(chapterNo(n.chapter))),
      h('span', { class: 'n-title' }, e.title[0]),
      square(n.status),
      line ? h('span', { class: 'n-line' }, line) : null,
      meta ? h('span', { class: 'meta n-meta' }, meta) : null));
  })));
  return view;
}

// ---------- Key words ----------

function wordsView(year: 1 | 2 | 3): HTMLElement {
  const view = h('div', { class: 'view' });
  view.append(h('header', { class: 'book-head' }, h('h1', { class: 'book-title' }, 'Key words'), h('p', { class: 'book-line' }, sentence(WORDS_TRY))));
  view.append(h('nav', { class: 'years', 'aria-label': 'Year' }, ...YEARS.map((y) => {
    const a = h('a', { href: `#/words/${y.year}` }, `Year ${y.year}`);
    if (y.year === year) a.setAttribute('aria-current', 'page');
    return a;
  })));
  for (const e of OUTLINE.filter((x) => x.year === year)) {
    const c = CHAPTERS.get(e.id);
    if (!c) continue;
    view.append(h('section', { class: 'word-group', 'data-chapter': c.id, 'aria-labelledby': `w-${c.id}` },
      h('h2', { id: `w-${c.id}` }, h('span', { class: 'part-no' }, String(chapterNo(c.id))), h('a', { class: 'wl', href: `#/c/${c.id}` }, e.title[0])),
      h('ul', { class: 'terms' }, ...c.terms.map((t) => h('li', {}, sentence(t))))));
  }
  return view;
}

// ---------- The long press ----------

const chapterOf = (el: HTMLElement): Chapter | undefined => {
  const id = el.closest<HTMLElement>('[data-chapter]')?.dataset.chapter;
  return id ? CHAPTERS.get(id) : undefined;
};

const gloss = setupGloss($('leaf'), {
  termsFor: (el) => chapterOf(el)?.terms ?? [],
  keepState(el) {
    const c = chapterOf(el);
    if (!c || !el.closest('[data-keep]')) return { can: false, kept: false };
    return { can: true, kept: noteFor(notes, c.id)?.kept.includes(el.dataset.en ?? '') ?? false };
  },
  toggleKeep(el) {
    const c = chapterOf(el)!;
    const en = el.dataset.en ?? '';
    const next = updateNote(c.id, { kept: toggleKept(noteFor(notes, c.id) ?? emptyNote(c.id), en).kept });
    flushNotes();
    const kept = next.kept.includes(en);
    toast(kept ? 'Kept in your note.' : 'Taken out of your note.');
    return kept;
  },
});

// ---------- Menu: backup, the home screen, about ----------

function backupMark(): BackupMark | null {
  return prefs.backedUpAt ? { at: prefs.backedUpAt, count: prefs.backedUpCount ?? null } : null;
}

function canShareFiles(): boolean {
  try {
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File(['{}'], 'math-note-backup.json', { type: BACKUP_TYPE })] });
  } catch {
    return false;
  }
}

function renderMenu(): void {
  const line = backupLine(written(), backupMark(), today);
  const status = $('backup-status');
  setText(status, `${store.available ? '' : 'This browser is not saving, so notes last only while the page is open. '}${line.text}`);
  status.classList.toggle('warn', !store.available || line.warn);
  $('backup-share').hidden = !canShareFiles();
}

function backedUp(): void {
  prefs = { ...prefs, backedUpAt: localDate(), backedUpCount: written() };
  savePrefs();
  renderMenu();
}

function download(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const link = h('a', { href: url, download: name, hidden: '' });
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function saveBackupFile(): void {
  flushNotes();
  const now = new Date();
  download(new Blob([backupText(notes, now)], { type: BACKUP_TYPE }), backupName(now));
  backedUp();
  toast('Backup file saved.');
}

async function shareBackupFile(): Promise<void> {
  flushNotes();
  const now = new Date();
  const file = new File([backupText(notes, now)], backupName(now), { type: BACKUP_TYPE });
  try {
    await navigator.share({ files: [file], title: 'Math Note backup' });
    backedUp();
  } catch (error) {
    if ((error as DOMException).name !== 'AbortError') toast('Could not share. Try Save backup file.');
  }
}

$('menu-btn').addEventListener('click', () => {
  flushNotes();
  renderMenu();
  openSheet('menu-sheet');
  $('menu-btn').setAttribute('aria-expanded', 'true');
});
$('menu-sheet').addEventListener('close', () => $('menu-btn').setAttribute('aria-expanded', 'false'));
$('backup-save').addEventListener('click', saveBackupFile);
$('backup-share').addEventListener('click', () => { void shareBackupFile(); });
$('backup-load').addEventListener('click', () => $('backup-file').click());
$('backup-file').addEventListener('change', async () => {
  const input = $<HTMLInputElement>('backup-file');
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  const data = parseBackup(await file.text());
  if (!data) {
    toast('This is not a Math Note backup file.');
    return;
  }
  flushNotes();
  const merged = mergeBackup(notes, data);
  const keptLine = merged.kept ? ` ${plural(merged.kept, 'note')} written here too kept this device's words.` : '';
  notes = merged.notes;
  save(KEYS.notes, notes);
  toast(merged.added ? `Added ${plural(merged.added, 'note')}.${keptLine}` : `Nothing new to add.${keptLine}`);
  renderMenu();
  render();
});

$('home-open').addEventListener('click', () => openSheet('home-sheet'));
$('hs-ok').addEventListener('click', () => $<HTMLDialogElement>('home-sheet').close());

// What the lessons were made from: Illustrative Mathematics' CC BY 4.0 curricula, adapted, and OpenStax books, linked.
function credits(): HTMLElement[] {
  const out = (href: string, text: string) => h('a', { class: 'wl', href, target: '_blank', rel: 'noreferrer noopener' }, text);
  return [
    h('p', {}, 'Many lessons are adapted from ', out('https://illustrativemathematics.org/', 'IM K–12 Math'), ' (IM 6–8 Math and IM 9–12 Math, first edition), authored by Illustrative Mathematics and licensed under ', out('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0'), '. IM 6–8 Math was originally developed by Open Up Resources, copyright 2017–2019 Open Up Resources; the 2019 adaptations are copyright Illustrative Mathematics.'),
    h('p', {}, 'Changes: the lessons were rewritten and shortened in plain English, put in the order of the Korean curriculum, and given Korean readings. Units the IM curricula do not cover were written new. Each chapter lists what it was adapted from.'),
    h('p', {}, 'Some chapters link to OpenStax books (CC BY-NC-SA 4.0) for more reading; no OpenStax text is included. Math Note is not affiliated with or endorsed by Illustrative Mathematics or OpenStax.'),
  ];
}

$('about-open').addEventListener('click', () => {
  setText($('version'), VERSION_LABEL);
  $('credits').replaceChildren(...credits());
  openSheet('about-sheet');
});

for (const dialog of document.querySelectorAll('dialog')) {
  for (const button of dialog.querySelectorAll('[data-close]')) button.addEventListener('click', () => dialog.close());
  // A tap on the backdrop closes the sheet.
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
}

// ---------- Start ----------

$('back-btn').addEventListener('click', goBack);
window.addEventListener('hashchange', onRoute);
window.addEventListener('storage', (event) => {
  if (!event.key?.startsWith('math-note:') || document.activeElement?.matches('textarea')) return;
  load();
  render();
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flushNotes();
});
window.addEventListener('pagehide', flushNotes);

load();
onRoute();
registerOffline();

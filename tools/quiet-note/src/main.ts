// Quiet Note: one note a morning on a Bible's leaf, linked to topics, prayers and passages the way Obsidian links notes.
// Everything is kept in this browser's localStorage; nothing is sent anywhere (CSP connect-src 'none').
import './fonts.css';
import './style.css';
import { BOOKS, bookByCode, chapterWord, type Book } from './books';
import { chapterIn, DEFAULT_TEXT, pickVerses, TEXTS, textOf, type TextCode } from './bible';
import { BACKUP_TYPE, backupName, backupText, mergeBackup, parseBackup, type BackupData } from './backup';
import { backupLine, nudgeText, shouldAskBackup, type BackupMark } from './backup-nudge';
import { addDays, clock, dayTitle, localDate, monthDay, rangeLabel, sevenDays, shortDate, validDate, weekday } from './dates';
import { $, h, setText } from './dom';
import { cancelPick, dropFields, field, setupEditor, writing } from './editor';
import { exportName, vaultZip } from './export';
import { candidates, firstLine, linkedEntries, mentionEntries, nearby, weekOf, type Candidate, type Count } from './graph';
import { homeParts, homePhone } from './home-steps';
import { icon } from './icons';
import { linkFirst, snip, targetKey, type Target } from './links';
import {
  emptyEntry, entryOn, KIND_LABEL, LIMITS, nameError, newPage, pageNamed, parseEntries, parsePages,
  putEntry, putPage, STATUS_LABEL, STATUSES, TEXT_FIELDS, type Entry, type Page, type PageKind, type Passage,
} from './notes';
import { registerOffline } from './offline';
import { particle } from './particles';
import { chapterKey, chapterTitle, passageTitle, readUrl, refLabel, verseLabel, type Ref } from './refs';
import { linkHref, renderText } from './render';
import { DEFAULT_PREFS, KEYS, OLD_KEYS, pageStorage, parsePrefs, Store, type Prefs } from './storage';
import { VERSION_LABEL } from './version';

// ---------- State and storage ----------

const store = new Store(pageStorage());
let entries: Entry[] = [];
let pages: Page[] = [];
let prefs: Prefs = { ...DEFAULT_PREFS };
let notices: string[] = [];
let today = localDate();
/** The backup ask, put away for this visit. */
let nudgeAway = false;
let persistAsked = false;

function load(): void {
  const found: string[] = [];
  const read = <T>(key: string, parse: (value: unknown) => T | null, what: string): T | null | undefined => {
    const r = store.read(key, parse);
    if (r.state === 'ok') return r.value;
    if (r.state === 'unreadable') found.push(r.copied ? `저장된 ${what} 읽을 수 없어 따로 옮겨 두었어요.` : `저장된 ${what} 읽을 수 없어요. 이 기기에서는 더 저장하지 않아요.`);
    return r.state === 'missing' ? undefined : null;
  };
  // A key this version has never written is filled once from v2's, read into this version's shape; v2's is left as it was.
  const carried = <T>(key: string, old: string, parse: (value: unknown) => T | null, what: string): T | null => {
    const now = read(key, parse, what);
    if (now !== undefined) return now;
    const before = read(old, parse, what) ?? null;
    if (before !== null) store.write(key, before);
    return before;
  };
  entries = carried(KEYS.entries, OLD_KEYS.entries, parseEntries, '글을') ?? [];
  pages = read(KEYS.pages, parsePages, '페이지를') ?? [];
  prefs = carried(KEYS.prefs, OLD_KEYS.prefs, parsePrefs, '설정을') ?? { ...DEFAULT_PREFS };
  notices = found;
}

function save(key: string, value: unknown): boolean {
  if (!persistAsked) {
    persistAsked = true;
    void navigator.storage?.persist?.()?.catch(() => undefined);
  }
  const ok = store.write(key, value);
  if (!ok && store.available) toast('저장하지 못했어요. 메뉴에서 백업 파일을 저장해 두세요.');
  return ok;
}

let entriesTimer = 0;
let entriesDirty = false;

function saveEntriesSoon(): void {
  entriesDirty = true;
  window.clearTimeout(entriesTimer);
  entriesTimer = window.setTimeout(flushEntries, 400);
}

function flushEntries(): void {
  window.clearTimeout(entriesTimer);
  if (!entriesDirty) return;
  entriesDirty = false;
  save(KEYS.entries, entries);
  showStatus();
}

const savePages = () => save(KEYS.pages, pages);
const savePrefs = () => save(KEYS.prefs, prefs);

function updateEntry(date: string, patch: Partial<Entry>): Entry {
  const next = { ...(entryOn(entries, date) ?? emptyEntry(date)), ...patch, updatedAt: Date.now() };
  entries = putEntry(entries, next);
  saveEntriesSoon();
  return next;
}

function updatePage(page: Page): void {
  pages = putPage(pages, { ...page, updatedAt: Date.now() });
  savePages();
}

// ---------- Small parts ----------

let toastTimer = 0;
function toast(text: string): void {
  const el = $('toast');
  el.textContent = text;
  el.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { el.hidden = true; }, 3200);
}

function openSheet(id: string): HTMLDialogElement {
  const dialog = $<HTMLDialogElement>(id);
  if (!dialog.open) {
    dialog.showModal();
    // The sheet itself takes focus as it opens, not its ✕ (Range Note's v21).
    dialog.focus();
  }
  return dialog;
}


/** A target's words in a list of pages: the chapter's title for a passage. */
const countLabel = (target: Target): string => (target.kind === 'passage' ? chapterTitle(target.ref) : target.kind === 'date' ? monthDay(target.date) : target.name);

const passageOf = (entry: Entry): string => (entry.passage ? chapterTitle(entry.passage) : '');

/** 12월 7일 월 · 요한복음 3장 */
const entryMeta = (entry: Entry): string => [`${monthDay(entry.date)} ${weekday(entry.date)}`, passageOf(entry)].filter(Boolean).join(' · ');

function snipLine(text: string, needle: string): HTMLElement {
  const s = snip(text, needle);
  return h('span', { class: 'snip' }, s.before, s.match ? h('b', {}, s.match) : null, s.after);
}

const ownText = (entry: Entry) => TEXT_FIELDS.map((f) => entry[f]).filter((t) => t.trim()).join('\n');

/** The words around `needle` in the one field of the note that holds it, so an excerpt never runs 묵상 into 기도. */
function snipEntry(entry: Entry, needle: string): HTMLElement {
  const field = TEXT_FIELDS.find((f) => snip(entry[f], needle).match);
  return snipLine(field ? entry[field] : ownText(entry), needle);
}

function tagList(counts: Count[], empty: string): HTMLElement {
  if (!counts.length) return h('p', { class: 'hint' }, empty);
  return h('ul', { class: 'tags' }, ...counts.map((c) => h('li', {}, h('a', { class: 'wl', href: linkHref(c.target) }, countLabel(c.target)), ' ', h('span', { class: 'meta' }, String(c.count)))));
}

// ---------- Routes ----------

type Route =
  | { view: 'day'; date: string }
  | { view: 'week'; end: string }
  | { view: 'prayers' }
  | { view: 'page'; name: string }
  | { view: 'passage'; ref: Ref };

function parseRoute(hash: string): Route {
  let parts: string[];
  try {
    parts = hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  } catch {
    return { view: 'day', date: today };
  }
  const [head, a, b] = parts;
  if (head === 'day' && validDate(a)) return { view: 'day', date: a };
  if (head === 'week') return { view: 'week', end: validDate(a) && a < today ? a : today };
  if (head === 'prayers') return { view: 'prayers' };
  if (head === 'page' && a?.trim()) return { view: 'page', name: a.trim() };
  if (head === 'passage') {
    const book = bookByCode(a ?? '');
    const chapter = Number(b);
    if (book && Number.isInteger(chapter) && chapter >= 1 && chapter <= book.chapters) return { view: 'passage', ref: { book: book.code, chapter, from: null, to: null } };
  }
  return { view: 'day', date: today };
}

/** The hashes visited in this tab, so the top bar's back key goes where the reader came from. */
const trail: string[] = [];

function onRoute(): void {
  const hash = location.hash || '#/';
  if (trail.length > 1 && trail[trail.length - 2] === hash) trail.pop();
  else if (trail.at(-1) !== hash) trail.push(hash);
  // A sheet belongs to the page it opened on: going back (Android's back key, the browser's) closes it with the page.
  for (const dialog of document.querySelectorAll<HTMLDialogElement>('dialog[open]')) dialog.close();
  render();
  window.scrollTo(0, 0);
}

function goBack(): void {
  if (trail.length > 1) history.back();
  else location.hash = '#/';
}

let route: Route = { view: 'day', date: today };

function render(): void {
  flushEntries();
  today = localDate();
  route = parseRoute(location.hash);
  const leaf = $('leaf');
  dropFields(leaf);
  const view =
    route.view === 'day' ? dayView(route.date)
    : route.view === 'week' ? weekView(route.end)
    : route.view === 'prayers' ? prayersView()
    : route.view === 'page' ? pageView(route.name, null)
    : pageView(chapterTitle(route.ref), route.ref);
  leaf.replaceChildren(view);
  const current = route.view === 'day' ? (route.date === today ? 'tab-day' : '') : route.view === 'week' ? 'tab-week' : route.view === 'prayers' ? 'tab-prayers' : '';
  for (const id of ['tab-day', 'tab-week', 'tab-prayers']) {
    if (id === current) $(id).setAttribute('aria-current', 'page');
    else $(id).removeAttribute('aria-current');
  }
  const root = current !== '';
  $('back-btn').hidden = root;
  setText($('top-title'), route.view === 'day' ? dayTitle(route.date) : route.view === 'page' || route.view === 'passage' ? `${KIND_LABEL[route.view === 'passage' ? 'passage' : pageNamed(pages, route.name)?.kind ?? 'topic']} 페이지` : dayTitle(today));
  showStatus();
}

function showStatus(): void {
  let text = '';
  if (!store.available) text = '이 브라우저는 저장을 막고 있어요';
  else if (route.view === 'day') {
    const entry = entryOn(entries, route.date);
    if (entry?.updatedAt && !entriesDirty) text = `이 기기에 저장됨 ${clock(entry.updatedAt)}`;
  }
  setText($('top-status'), text);
}

// ---------- 오늘: the day's leaf ----------

function dayView(date: string): HTMLElement {
  const entry = entryOn(entries, date) ?? emptyEntry(date);
  const isToday = date === today;
  const view = h('section', { class: 'view view-day', id: 'view-day', 'aria-label': `${dayTitle(date)}의 글` },
    h('span', { class: 'ribbon ribbon-gold', 'aria-hidden': 'true' }),
    h('span', { class: 'ribbon ribbon-red', 'aria-hidden': 'true' }),
  );

  for (const text of notices) {
    const ok = h('button', { class: 'btn', type: 'button' }, '확인');
    ok.addEventListener('click', () => { notices = []; render(); });
    view.append(h('div', { class: 'notice', role: 'alert' }, h('p', {}, text), h('div', { class: 'row' }, ok)));
  }

  const mark = backupMark();
  const reason = isToday && !nudgeAway ? shouldAskBackup(entries.length, mark, today) : null;
  if (reason) {
    const saveBtn = h('button', { class: 'btn primary', id: 'nudge-save', type: 'button' }, icon('download', 'ctl'), '백업 파일 저장');
    const later = h('button', { class: 'btn', id: 'nudge-later', type: 'button' }, '나중에');
    saveBtn.addEventListener('click', () => { saveBackupFile(); nudgeAway = true; render(); });
    later.addEventListener('click', () => { nudgeAway = true; render(); });
    view.append(h('aside', { class: 'notice', id: 'nudge', 'aria-label': '백업' }, h('p', {}, nudgeText(reason, entries.length, mark, today)), h('div', { class: 'row' }, saveBtn, later)));
  }

  // The passage: the leaf's head, or the key to choose one.
  const p = entry.passage;
  const head = p
    ? h('button', { class: 'passage-btn', id: 'passage-btn', type: 'button', 'aria-haspopup': 'dialog', 'aria-label': `본문 ${passageTitle(p)}, 바꾸기` },
        h('span', { class: 'ph-title' }, chapterTitle(p)), h('span', { class: 'ph-verses' }, verseLabel(p)))
    : h('button', { class: 'btn primary choose-passage', id: 'passage-btn', type: 'button', 'aria-haspopup': 'dialog' }, icon('book', 'ctl'), '본문 정하기');
  head.addEventListener('click', () => openPassage({ kind: 'entry', date }, entryOn(entries, date)?.passage ?? null));
  view.append(h('h1', { class: 'sr' }, `${dayTitle(date)}의 글`), head);

  // The passage's verses in the open text it was chosen in, the chapter's number dropped in at their head, and where
  // else to read it.
  if (p) {
    const text = textOf(p.version);
    const words = h('div', { class: 'verse-text', id: 'passage-text', lang: text.lang, 'aria-busy': 'true' });
    const count = linkedEntries(`passage:${chapterKey(p)}`, entries).length;
    view.append(h('section', { class: 'verse-box', 'aria-label': `${passageTitle(p)}, ${text.name}` },
      words,
      h('div', { class: 'verse-meta' },
        h('span', { class: 'meta', id: 'text-name' }, text.name),
        h('a', { class: 'out', id: 'read-link', href: readUrl(p), target: '_blank', rel: 'noreferrer noopener' }, '개역개정으로 읽기'),
        h('a', { class: 'wl', href: linkHref({ kind: 'passage', ref: p }) }, `이 본문에 쓴 글 ${count}`),
      ),
    ));
    void showVerses(words, p);
  }

  const part = (key: 'meditation' | 'prayer', label: string, hint: string | null, lines: number) =>
    h('section', { class: 'part', 'aria-labelledby': `lbl-${key}` },
      h('p', { class: 'part-head' }, h('span', { class: 'part-label', id: `lbl-${key}` }, label), hint ? h('span', { class: 'part-hint', id: `hint-${key}` }, hint) : null),
      field({ key, value: entry[key], max: LIMITS[key], lines, labelledBy: `lbl-${key}`, describedBy: hint ? `hint-${key}` : undefined, onChange: (value) => changed(date, { [key]: value }) }),
    );
  view.append(part('meditation', '묵상', '보인 것, 할 일, 무엇이든', 6), part('prayer', '기도', null, 2));

  if (isToday) view.append(sevenStrip(date));
  return view;
}

/** Sets the passage's verses into the leaf once its book is loaded: running text, each verse's number small before it. */
async function showVerses(into: HTMLElement, p: Passage): Promise<void> {
  const text = textOf(p.version);
  const say = (words: string) => {
    into.replaceChildren(h('p', { class: 'hint' }, words));
    into.removeAttribute('aria-busy');
  };
  let chapter: string[];
  try {
    chapter = await chapterIn(p.version, p);
  } catch {
    say(`${text.name} 본문을 받지 못했어요. 인터넷에 연결된 채 한 번 열면 그다음부터는 이 기기에서 바로 보여요.`);
    return;
  }
  const verses = pickVerses(chapter, p);
  if (!verses.length) {
    say(`이 ${chapterWord(bookByCode(p.book)!)}은 ${text.name}에서 ${chapter.length}절까지예요.`);
    return;
  }
  into.replaceChildren(h('p', { class: 'verse-run' },
    h('span', { class: 'dropcap', 'aria-hidden': 'true' }, String(p.chapter)),
    // A verse the text leaves out (BSB's Mat 17:21 and the like) says so in place of its words.
    ...verses.flatMap((v) => [h('sup', { class: 'verse-no' }, String(v.n)), v.words ? `${v.words} ` : h('span', { class: 'verse-gap', lang: 'ko' }, '(이 번역에는 없는 절) ')]),
  ));
  into.removeAttribute('aria-busy');
}

function changed(date: string, patch: Partial<Entry>): void {
  updateEntry(date, patch);
  setText($('top-status'), '');
}

/** 지난 7일 중 n일 씀, and the days as letters, each written day underlined. No streak is counted. */
function sevenStrip(date: string): HTMLElement {
  const days = sevenDays(date);
  const written = days.filter((d) => entryOn(entries, d));
  return h('footer', { class: 'seven', 'aria-label': '지난 7일' },
    h('span', { class: 'meta' }, `지난 7일 중 ${written.length}일 씀`),
    h('ol', { class: 'wk' }, ...days.map((d) => {
      const on = written.includes(d);
      return h('li', { class: on ? 'on' : '', 'aria-label': `${d === date ? '오늘 ' : ''}${weekday(d)}, ${on ? '씀' : '안 씀'}`, ...(d === date ? { 'aria-current': 'date' } : {}) }, weekday(d));
    })),
  );
}

// ---------- 이번 주 ----------

function weekView(end: string): HTMLElement {
  const dates = sevenDays(end);
  const week = weekOf(entries, dates);
  const current = end === today;
  const prev = h('a', { class: 'btn', href: `#/week/${addDays(end, -7)}` }, icon('back', 'pill'), '이전 7일');
  const next = current ? null : h('a', { class: 'btn', href: addDays(end, 7) >= today ? '#/week' : `#/week/${addDays(end, 7)}` }, '다음 7일', icon('forward', 'pill'));
  return h('section', { class: 'view view-week', 'aria-labelledby': 'week-title' },
    h('header', { class: 'leaf-head' }, h('h1', { id: 'week-title' }, current ? '이번 주' : '지난 7일'), h('span', { class: 'meta' }, `${rangeLabel(dates[0], end)} · ${week.written}일 씀`)),
    h('ol', { class: 'list toc', 'aria-label': '날마다 쓴 글' }, ...week.days.map(({ date, entry }) => {
      const dayLabel = h('span', { class: 'day' }, h('b', {}, weekday(date)), date === today ? h('span', { class: 'now' }, '오늘') : h('span', {}, shortDate(date)));
      const body = entry
        ? h('span', { class: 'entry-sum' }, entry.passage ? h('span', { class: 'meta' }, passageTitle(entry.passage)) : null, h('span', { class: 'snip' }, firstLine(entry)))
        : h('span', { class: 'meta' }, '');
      return h('li', { class: entry ? 'on' : '', ...(date === today ? { 'aria-current': 'date' } : {}) },
        h('a', { href: date === today ? '#/' : `#/day/${date}`, 'aria-label': `${monthDay(date)} ${weekday(date)}요일${entry ? '' : ', 쓴 글 없음'}` }, dayLabel, body));
    })),
    h('section', { class: 'section', 'aria-labelledby': 'week-links' }, h('h2', { class: 'h2', id: 'week-links' }, current ? '이번 주에 이어진 것' : '이 7일에 이어진 것'), tagList(week.links, '아직 이어진 것이 없어요.')),
    h('nav', { class: 'week-nav', 'aria-label': '다른 주' }, prev, next),
  );
}

// ---------- 기도 ----------

function prayersView(): HTMLElement {
  const prayers = pages.filter((p) => p.kind === 'prayer');
  const input = h('input', { class: 'text-input', id: 'prayer-name', type: 'text', maxlength: String(LIMITS.name), autocomplete: 'off', enterkeyhint: 'done', 'aria-labelledby': 'prayer-new-label' });
  const add = h('button', { class: 'btn primary', id: 'prayer-add', type: 'button' }, icon('plus', 'ctl'), '더하기');
  const error = h('p', { class: 'hint error', id: 'prayer-error', role: 'alert', hidden: '' });
  const submit = () => {
    const name = input.value.trim();
    const problem = nameError(name) ?? (pageNamed(pages, name) ? '이미 있는 이름이에요.' : null);
    if (problem) {
      error.textContent = problem;
      error.hidden = false;
      return;
    }
    updatePage(newPage(name, 'prayer', today, Date.now()));
    toast(`‘${name}’ 기도를 더했어요.`);
    render();
  };
  add.addEventListener('click', submit);
  input.addEventListener('keydown', (event) => { if (event.key === 'Enter' && !event.isComposing) submit(); });

  const view = h('section', { class: 'view view-prayers', 'aria-labelledby': 'prayers-title' },
    h('header', { class: 'leaf-head' }, h('h1', { id: 'prayers-title' }, '기도'), h('span', { class: 'meta' }, `드리는 중 ${prayers.filter((p) => p.status === 'open').length}`)),
    h('div', { class: 'section' }, h('span', { class: 'part-label', id: 'prayer-new-label' }, '새 기도 제목'), h('div', { class: 'row' }, input, add), error),
  );
  if (!prayers.length) view.append(h('p', { class: 'hint' }, '기도 제목을 더해 두면 글에서 [[기도 제목]]으로 이을 수 있어요. 응답은 그 기도의 페이지에 적어요.'));
  for (const status of STATUSES) {
    const group = prayers.filter((p) => p.status === status);
    if (!group.length) continue;
    view.append(h('section', { class: 'section', 'aria-labelledby': `prayers-${status}` },
      h('h2', { class: 'h2', id: `prayers-${status}` }, `${STATUS_LABEL[status]} ${group.length}`),
      h('ul', { class: 'list' }, ...group.map((page) => {
        const linked = linkedEntries(targetKey({ kind: 'page', name: page.name }), entries).length;
        const last = page.answers.at(-1);
        return h('li', {}, h('a', { class: 'item', href: linkHref({ kind: 'page', name: page.name }) },
          h('span', { class: 'snip' }, page.name),
          h('span', { class: 'meta' }, [`${monthDay(page.createdAt)}부터`, `글 ${linked}`, last ? `응답: ${last.text.replace(/\s+/g, ' ').slice(0, 30)}` : ''].filter(Boolean).join(' · ')),
        ));
      })),
    ));
  }
  return view;
}

// ---------- A page: a topic, a prayer, a chapter ----------

function pageView(name: string, ref: Ref | null): HTMLElement {
  const stored = pageNamed(pages, name);
  const kind: PageKind = ref ? 'passage' : stored?.kind === 'prayer' ? 'prayer' : 'topic';
  const target: Target = ref ? { kind: 'passage', ref } : { kind: 'page', name };
  const key = targetKey(target);
  const linked = linkedEntries(key, entries);
  const base = () => pageNamed(pages, name) ?? newPage(name, kind, today, Date.now());

  const meta = [KIND_LABEL[kind], `글 ${linked.length}`];
  if (kind === 'prayer' && stored) meta.splice(1, 0, `${monthDay(stored.createdAt)}부터`);
  const view = h('section', { class: 'view view-page', 'aria-labelledby': 'page-name' },
    h('header', { class: 'leaf-head' }, h('h1', { class: 'page-name', id: 'page-name' }, name), h('span', { class: 'meta' }, meta.join(' · '))),
  );

  if (ref) {
    view.append(h('p', { class: 'hint' }, h('a', { class: 'out', href: readUrl(ref), target: '_blank', rel: 'noreferrer noopener' }, '공회 성경에서 개역개정으로 읽기')));
  }

  if (kind === 'prayer' && stored) {
    const states = h('div', { class: 'states', role: 'group', 'aria-label': '기도 상태' });
    for (const status of STATUSES) {
      const button = h('button', { class: 'state', type: 'button', 'aria-pressed': String(stored.status === status) }, STATUS_LABEL[status]);
      button.addEventListener('click', () => {
        updatePage({ ...base(), status });
        for (const [i, b] of [...states.children].entries()) b.setAttribute('aria-pressed', String(STATUSES[i] === status));
      });
      states.append(button);
    }
    view.append(states);
  }

  view.append(h('section', { class: 'part', 'aria-labelledby': 'lbl-memo' },
    h('p', { class: 'part-head' }, h('span', { class: 'part-label', id: 'lbl-memo' }, '내 메모')),
    field({ key: 'memo', value: stored?.memo ?? '', max: LIMITS.memo, lines: 2, labelledBy: 'lbl-memo', onChange: (memo) => updatePage({ ...base(), memo }) }),
  ));

  if (kind === 'prayer' && stored) view.append(answersSection(name));

  view.append(h('section', { class: 'section', 'aria-labelledby': 'page-linked' },
    h('h2', { class: 'h2', id: 'page-linked' }, `이어진 글 ${linked.length}`),
    linked.length
      ? h('ul', { class: 'list' }, ...linked.map((entry) => h('li', {}, h('a', { class: 'item', href: entry.date === today ? '#/' : `#/day/${entry.date}` },
          h('span', { class: 'meta' }, entryMeta(entry)),
          ref ? h('span', { class: 'snip' }, firstLine(entry)) : snipEntry(entry, name)))))
      : h('p', { class: 'hint' }, ref ? '이 장을 본문으로 정하거나 글에 장절을 적으면 여기 이어져요.' : `글에 [[${name}]]${particle(name, '을')} 적으면 여기 이어져요.`),
  ));

  if (!ref) {
    const mentions = mentionEntries(name, entries);
    if (mentions.length) {
      view.append(h('section', { class: 'section', 'aria-labelledby': 'page-mentions' },
        h('h2', { class: 'h2', id: 'page-mentions' }, `링크 없이 ‘${name}’${particle(name, '이')} 나온 글 ${mentions.length}`),
        h('ul', { class: 'list' }, ...mentions.map((entry) => {
          const button = h('button', { class: 'btn line', type: 'button' }, '링크로 바꾸기');
          button.addEventListener('click', () => {
            const now = entryOn(entries, entry.date)!;
            for (const f of TEXT_FIELDS) {
              const next = linkFirst(now[f], name);
              if (next !== null) {
                updateEntry(entry.date, { [f]: next });
                break;
              }
            }
            flushEntries();
            toast(`${monthDay(entry.date)} 글의 ‘${name}’${particle(name, '을')} 링크로 바꿨어요.`);
            render();
          });
          return h('li', { class: 'mention' }, h('a', { class: 'item', href: `#/day/${entry.date}` }, h('span', { class: 'meta' }, entryMeta(entry)), snipEntry(entry, name)), button);
        })),
      ));
    }
  }

  view.append(h('section', { class: 'section', 'aria-labelledby': 'page-near' },
    h('h2', { class: 'h2', id: 'page-near' }, '같은 글에 함께 나온 것'),
    tagList(nearby(key, entries), '아직 없어요.'),
  ));
  return view;
}

function answersSection(name: string): HTMLElement {
  const page = pageNamed(pages, name)!;
  const text = h('textarea', { id: 'answer-text', maxlength: String(LIMITS.answer), rows: '3', 'aria-labelledby': 'answers-title', placeholder: '오늘 본 응답을 적어 두세요' });
  const add = h('button', { class: 'btn', id: 'answer-add', type: 'button' }, icon('plus', 'ctl'), '응답 적기');
  add.addEventListener('click', () => {
    const value = text.value.trim();
    if (!value) return;
    const now = pageNamed(pages, name)!;
    updatePage({ ...now, answers: [...now.answers, { date: today, text: value }], status: now.status === 'open' ? 'answered' : now.status });
    toast('응답을 적었어요.');
    render();
  });
  return h('section', { class: 'section', 'aria-labelledby': 'answers-title' },
    h('h2', { class: 'h2', id: 'answers-title' }, `응답 ${page.answers.length}`),
    page.answers.length
      ? h('ol', { class: 'list answers' }, ...[...page.answers].reverse().map((a) => h('li', {}, h('span', { class: 'meta' }, monthDay(a.date)), h('span', { class: 'snip' }, renderText(a.text)))))
      : null,
    h('div', { class: 'answer-add' }, text, h('div', { class: 'row' }, add)),
  );
}

// ---------- The passage sheet: 본문 정하기, and 장절 while writing ----------

type PassageMode = { kind: 'entry'; date: string } | { kind: 'insert'; done: (text: string) => void };
let psMode: PassageMode | null = null;
let psBook: Book | null = null;
let psChapter: number | null = null;
let psVersion: TextCode = DEFAULT_PREFS.version;
let psHad = false;
let psDone = false;

function openPassage(mode: PassageMode, current: Entry['passage']): void {
  psMode = mode;
  psDone = false;
  psHad = current !== null;
  psBook = current ? bookByCode(current.book) ?? null : null;
  psChapter = current?.chapter ?? null;
  psVersion = current?.version ?? prefs.version;
  $<HTMLInputElement>('ps-from').value = current?.from ? String(current.from) : '';
  $<HTMLInputElement>('ps-to').value = current?.to ? String(current.to) : '';
  $('ps-error').hidden = true;
  setText($('ps-title'), mode.kind === 'entry' ? '본문 정하기' : '장절 넣기');
  setText($('ps-ok'), mode.kind === 'entry' ? '정하기' : '넣기');
  renderPassageSheet();
  openSheet('passage-sheet');
}

function renderPassageSheet(): void {
  const step = !psBook ? 'book' : !psChapter ? 'chapter' : 'verse';
  $('ps-step-book').hidden = step !== 'book';
  $('ps-step-chapter').hidden = step !== 'chapter';
  $('ps-step-verse').hidden = step !== 'verse';
  $<HTMLButtonElement>('ps-ok').disabled = step !== 'verse';
  $('ps-clear').hidden = !(psMode?.kind === 'entry' && psHad);
  $('ps-versions-wrap').hidden = psMode?.kind !== 'entry';
  if (step === 'book') {
    const pick = (book: Book) => {
      const button = h('button', { class: 'pick', type: 'button', 'aria-pressed': String(psBook?.code === book.code) }, book.name);
      button.addEventListener('click', () => {
        psBook = book;
        psChapter = book.chapters === 1 ? 1 : null;
        renderPassageSheet();
      });
      return button;
    };
    $('ps-old').replaceChildren(...BOOKS.filter((b) => b.testament === 'old').map(pick));
    $('ps-new').replaceChildren(...BOOKS.filter((b) => b.testament === 'new').map(pick));
  } else if (step === 'chapter') {
    setText($('ps-book-name'), `${psBook!.name} · 다른 책`);
    $('ps-chapters').replaceChildren(...Array.from({ length: psBook!.chapters }, (_, i) => {
      const button = h('button', { class: 'pick', type: 'button', 'aria-label': `${i + 1}${psBook!.code === 'psa' ? '편' : '장'}` }, String(i + 1));
      button.addEventListener('click', () => { psChapter = i + 1; renderPassageSheet(); });
      return button;
    }));
  } else {
    setText($('ps-picked'), `${chapterTitle({ book: psBook!.code, chapter: psChapter!, from: null, to: null })} · ${psBook!.chapters === 1 ? '다른 책' : '다른 장'}`);
    $('ps-versions').replaceChildren(...TEXTS.map((v) => {
      const button = h('button', { class: 'pick', type: 'button', role: 'radio', 'aria-checked': String(v.code === psVersion), lang: v.lang }, v.name);
      button.addEventListener('click', () => { psVersion = v.code; renderPassageSheet(); });
      return button;
    }));
  }
}

$('ps-book-again').addEventListener('click', () => { psBook = null; psChapter = null; renderPassageSheet(); });
$('ps-chapter-again').addEventListener('click', () => {
  if (psBook?.chapters === 1) psBook = null;
  psChapter = null;
  renderPassageSheet();
});

function verseNumber(id: string): number | null | 'bad' {
  const raw = $<HTMLInputElement>(id).value.trim();
  if (!raw) return null;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 && n <= 200 ? n : 'bad';
}

/** How many verses the chapter has in a text, or null when its book cannot be had (an English text never read, offline). */
async function lastVerse(text: TextCode, ref: Pick<Ref, 'book' | 'chapter'>): Promise<number | null> {
  try {
    return (await chapterIn(text, ref)).length;
  } catch {
    return null;
  }
}

$('ps-ok').addEventListener('click', async () => {
  if (!psBook || !psChapter || !psMode) return;
  const from = verseNumber('ps-from');
  const to = verseNumber('ps-to');
  const error = $('ps-error');
  let problem: string | null = null;
  if (from === 'bad' || to === 'bad') problem = '절은 1부터 200까지의 숫자로 적어 주세요.';
  else if (to !== null && from === null) problem = '끝 절을 적으려면 첫 절도 적어 주세요.';
  else if (to !== null && from !== null && to < from) problem = '끝 절은 첫 절과 같거나 뒤여야 해요.';
  else if (from !== null) {
    // A reference put into the text is checked against 개역한글, always here; a passage against the text it is shown in.
    const mode = psMode;
    const last = await lastVerse(mode.kind === 'entry' ? psVersion : DEFAULT_TEXT, { book: psBook.code, chapter: psChapter });
    if (psMode !== mode) return;
    if (last !== null && Math.max(from, to ?? from) > last) problem = `이 ${chapterWord(psBook)}은 ${last}절까지예요.`;
  }
  if (problem) {
    error.textContent = problem;
    error.hidden = false;
    return;
  }
  const ref: Ref = { book: psBook.code, chapter: psChapter, from: from as number | null, to: to !== null && to !== from ? (to as number) : null };
  psDone = true;
  const mode = psMode;
  $<HTMLDialogElement>('passage-sheet').close();
  if (mode.kind === 'entry') {
    updateEntry(mode.date, { passage: { ...ref, version: psVersion } });
    if (prefs.version !== psVersion) {
      prefs = { ...prefs, version: psVersion };
      savePrefs();
    }
    flushEntries();
    render();
  } else {
    mode.done(refLabel(ref));
  }
});

$('ps-clear').addEventListener('click', () => {
  if (psMode?.kind !== 'entry') return;
  psDone = true;
  const { date } = psMode;
  $<HTMLDialogElement>('passage-sheet').close();
  updateEntry(date, { passage: null });
  flushEntries();
  render();
});

$('passage-sheet').addEventListener('close', () => {
  if (psMode?.kind === 'insert' && !psDone) cancelPick();
  psMode = null;
});

// ---------- 메뉴: backup, export, the home screen, about ----------

const backupMark = (): BackupMark | null => (prefs.backedUpAt ? { at: prefs.backedUpAt, count: prefs.backedUpCount ?? null } : null);
const backupData = (): BackupData => ({ entries, pages });

function canShareFiles(): boolean {
  try {
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File(['{}'], 'quiet-note-backup.json', { type: BACKUP_TYPE })] });
  } catch {
    return false;
  }
}

function renderMenu(): void {
  const line = backupLine(entries.length, backupMark(), today);
  const status = $('backup-status');
  setText(status, `${store.available ? '' : '이 브라우저는 저장을 막고 있어 글이 남지 않아요. '}${line.text}`);
  status.classList.toggle('warn', !store.available || line.warn);
  $('backup-share').hidden = !canShareFiles();
}

function backedUp(): void {
  prefs = { ...prefs, backedUpAt: localDate(), backedUpCount: entries.length };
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
  flushEntries();
  const now = new Date();
  download(new Blob([backupText(backupData(), now)], { type: BACKUP_TYPE }), backupName(now));
  backedUp();
  toast('백업 파일을 저장했어요.');
}

async function shareBackupFile(): Promise<void> {
  flushEntries();
  const now = new Date();
  const file = new File([backupText(backupData(), now)], backupName(now), { type: BACKUP_TYPE });
  try {
    await navigator.share({ files: [file], title: '묵상 노트 백업' });
    backedUp();
  } catch (error) {
    if ((error as DOMException).name !== 'AbortError') toast('공유하지 못했어요. 파일로 저장을 써 보세요.');
  }
}

$('menu-btn').addEventListener('click', () => {
  flushEntries();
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
    toast('묵상 노트 백업 파일이 아니에요.');
    return;
  }
  flushEntries();
  const merged = mergeBackup(backupData(), data);
  const keptLine = merged.kept ? ` 같은 날 글 ${merged.kept}개는 이 기기 것을 두었어요.` : '';
  if (!merged.added.entries && !merged.added.pages) {
    toast(`새로 더할 기록이 없어요.${keptLine}`);
    return;
  }
  entries = merged.data.entries;
  pages = merged.data.pages;
  save(KEYS.entries, entries);
  savePages();
  toast(`글 ${merged.added.entries}개, 페이지 ${merged.added.pages}개를 더했어요.${keptLine}`);
  renderMenu();
  render();
});
$('export-zip').addEventListener('click', () => {
  flushEntries();
  if (!entries.length && !pages.length) {
    toast('내보낼 글이 아직 없어요.');
    return;
  }
  const now = new Date();
  download(new Blob([vaultZip(entries, pages, now)], { type: 'application/zip' }), exportName(now));
  toast('zip 파일을 저장했어요. 풀어서 옵시디언 보관함에 넣으세요.');
});

function openHome(): void {
  const parts = homeParts(homePhone(navigator.userAgent, navigator.maxTouchPoints));
  $('hs-ios').hidden = !parts.ios;
  $('hs-android').hidden = !parts.android;
  $('hs-then').hidden = !parts.then;
  openSheet('home-sheet');
}

$('home-open').addEventListener('click', openHome);
$('hs-ok').addEventListener('click', () => $<HTMLDialogElement>('home-sheet').close());
$('about-open').addEventListener('click', () => {
  setText($('version'), VERSION_LABEL);
  openSheet('about-sheet');
});
// Each text as it asks to be named (개역한글: 성경전서 개역한글판, 대한성서공회).
$('text-credits').replaceChildren(...TEXTS.map((t) => h('li', { lang: t.lang }, t.credit)));

for (const dialog of document.querySelectorAll('dialog')) {
  for (const button of dialog.querySelectorAll('[data-close]')) button.addEventListener('click', () => dialog.close());
  // A tap on the backdrop closes the sheet.
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
}

// ---------- Writing ----------

setupEditor({
  candidates: (query: string) => candidates(query, entries, pages, route.view === 'day' ? route.date : today),
  pickRef: (done) => openPassage({ kind: 'insert', done }, null),
  describe: (c: Candidate) => {
    if (c.kind === 'page') return { kind: KIND_LABEL[c.page.kind], name: c.page.name, note: c.page.count ? `글 ${c.page.count}` : '' };
    if (c.kind === 'entry') return { kind: '지난 글', name: entryMeta(c.entry), note: firstLine(c.entry) };
    return { kind: '새 주제', name: `‘${c.name}’ 새 주제로 만들기`, note: '' };
  },
});

// ---------- Start ----------

$('back-btn').addEventListener('click', goBack);
window.addEventListener('hashchange', onRoute);
window.addEventListener('storage', (event) => {
  if (!event.key?.startsWith('quiet-note:') || writing()) return;
  load();
  render();
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flushEntries();
  // A note opened yesterday and shown again this morning moves on to today.
  else if (!writing() && localDate() !== today && route.view === 'day' && route.date === today) render();
});
window.addEventListener('pagehide', flushEntries);

load();
onRoute();
registerOffline();

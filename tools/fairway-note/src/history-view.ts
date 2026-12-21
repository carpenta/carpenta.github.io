// The past rounds view: trends and the list, and one round read-only in a dialog it builds itself.
// renderHistory() mounts it into any container. It renders again when the history changes, never on a tap.
import { analyze, formatToPar, scoreName, type Analysis, type Round } from './round';
import { dateLabel, mailtoHref } from './report';
import {
  HISTORY_KEY,
  archiveRound,
  courseName,
  hasFinishedHole,
  hasRecord,
  loadHistory,
  monthGroups,
  preserveHistory,
  replaceEntry,
  restoreEntry,
  saveHistory,
  trends,
  withoutEntry,
  type Entry,
  type MonthGroup,
  type Trends,
} from './history';
import { h, setText } from './dom';
import { icon } from './icons';
import { createRoundShare, dressRoundButtons, type RoundShare } from './share-round';

/** What the page lends the past rounds and backup views. */
export interface Page {
  /** The round being recorded. */
  current(): Round;
  /** v63: the kept rounds changed, here or in another tab. */
  changed?(): void;
  /** Makes an imported round the one being recorded. */
  replace(next: Round): void;
  /** Scorecard tables and the total line, without links to holes. */
  scorecard(round: Round, a: Analysis): (Node | string)[];
  analysis(a: Analysis, round: Round): (Node | string)[];
  /** Shares a round's report as text or copies it, writing the outcome into `status`. */
  share(round: Round, status: HTMLElement): Promise<void>;
  /** v49: 지난 라운드 넣기, given where the list shows it as a button as wide as its box, above the rounds. */
  addRound?(): void;
  /**
   * v50: opens the fixing of a kept round from the hole tapped in its scorecard (a round entered with 넣기 opens in 넣기
   * again). `keep` puts the fixed round in its place and shows it; false when it could not be saved.
   */
  fixHole?(entry: Entry, index: number, keep: (next: Round) => boolean): void;
}

const SVG = 'http://www.w3.org/2000/svg';

let page: Page | null = null;
let entries: Entry[] = [];
/** Whether the stored history could not all be read: its original is then kept aside ('kept') or could not be ('failed'). */
let unreadable: 'none' | 'kept' | 'failed' = 'none';
let started = false;
/** The mounted view, once renderHistory() has run. */
let view: { list: HTMLElement; trends: HTMLElement; note: HTMLElement; empty: HTMLElement; status: HTMLElement; undo: HTMLButtonElement } | null = null;
/**
 * The round just removed and its place (v50), for 되돌리기 beside what was said. Kept in memory only, until the rounds
 * change another way (kept, removed, brought in, or changed in another tab) or the page is reloaded.
 */
let removed: { entry: Entry; at: number } | null = null;

/** No kept rounds yet: a quiet line icon on a small glass circle (v39; the flag drawing read as tacky) and two calm lines. */
function emptyState(): HTMLElement {
  const box = h('div', { id: 'history-empty', class: 'hist-empty' });
  // Static markup: the tab bar's own 지난 라운드 drawing from the set (v54), at 홈's size.
  box.innerHTML = `<span class="he-icon" aria-hidden="true">${icon('history', 'home')}</span>`;
  box.append(h('p', { class: 'he-1' }, '아직 보관한 라운드가 없어요'), h('p', { class: 'he-2' }, '라운드를 마치고 "지난 라운드에 보관"을 누르면 여기에 쌓여요.'));
  return box;
}
/** The dialog for one past round, built on first use. */
let sheet: {
  dialog: HTMLDialogElement;
  title: HTMLElement;
  course: HTMLElement;
  scorecard: HTMLElement;
  /** v50: under the tables, what a tap on a hole's column does. */
  tip: HTMLElement;
  analysis: HTMLElement;
  email: HTMLAnchorElement;
  status: HTMLElement;
  /** 공유 and 이미지 저장 with the round's image, as in the summary (v23). */
  sharing: RoundShare;
} | null = null;
/** The past round open in the dialog. */
let shown: Entry | null = null;

const one = (n: number) => (Math.round(n * 10) / 10).toFixed(1);

/** An average against par with one decimal: "+12.4", "E", "-0.6". */
function averageToPar(n: number): string {
  const v = Math.round(n * 10) / 10;
  if (v === 0) return 'E';
  return v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1);
}

const toParClass = (toPar: number) => `topar score-${scoreName(Math.sign(toPar))}`;

function say(text: string): void {
  if (view) setText(view.status, text);
}

/* ---------- list and trends ---------- */

/** v62: a round's day under its month's heading, "12월 14일"; the year is the heading's. */
function monthDay(date: string): string {
  const [, m, d] = date.split('-').map(Number);
  return `${m}월 ${d}일`;
}

function item(e: Entry): HTMLLIElement {
  const a = analyze(e.round);
  const t = a.totals;
  const when = dateLabel(e.round.date);
  const where = courseName(e.round);
  const ob = t.ob ? `, OB ${t.ob}` : '';
  // An entered round names no putts it does not have; v50 (B1): it gives its putts once every finished hole has them.
  const putts = !a.entered || a.puttHoles === t.holes ? `, 퍼트 ${t.putts}` : '';
  return h('li', {},
    h('button', {
      type: 'button',
      class: 'past-item',
      'data-id': e.id,
      'aria-label': `${when} ${where}, ${t.strokes}타 ${formatToPar(a.toPar)}, ${t.holes}홀${putts}${a.entered ? ', 넣은 기록' : ob}`,
    },
      h('span', { class: 'past-when' }, monthDay(e.round.date)),
      h('span', { class: 'past-score' }, `${t.strokes}타 `, h('span', { class: toParClass(a.toPar) }, formatToPar(a.toPar))),
      h('span', { class: 'past-where' }, where),
      h('span', { class: 'past-meta' }, `${t.holes}홀${putts}${a.entered ? ', 넣은 기록' : ob}`),
    ),
  );
}

/**
 * Strokes of the latest full rounds as a small line, oldest on the left; its values are in the label. A dot on each round
 * and the first and last days under its ends (v32), so it reads as rounds over days and not as a stroke of the pen.
 */
function sparkline(series: number[], dates: string[], entered: boolean[] = []): HTMLElement {
  // At least ten strokes from bottom to top (v32), centred on the rounds: 82 then 83 had filled the whole height and
  // read as a steep climb.
  const lo = Math.min(...series);
  const hi = Math.max(...series);
  const span = Math.max(hi - lo, 10);
  const min = (lo + hi - span) / 2;
  const max = min + span;
  const width = 100;
  const height = 32;
  const pad = 3;
  const x = (i: number) => (i / (series.length - 1)) * width;
  // More strokes sit higher, as on any chart; a falling line is a better score.
  const y = (v: number) => (max === min ? height / 2 : pad + (1 - (v - min) / (max - min)) * (height - 2 * pad));
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'spark-line');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('preserveAspectRatio', 'none');
  const line = document.createElementNS(SVG, 'polyline');
  line.setAttribute('points', series.map((v, i) => `${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(' '));
  line.setAttribute('vector-effect', 'non-scaling-stroke');
  svg.append(line);
  for (const [i, v] of series.entries()) {
    const dot = document.createElementNS(SVG, 'path');
    // v44: an entered round's dot is open, so the line tells it from a round recorded hole by hole.
    dot.setAttribute('class', entered[i] ? 'spark-dot open' : 'spark-dot');
    dot.setAttribute('d', `M${x(i).toFixed(2)} ${y(v).toFixed(2)}h0`);
    dot.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.append(dot);
    if (entered[i]) {
      // The open dot's hole: a smaller disc in the panel's own colour on top of the ring.
      const hole = dot.cloneNode() as SVGPathElement;
      hole.setAttribute('class', 'spark-hole');
      svg.append(hole);
    }
  }
  const day = (d: string | undefined) => (d ? dateLabel(d).replace(/^\d+년 /, '') : '');
  return h('div', { class: 'spark', role: 'img', 'aria-label': `최근 ${series.length}라운드 타수: ${series.join(', ')}` },
    h('span', { class: 'spark-cap' }, `최근 ${series.length}라운드 타수`),
    h('div', { class: 'spark-row' }, h('span', {}, String(series[0])), svg, h('span', {}, String(series[series.length - 1])),
      h('div', { class: 'spark-dates', 'aria-hidden': 'true' }, h('span', {}, day(dates[0])), h('span', {}, day(dates[dates.length - 1])))),
  );
}

function renderTrends(box: HTMLElement, t: Trends): void {
  box.hidden = t.rounds === 0;
  if (!t.rounds) {
    box.replaceChildren();
    return;
  }
  // One value per tile, its qualifier small beside it, as in the summary (v23).
  const items: [string, string, string][] = [['라운드', `${t.rounds}회`, t.full === t.rounds ? '' : `18홀 ${t.full}회`]];
  if (t.all) {
    items.push(['평균 타수', one(t.all.strokes), averageToPar(t.all.toPar)]);
    if (t.recent) items.push([`최근 ${t.recent.rounds}라운드`, one(t.recent.strokes), averageToPar(t.recent.toPar)]);
    // v44: putts and greens from rounds recorded hole by hole only; none when every round was entered as strokes. v50
    // (B1): and from entered rounds with putts on every hole.
    if (t.all.putted) items.push(['라운드당 퍼트', `${one(t.all.putts)}개`, ''], ['그린 적중', `${Math.round(t.all.gir)}%`, '']);
    // No 0.0 OB line (v29): a tile of nothing.
    if (t.all.recorded && t.all.ob) items.push(['라운드당 OB', `${one(t.all.ob)}회`, '']);
  }
  const note = !t.all
    ? '18홀을 모두 끝낸 라운드가 생기면 평균이 나와요.'
    : t.full < t.rounds ? '평균은 18홀을 모두 끝낸 라운드로 내요.' : '';
  box.replaceChildren(h('dl', { class: 'metrics' }, ...items.map(([k, v, small]) => h('div', {}, h('dt', {}, k), h('dd', {}, v, small ? h('small', {}, small) : null)))));
  if (t.series.length >= 2) box.append(sparkline(t.series, t.dates, t.entered));
  if (note) box.append(h('p', { class: 'muted small trend-note' }, note));
}

/**
 * v62 (B27): one month's rounds under its heading, the month's count and the average of its whole rounds on the
 * heading's line ("2라운드 · 평균 89.0"), as the trends average them; no average in a month without one.
 */
function month(g: MonthGroup): HTMLElement {
  const id = `pm-${g.year}-${g.month}`;
  const line = g.average === null ? `${g.rounds}라운드` : `${g.rounds}라운드 · 평균 ${one(g.average)}`;
  return h('section', { class: 'past-month', 'aria-labelledby': id },
    h('div', { class: 'pm-head' }, h('h3', { id }, `${g.year}년 ${g.month}월`), h('p', { class: 'pm-line' }, line)),
    h('ol', { class: 'pm-list' }, ...g.entries.map(item)),
  );
}

function render(): void {
  if (!view) return;
  view.list.replaceChildren(...monthGroups(entries).map(month));
  view.empty.hidden = entries.length > 0;
  renderTrends(view.trends, trends(entries));
  view.note.hidden = unreadable === 'none';
  setText(view.note, unreadable === 'kept'
    ? '저장된 지난 라운드 중 읽을 수 없는 것이 있어 빼고 보여 줘요. 원래 값은 이 기기에 따로 보관했어요.'
    : unreadable === 'failed'
      ? '저장된 지난 라운드 중 읽을 수 없는 것이 있어요. 원래 값을 따로 보관할 공간이 없어 지난 라운드를 바꾸지 않아요.'
      : '');
}

/** Reads the history again after it changed here (a round kept, deleted or imported) or in another tab. */
export function refreshHistory(): void {
  entries = loadHistory();
  if (unreadable !== 'none') unreadable = preserveHistory();
  // v50: any change to the rounds ends the chance to bring back the one removed (removeShown offers it again after).
  offerUndo(null);
  render();
  page?.changed?.();
}

/** Shows 되돌리기 for a round just removed, taking the focus its button had, or puts it away. */
function offerUndo(r: typeof removed): void {
  removed = r;
  if (!view) return;
  view.undo.hidden = r === null;
  if (r) view.undo.focus();
}

/** 되돌리기 (v50): the removed round back as it was, its id, keeping time and place, and the focus on it in the list. */
function undoRemove(): void {
  const r = removed;
  if (!r) return;
  if (!saveHistory(restoreEntry(loadHistory(), r.entry, r.at))) {
    say('되돌리지 못했어요. 이 브라우저에서는 저장할 수 없어요.');
    return;
  }
  refreshHistory();
  say(`${dateLabel(r.entry.round.date)} 라운드를 되돌렸어요.`);
  view?.list.querySelector<HTMLButtonElement>(`button[data-id="${CSS.escape(r.entry.id)}"]`)?.focus();
}

/* ---------- one past round ---------- */

function buildSheet(): NonNullable<typeof sheet> {
  if (sheet) return sheet;
  const title = h('h2', { id: 'past-title' });
  const course = h('p', { id: 'past-course' });
  // The header's right-hand action, a ghost on deep as 스코어카드's 파 수정 (v35).
  const close = h('button', { id: 'past-close', class: 'head-btn', type: 'button' }, '닫기');
  const scorecard = h('div', { id: 'past-scorecard' });
  // v50: under the tables, as 스코어카드's tip about its columns, so nothing above them moves.
  const tip = h('p', { id: 'past-tip', class: 'par-source', hidden: '' });
  const analysis = h('div', { id: 'past-analysis' });
  // The summary's round buttons (v23): 공유 or 결과 복사, 이미지 저장 where the image cannot be shared, and email.
  const share = h('button', { id: 'past-share', type: 'button', 'aria-label': '공유' });
  const save = h('button', { id: 'past-save', type: 'button', 'aria-label': '이미지 저장', hidden: '' });
  const email = h('a', { id: 'past-email', href: 'mailto:', 'aria-label': '이메일로 보내기' });
  dressRoundButtons(share, save, email);
  const row = h('div', { class: 'round-actions' }, share, save, email);
  const status = h('p', { id: 'past-status', class: 'muted small', role: 'status' });
  const remove = h('button', { id: 'past-delete', class: 'btn danger', type: 'button' }, '이 라운드 지우기');
  // 기록's frame (v35), as 스코어카드 and 지난 라운드 have it since v32: the header on deep, held at the top, the round's day in
  // the middle of the top bar's line and 닫기 where 파 수정 sits; the round under it on a paper sheet with round top corners.
  const dialog = h('dialog', { id: 'past', class: 'past', 'aria-labelledby': 'past-title' },
    h('header', { class: 'sc-top past-head' }, h('div', { class: 'sc-title' }, title, course), close),
    h('div', { class: 'sc-body past-body' },
      h('h3', {}, '스코어카드'), scorecard, tip,
      h('h3', {}, '라운드 분석'), analysis,
      row,
      status,
      remove,
    ),
  );
  const sharing = createRoundShare({ save, status, container: dialog, row, shareText: (r) => page ? page.share(r, status) : Promise.resolve() });
  close.addEventListener('click', () => dialog.close());
  // Closed by the button, Escape, or any other close request the browser sends to a modal dialog.
  dialog.addEventListener('close', () => {
    shown = null;
    sharing.close();
    document.documentElement.classList.remove('past-open');
  });
  remove.addEventListener('click', removeShown);
  // v50: a hole's column opens its fixing; the fixed round comes back here in its place.
  scorecard.addEventListener('click', (event) => {
    const col = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-hole]');
    const e = shown;
    if (!col || !e || !page?.fixHole) return;
    const index = Number(col.dataset.hole);
    page.fixHole(e, index, (next) => keepFixed(e, next, index));
  });
  share.addEventListener('click', () => {
    if (shown) void sharing.share(shown.round);
  });
  save.addEventListener('click', () => {
    if (shown) sharing.save(shown.round);
  });
  // A modal dialog sits in the top layer, so it can live at the end of the page whatever view mounts the list.
  document.body.append(dialog);
  sheet = { dialog, title, course, scorecard, tip, analysis, email, status, sharing };
  return sheet;
}

/**
 * v50: a fixed round in its place, under the same id and keeping time (no mark of the fix anywhere), the list, trends and
 * this window drawn again from it, the focus back on the hole's column and a line saying so. False when not saved.
 */
function keepFixed(e: Entry, next: Round, index: number): boolean {
  const list = replaceEntry(loadHistory(), e.id, next);
  if (!list || !saveHistory(list)) {
    if (sheet) setText(sheet.status, '고치지 못했어요. 이 브라우저에서는 저장할 수 없어요.');
    return false;
  }
  refreshHistory();
  const fixed = entries.find((x) => x.id === e.id);
  if (!fixed || !sheet) return true;
  show(fixed);
  sheet.scorecard.querySelector<HTMLButtonElement>(`button[data-hole="${index}"]`)?.focus();
  setText(sheet.status, next.entered ? '넣은 기록을 고쳤어요.' : `${index + 1}번 홀을 고쳤어요.`);
  return true;
}

function show(e: Entry): void {
  if (!page) return;
  const s = buildSheet();
  shown = e;
  const a = analyze(e.round);
  // Its day, as 스코어카드 names the round (v35: the header's middle is 160px at 360, too narrow for the year as well); a
  // round from another year says the year beside its course.
  const year = e.round.date.slice(0, 4);
  setText(s.title, `${dateLabel(e.round.date).replace(/^\d+년 /, '')} 라운드`);
  setText(s.course, year === String(new Date().getFullYear()) ? courseName(e.round) : `${year}년, ${courseName(e.round)}`);
  s.scorecard.replaceChildren(...page.scorecard(e.round, a));
  // v50: where the columns open a fixing, the line under the tables says what a tap does.
  const fixable = page.fixHole !== undefined && s.scorecard.querySelector('button[data-hole]') !== null;
  setText(s.tip, fixable ? (e.round.entered ? '홀 칸을 누르면 넣기 화면에서 고칠 수 있어요.' : '홀 칸을 누르면 그 홀을 고칠 수 있어요.') : '');
  s.tip.hidden = !fixable;
  s.analysis.replaceChildren(...page.analysis(a, e.round));
  s.email.href = mailtoHref(e.round);
  setText(s.status, '');
  if (!s.dialog.open) {
    s.dialog.showModal();
    document.documentElement.classList.add('past-open');
  }
  s.dialog.scrollTop = 0;
  // The round's image is drawn after the dialog shows, so 공유 can hand it over within the tap (iPhone Safari).
  s.sharing.open(e.round);
}

function removeShown(): void {
  const e = shown;
  if (!e || !sheet) return;
  const t = analyze(e.round).totals;
  if (!confirm(`${dateLabel(e.round.date)} 라운드(${t.strokes}타)를 지난 라운드에서 지울까요? 지운 바로 뒤에는 되돌릴 수 있어요.`)) return;
  const all = loadHistory();
  const at = all.findIndex((x) => x.id === e.id);
  if (!saveHistory(withoutEntry(all, e.id))) {
    setText(sheet.status, '지우지 못했어요. 이 브라우저에서는 저장할 수 없어요.');
    return;
  }
  sheet.dialog.close();
  refreshHistory();
  say(`${dateLabel(e.round.date)} 라운드를 지웠어요.`);
  // v50: 되돌리기 beside it; the round's button is gone, so the focus goes there.
  if (at >= 0) offerUndo({ entry: all[at], at });
}

/* ---------- for the page ---------- */

/** The question before a new round replaces this one; `name` is how the question calls it (the earlier-day picker names its date). */
export function newRoundQuestion(round: Round, name = '지금 라운드'): string {
  if (hasFinishedHole(round)) return `${name}를 지난 라운드에 보관하고 새로 시작할까요?`;
  if (hasRecord(round)) return `끝낸 홀이 없어 지난 라운드에 보관하지 않아요. ${name}를 지우고 새로 시작할까요?`;
  return `${name} 기록을 지우고 새로 시작할까요?`;
}

/** Keeps a finished round among past rounds before a new one replaces it. False when it could not be kept and the player chose to keep it for now. */
export function keepBeforeNewRound(round: Round): boolean {
  const result = archiveRound(round);
  if (result === 'failed') {
    return confirm('지난 라운드에 보관하지 못했어요(저장 공간이 부족하거나 이 브라우저에서는 저장할 수 없음). 그래도 새로 시작하면 지금 라운드는 지워져요. 취소하고 "백업 파일 저장"으로 먼저 내보낼 수 있어요.\n\n새로 시작할까요?');
  }
  if (result === 'kept') {
    refreshHistory();
    say(`${dateLabel(round.date)} 라운드를 지난 라운드에 보관했어요.`);
  }
  return true;
}

function onStorage(event: StorageEvent): void {
  if (event.key !== HISTORY_KEY && event.key !== null) return;
  refreshHistory();
  if (shown && !entries.some((x) => x.id === shown!.id)) sheet?.dialog.close();
}

/** Mounts the past rounds view into `container`, replacing what it held. Calling it again moves the view. */
export function renderHistory(container: HTMLElement, p: Page): void {
  page = p;
  if (!started) {
    started = true;
    // A history this version cannot fully read is copied aside now, like the round key, so the note is true from the start.
    unreadable = preserveHistory();
    window.addEventListener('storage', onStorage);
  }
  // v62: the rounds by month, each month a section with its own list.
  const list = h('div', { id: 'history-list', class: 'history-list' });
  list.addEventListener('click', (event) => {
    const id = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-id]')?.dataset.id;
    const e = entries.find((x) => x.id === id);
    if (e) show(e);
  });
  view = {
    list,
    trends: h('div', { id: 'history-trends', class: 'history-trends', hidden: '' }),
    note: h('p', { id: 'history-note', class: 'muted small', hidden: '' }),
    empty: emptyState(),
    status: h('p', { id: 'history-status', class: 'muted small', role: 'status' }),
    undo: h('button', { type: 'button', id: 'history-undo', class: 'btn', hidden: '' }, '되돌리기'),
  };
  view.undo.addEventListener('click', undoRemove);
  container.setAttribute('aria-labelledby', 'history-title');
  // v49: 지난 라운드 넣기 as wide as the box, first under its heading, in the thumb's reach (the header's 넣기 stays).
  const add = p.addRound;
  const enter = add ? h('button', { type: 'button', id: 'hist-enter', class: 'btn hist-enter' }, '지난 라운드 넣기') : null;
  enter?.addEventListener('click', () => add?.());
  // v50: 되돌리기 beside the line that says a round was removed, outside it, so the status line reads as before.
  container.replaceChildren(h('h2', { id: 'history-title' }, '지난 라운드'), ...(enter ? [enter] : []), view.note, view.trends, view.list, view.empty,
    h('div', { class: 'hist-said' }, view.status, view.undo));
  refreshHistory();
}

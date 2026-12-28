import './fonts.css';
import './style.css';
import {
  COURSE_LETTERS,
  HOLES_PER_COURSE,
  MAX_COURSES,
  MAX_PENALTIES,
  MAX_PLAYERS,
  MAX_SHOTS,
  PARS,
  PENALTY_STROKES,
  SCORE_LABELS,
  addPenalty,
  analyzePlayer,
  clearScore,
  courseColor,
  courseIndex,
  courseLabel,
  coursePar,
  entered,
  formatToPar,
  goTo,
  hasRecords,
  holeComplete,
  holeCount,
  holeInOne,
  holeLabel,
  holeNumber,
  isStale,
  lostByCourseCount,
  lostByPlayerCount,
  newRound,
  nextToEnter,
  parOf,
  playerName,
  playerTotals,
  ranking,
  renameCourse,
  renamePlayer,
  scoreName,
  scoreWord,
  setCourseCount,
  setPar,
  setPlayerCount,
  setShots,
  setVenue,
  standardCourse,
  strokes,
  teeOrder,
  type Course,
  type Par,
  type Round,
  type ScoreName,
  type Score,
} from './round';
import { registerOffline } from './offline';
import { dateLabel, insights, mailtoHref, reportSubject, reportText } from './report';
import { STORAGE_KEY, clearRound, loadRound, preserveUnreadable, requestPersistence, saveRound } from './storage';
import { trackSummaryHeight } from './layout';
import { keepScreenOn } from './wake';

type Children = (Node | string | null | false)[];

function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, string> = {}, ...children: Children): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') el.className = v;
    else el.setAttribute(k, v);
  }
  for (const c of children) if (c !== null && c !== false) el.append(c);
  return el;
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/** Writes text only when it changes, so screen readers and layout are not disturbed on every tap. */
function setText(el: Element, text: string): void {
  if (el.textContent !== text) el.textContent = text;
}

function announce(text: string): void {
  const live = $('announce');
  // Clearing first makes a repeated message be read again.
  live.textContent = '';
  requestAnimationFrame(() => (live.textContent = text));
}

const loaded = loadRound();
// An unreadable value (broken, or from a newer version) is copied aside; nothing is written until the first edit.
const kept = preserveUnreadable();
let round: Round = loaded ?? newRound();
let saved = kept !== 'failed';
/** Shown until the first edit when an unreadable saved value was copied aside. */
let rescued = kept === 'kept';
/** Set when the saved copy was removed or replaced elsewhere; this tab's round is kept and saved on the next edit. */
let detached = false;
let persistAsked = false;
/** A round left untouched for half a day, offered to continue or replace on load. */
let stale = loaded !== null && isStale(loaded);
/** The player the keypad writes to on the current hole; −1 when everyone is entered. */
let selected = nextToEnter(round, round.current, -1);
/** The setup card folds once the first score is entered. */
let setupOpen = !hasRecords(round);

function update(next: Round): void {
  const had = hasRecords(round);
  round = { ...next, lastEdited: Date.now() };
  saved = saveRound(round);
  if (saved) detached = false;
  rescued = false;
  if (saved && !persistAsked) {
    persistAsked = true;
    requestPersistence();
  }
  if (!had && hasRecords(round)) setupOpen = false;
  render();
}

/* ---------- entering scores ---------- */

function enterShots(shots: number): void {
  if (selected < 0) return;
  const player = selected;
  const hole = round.current;
  const next = setShots(round, hole, player, shots);
  selected = nextToEnter(next, hole, player);
  update(next);
  const s = round.scores[hole][player];
  navigator.vibrate?.(holeInOne(s) ? [30, 40, 30] : 8);
  announce(`${holeLabel(round, hole)} ${playerName(round, player)} ${strokes(s)}타${holeInOne(s) ? ' 홀인원' : ''}`);
}

function penalty(player: number): void {
  const hole = round.current;
  const next = addPenalty(round, hole, player);
  if (next === round) return;
  update(next);
  const s = round.scores[hole][player];
  navigator.vibrate?.(8);
  announce(`${playerName(round, player)} 벌타 ${s.penalties}회${entered(s) ? `, ${strokes(s)}타` : ''}`);
}

function clearSelected(): void {
  if (selected < 0) return;
  const player = selected;
  const next = clearScore(round, round.current, player);
  if (next === round) return;
  update(next);
  announce(`${playerName(round, player)} 기록 지움`);
}

function go(index: number): void {
  if (index < 0 || index >= holeCount(round) || index === round.current) return;
  selected = nextToEnter(round, index, -1);
  // Choosing a hole before the first score means the setup is done.
  if (settingUp()) setupOpen = false;
  update(goTo(round, index));
  showHoleCard();
  announce(`${holeLabel(round, index)}, 파${parOf(round, index)}`);
}

/** Before the first score, with the setup still open: the bar then leads to the hole card, not past it. */
const settingUp = () => setupOpen && !hasRecords(round);
const onLastHole = () => round.current === holeCount(round) - 1;

/** The bar's main button: from the setup to the hole, from hole to hole, and from the last hole to the results. */
function forward(): void {
  if (settingUp()) {
    setupOpen = false;
    render();
    showHoleCard();
    announce(`${holeLabel(round, round.current)}, 파${parOf(round, round.current)}`);
  } else if (onLastHole()) {
    $('results').closest('section')!.scrollIntoView({ block: 'start' });
    announce('결과');
  } else {
    go(round.current + 1);
  }
}

/** Brings the whole hole card between the sticky summary and the fixed hole bar, if it is not already there. */
function showHoleCard(): void {
  const card = $('hole-card').getBoundingClientRect();
  const top = document.querySelector('.summary')!.getBoundingClientRect().bottom;
  const bottom = document.querySelector('.hole-move')!.getBoundingClientRect().top;
  if (card.top < top || card.bottom > bottom) $('hole-card').scrollIntoView({ block: 'start' });
}

/* ---------- setup ---------- */

const courseLetter = (course: Course, index: number) => courseColor(course, index)?.toUpperCase() ?? null;
const shortCourseName = (course: Course, index: number) => course.name.trim() || COURSE_LETTERS[index] || String(index + 1);
let builtPlayers = -1;
let builtCourses = -1;

/** Sets an input's value unless the player is typing in it. */
function setValue(input: HTMLInputElement, value: string): void {
  if (document.activeElement !== input && input.value !== value) input.value = value;
}

function renderSetup(): void {
  const players = round.players.length;
  const courses = round.courses.length;
  for (const b of $('player-count').querySelectorAll<HTMLButtonElement>('button')) b.setAttribute('aria-pressed', String(Number(b.dataset.count) === players));
  for (const b of $('course-count').querySelectorAll<HTMLButtonElement>('button')) b.setAttribute('aria-pressed', String(Number(b.dataset.count) === courses));

  if (builtPlayers !== players) {
    builtPlayers = players;
    $('player-names').replaceChildren(...round.players.map((_, i) =>
      h('label', { class: 'field' },
        h('span', {}, `${i + 1}번째 사람`),
        h('input', { type: 'text', maxlength: '10', autocomplete: 'off', enterkeyhint: 'done', 'aria-label': `${i + 1}번째 사람 이름`, placeholder: `${i + 1}번`, 'data-player': String(i) }),
      )));
  }
  $('player-names').querySelectorAll<HTMLInputElement>('input').forEach((input, i) => setValue(input, round.players[i]));
  setValue($<HTMLInputElement>('venue'), round.venue);

  if (builtCourses !== courses) {
    builtCourses = courses;
    $('course-list').replaceChildren(...round.courses.map((_, c) =>
      h('div', { class: 'course-row', 'data-course': String(c) },
        h('span', { class: 'course-place' }, `${c + 1}번째 코스`),
        h('div', { class: 'letters', role: 'group', 'aria-label': `${c + 1}번째 코스` },
          ...COURSE_LETTERS.map((letter) => h('button', { type: 'button', class: `letter course-${letter.toLowerCase()}`, 'data-letter': letter, 'aria-label': `${c + 1}번째 코스 ${letter}` }, letter))),
        h('input', { type: 'text', maxlength: '10', autocomplete: 'off', enterkeyhint: 'done', 'aria-label': `${c + 1}번째 코스 이름`, placeholder: COURSE_LETTERS[c] ?? '' }),
      )));
  }
  $('course-list').querySelectorAll<HTMLElement>('.course-row').forEach((rowEl, c) => {
    const course = round.courses[c];
    const letter = courseLetter(course, c);
    for (const b of rowEl.querySelectorAll<HTMLButtonElement>('button.letter')) b.setAttribute('aria-pressed', String(b.dataset.letter === letter));
    setValue(rowEl.querySelector('input')!, course.name);
  });

  const labels = round.courses.map((course, c) => courseLabel(course, c)).join('·');
  const venue = round.venue.trim();
  setText($('setup-line'), `${players}명 · ${holeCount(round)}홀 (${labels})${venue ? ` · ${venue}` : ''}`);
  $('setup-line').hidden = setupOpen;
  $('setup-body').hidden = !setupOpen;
  const toggle = $('setup-toggle');
  toggle.setAttribute('aria-expanded', String(setupOpen));
  setText(toggle, setupOpen ? '접기' : '바꾸기');
  const name = $('venue-name');
  setText(name, venue);
  name.hidden = !venue;
}

function changePlayers(count: number): void {
  if (count === round.players.length) return;
  if (lostByPlayerCount(round, count)) {
    const names = round.players.slice(count).map((_, i) => playerName(round, count + i)).join('·');
    if (!confirm(`${names}의 기록이 지워집니다. ${count}명으로 줄일까요?`)) return;
  }
  const next = setPlayerCount(round, count);
  selected = nextToEnter(next, next.current, -1);
  update(next);
}

function changeCourses(count: number): void {
  if (count === round.courses.length) return;
  if (lostByCourseCount(round, count)) {
    const names = round.courses.slice(count).map((course, i) => courseLabel(course, count + i)).join('·');
    if (!confirm(`${names} 기록이 지워집니다. ${count * HOLES_PER_COURSE}홀로 줄일까요?`)) return;
  }
  const next = setCourseCount(round, count);
  selected = nextToEnter(next, next.current, -1);
  update(next);
}

/* ---------- summary and hole tabs ---------- */

function toParClass(n: number): string {
  return n < 0 ? 'under' : n > 0 ? 'over' : 'even';
}

function renderSummary(): void {
  const box = $('summary');
  const holes = round.scores.filter((_, hole) => holeComplete(round, hole)).length;
  if (box.childElementCount !== round.players.length + 1) {
    box.replaceChildren(
      h('div', { class: 'stat holes' }, h('span', { class: 'label' }, '홀'), h('b', { id: 'sum-holes' }, '')),
      ...round.players.map((_, p) => h('div', { class: 'stat', 'data-player': String(p) },
        h('span', { class: 'label' }, ''), h('b', { class: 'sum-strokes' }, '0'), h('span', { class: 'topar' }, ''))),
    );
  }
  setText($('sum-holes'), `${holes}/${holeCount(round)}`);
  round.players.forEach((_, p) => {
    const stat = box.querySelector<HTMLElement>(`.stat[data-player="${p}"]`)!;
    const t = playerTotals(round, p);
    setText(stat.querySelector('.label')!, playerName(round, p));
    setText(stat.querySelector('.sum-strokes')!, String(t.strokes));
    const topar = stat.querySelector('.topar')!;
    setText(topar, t.holes ? formatToPar(t.strokes - t.par) : '');
    topar.className = `topar ${t.holes ? toParClass(t.strokes - t.par) : ''}`;
  });
}

function renderTabs(): void {
  $('hole-tabs').replaceChildren(...round.courses.map((course, c) => {
    const color = courseColor(course, c);
    return h('div', { class: 'tab-row' },
      h('span', { class: `tab-course${color ? ` course-${color}` : ''}` }, shortCourseName(course, c)),
      h('ol', {}, ...Array.from({ length: HOLES_PER_COURSE }, (_, i) => {
        const hole = c * HOLES_PER_COURSE + i;
        const complete = holeComplete(round, hole);
        const partial = !complete && round.scores[hole].some((s) => s.shots > 0 || s.penalties > 0);
        const state = complete ? ', 모두 적음' : partial ? ', 일부 적음' : '';
        const button = h('button', { type: 'button', 'data-hole': String(hole), 'aria-label': `${holeLabel(round, hole)}${state}` },
          h('span', { class: 'tab-no' }, String(i + 1)),
          h('span', { class: 'tab-mark', 'aria-hidden': 'true' }, complete ? '✓' : partial ? '•' : ''),
        );
        if (complete) button.classList.add('complete');
        else if (partial) button.classList.add('partial');
        if (hole === round.current) button.setAttribute('aria-current', 'true');
        return h('li', {}, button);
      })),
    );
  }));
}

/* ---------- hole card ---------- */

function detail(s: Score, par: Par, isSelected: boolean): string {
  if (entered(s)) {
    if (holeInOne(s)) return '홀인원';
    return s.penalties ? `${s.shots} + 벌타 ${s.penalties}` : scoreWord(s, par);
  }
  if (s.penalties) return `벌타 ${s.penalties} · 타수를 누르세요`;
  return isSelected ? '타수를 누르세요' : '';
}

function renderHole(): void {
  const hole = round.current;
  const c = courseIndex(hole);
  const par = parOf(round, hole);
  setText($('hole-title'), holeLabel(round, hole));
  const chip = $('hole-course');
  const color = courseColor(round.courses[c], c);
  chip.className = `course-chip${color ? ` course-${color}` : ''}`;
  chip.hidden = !color;
  setText(chip, color ? color.toUpperCase() : '');
  for (const button of document.querySelectorAll<HTMLButtonElement>('.par-pick button')) {
    const on = Number(button.dataset.par) === par;
    button.setAttribute('aria-checked', String(on));
    button.tabIndex = on ? 0 : -1;
  }

  const list = $('players');
  if (list.childElementCount !== round.players.length) {
    list.replaceChildren(...round.players.map((_, p) => h('li', { class: 'player', 'data-player': String(p) },
      h('button', { type: 'button', class: 'player-pick' },
        h('span', { class: 'player-name' }, ''),
        h('span', { class: 'player-detail' }, ''),
        h('span', { class: 'player-score' }, ''),
      ),
      h('button', { type: 'button', class: 'penalty' }, '벌타 +2'),
    )));
  }
  round.players.forEach((_, p) => {
    const li = list.querySelector<HTMLElement>(`.player[data-player="${p}"]`)!;
    const s = round.scores[hole][p];
    const name = playerName(round, p);
    const isSelected = p === selected;
    li.classList.toggle('selected', isSelected);
    li.classList.toggle('done', entered(s));
    li.classList.toggle('ace', holeInOne(s));
    const pick = li.querySelector<HTMLButtonElement>('.player-pick')!;
    pick.setAttribute('aria-pressed', String(isSelected));
    pick.setAttribute('aria-label', `${name}, ${entered(s) ? `${strokes(s)}타` : '아직 안 적음'}${isSelected ? ', 입력 중' : ''}`);
    setText(li.querySelector('.player-name')!, name);
    setText(li.querySelector('.player-score')!, entered(s) ? String(strokes(s)) : '–');
    setText(li.querySelector('.player-detail')!, detail(s, par, isSelected));
    const pen = li.querySelector<HTMLButtonElement>('.penalty')!;
    pen.setAttribute('aria-label', `${name} 벌타 더하기, 한 번에 ${PENALTY_STROKES}타`);
    pen.disabled = s.penalties >= MAX_PENALTIES;
  });

  setText($('pad-label'), selected >= 0 ? `${playerName(round, selected)} 타수` : '고칠 사람을 누르세요');
  for (const key of $('keypad').querySelectorAll<HTMLButtonElement>('button[data-shots]')) key.disabled = selected < 0;
  const current = selected >= 0 ? round.scores[hole][selected] : null;
  $<HTMLButtonElement>('clear-score').disabled = !current || (current.shots === 0 && current.penalties === 0);

  const order = $('tee-order');
  const sequence = teeOrder(round, hole);
  if (sequence) setText(order, `이 홀 치는 순서: ${sequence.map((p) => playerName(round, p)).join(' → ')}`);
  else if (hole === 0 && round.players.length > 1) setText(order, '첫 홀 치는 순서는 순서 뽑기나 가위바위보로 정합니다.');
  order.hidden = !sequence && !(hole === 0 && round.players.length > 1);

  $<HTMLButtonElement>('prev-hole').disabled = hole === 0;
  const next = $<HTMLButtonElement>('next-hole');
  if (settingUp()) setText(next, `${holeNumber(hole)}번 홀 적기 ▶`);
  else if (onLastHole()) setText(next, '결과 보기 ▶');
  else if (holeNumber(hole + 1) === 1) setText(next, `${courseLabel(round.courses[c + 1], c + 1)} 1번 ▶`);
  else setText(next, `${holeNumber(hole + 1)}번 홀 ▶`);
}

/* ---------- scorecard ---------- */

function parNote(course: Course, label: string): string {
  const count = (par: Par) => course.pars.filter((p) => p === par).length;
  return `${label}는 파3 ${count(3)}개, 파4 ${count(4)}개, 파5 ${count(5)}개입니다. 표준 9홀은 Par 33(파3 4개, 파4 4개, 파5 1개)이니 홀마다 파를 확인해 주세요.`;
}

function cardTable(course: Course, c: number): HTMLTableElement {
  const label = courseLabel(course, c);
  const color = courseColor(course, c);
  const holes = Array.from({ length: HOLES_PER_COURSE }, (_, i) => c * HOLES_PER_COURSE + i);
  const cell = (s: Score, par: Par): string | Node => {
    if (!entered(s)) return '';
    return h('span', { class: `mark score-${scoreName(s, par)}` }, String(strokes(s)));
  };
  return h('table', { class: 'scorecard' },
    h('caption', {},
      color ? h('span', { class: `course-chip course-${color}`, 'aria-hidden': 'true' }, color.toUpperCase()) : null,
      `${label} · Par ${coursePar(course)}`,
      standardCourse(course) ? null : h('span', { class: 'par-note' }, parNote(course, label)),
    ),
    h('thead', {}, h('tr', {},
      h('th', { scope: 'col' }, '홀'),
      ...holes.map((hole) => h('th', { scope: 'col' }, h('button', { type: 'button', class: 'link', 'data-hole': String(hole), 'aria-label': `${holeLabel(round, hole)}로 가기` }, String(holeNumber(hole))))),
      h('th', { scope: 'col', class: 'sum' }, '합'),
    )),
    h('tbody', {},
      h('tr', { class: 'par-row' }, h('th', { scope: 'row' }, '파'), ...course.pars.map((par) => h('td', {}, String(par))), h('td', { class: 'sum' }, String(coursePar(course)))),
      ...round.players.map((_, p) => {
        const t = playerTotals(round, p, c * HOLES_PER_COURSE, (c + 1) * HOLES_PER_COURSE);
        return h('tr', {},
          h('th', { scope: 'row' }, playerName(round, p)),
          ...holes.map((hole) => h('td', {}, cell(round.scores[hole][p], parOf(round, hole)))),
          h('td', { class: 'sum' }, t.holes ? String(t.strokes) : ''),
        );
      }),
    ),
  );
}

function renderScorecard(): void {
  $('scorecard').replaceChildren(...round.courses.map((course, c) => cardTable(course, c)));
}

/* ---------- results ---------- */

const one = (n: number) => (Math.round(n * 10) / 10).toFixed(1);

function renderResults(): void {
  const box = $('results');
  const all = round.players.map((_, p) => analyzePlayer(round, p));
  if (!all.some((a) => a.totals.holes)) {
    box.replaceChildren(h('p', { class: 'muted' }, '홀을 적으면 여기에 순위와 분석이 나옵니다.'));
    return;
  }
  const result = ranking(round);
  const names = round.players.map((_, p) => playerName(round, p));
  const rows: [string, (a: (typeof all)[number]) => string][] = [
    ['총 타수', (a) => `${a.totals.strokes}타`],
    ['파 대비', (a) => (a.totals.holes ? formatToPar(a.toPar) : '—')],
    ['끝낸 홀', (a) => `${a.totals.holes}홀`],
    ...(Object.keys(SCORE_LABELS) as ScoreName[]).map((k): [string, (a: (typeof all)[number]) => string] => [SCORE_LABELS[k], (a) => `${a.distribution[k]}`]),
    ['벌타', (a) => `${a.totals.penalties}회 (+${a.totals.penalties * PENALTY_STROKES})`],
    ...PARS.map((par, i): [string, (a: (typeof all)[number]) => string] => [`파${par} 평균`, (a) => (a.byPar[i].holes ? `${one(a.byPar[i].average)}타` : '—')]),
  ];
  const rankingParts = result
    ? [
      h('h3', {}, '순위 ', h('span', { class: 'muted' }, `모두 끝낸 ${result.holes}홀 기준`)),
      h('ol', { class: 'ranking' }, ...result.ranks.map((r) =>
        h('li', { class: r.rank === 1 ? 'first' : '' }, `${r.tied ? '공동 ' : ''}${r.rank}위 ${names[r.player]} ${r.strokes}타 (${formatToPar(r.toPar)})`))),
    ]
    : [];
  box.replaceChildren(
    ...rankingParts,
    h('h3', {}, '사람별 기록'),
    h('table', { class: 'analysis' },
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, '항목'), ...names.map((n) => h('th', { scope: 'col' }, n)))),
      h('tbody', {}, ...rows.map(([label, value]) => h('tr', {}, h('th', { scope: 'row' }, label), ...all.map((a) => h('td', {}, value(a)))))),
    ),
    h('h3', {}, '정리'),
    h('ul', { class: 'insights' }, ...insights(round).map((s) => h('li', {}, s))),
  );
}

/* ---------- send ---------- */

const canShare = typeof navigator.share === 'function';
const canCopy = typeof navigator.clipboard?.writeText === 'function';

function renderSend(): void {
  const ready = round.players.some((_, p) => playerTotals(round, p).holes > 0);
  $('send-actions').hidden = !ready;
  setText($('send-note'), ready
    ? '이메일은 휴대폰 메일 앱이 열리고 순위와 스코어카드가 본문에 채워집니다. 받는 사람은 메일 앱에서 넣으세요.'
    : '홀을 적으면 순위와 스코어카드를 이메일이나 메신저로 보낼 수 있습니다.');
  if (ready) $<HTMLAnchorElement>('send-email').href = mailtoHref(round);
  const share = $<HTMLButtonElement>('send-share');
  share.hidden = !canShare && !canCopy;
  setText(share, canShare ? '공유하기' : '결과 복사');
}

async function shareReport(): Promise<void> {
  const text = reportText(round);
  const status = $('send-status');
  if (canShare) {
    try {
      await navigator.share({ title: reportSubject(round), text });
      setText(status, '');
    } catch (error) {
      // Closing the share sheet is not an error worth showing.
      if ((error as DOMException).name !== 'AbortError') setText(status, '공유하지 못했습니다. 이메일로 보내기를 써 주세요.');
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    setText(status, '결과를 복사했습니다. 메신저나 메모에 붙여 넣으세요.');
  } catch {
    setText(status, '복사하지 못했습니다. 이메일로 보내기를 써 주세요.');
  }
}

/* ---------- everything ---------- */

function render(): void {
  renderSetup();
  renderSummary();
  renderTabs();
  renderHole();
  renderScorecard();
  renderResults();
  renderSend();
  setText($('save-state'), !saved
    ? '이 브라우저에서는 저장할 수 없습니다. 새로고침하면 기록이 지워집니다.'
    : detached
      ? '저장된 기록이 다른 탭에서 지워졌거나 읽을 수 없습니다. 이 탭의 기록은 다음 입력 때 다시 저장됩니다.'
      : rescued
        ? '저장된 기록을 읽을 수 없어 새 라운드로 시작합니다. 원래 값은 이 기기에 따로 보관했습니다.'
        : `${dateLabel(round.date)} 라운드 · 이 기기에만 자동 저장됩니다.`);
  $('stale').hidden = !stale;
  if (stale) setText($('stale-text'), `${dateLabel(round.date)}에 기록하던 라운드입니다.`);
}

function bind(): void {
  $('player-count').append(...Array.from({ length: MAX_PLAYERS }, (_, i) => h('button', { type: 'button', class: 'btn', 'data-count': String(i + 1) }, `${i + 1}명`)));
  $('course-count').append(...Array.from({ length: MAX_COURSES }, (_, i) => h('button', { type: 'button', class: 'btn', 'data-count': String(i + 1) }, `${(i + 1) * HOLES_PER_COURSE}홀`)));
  $('keypad').append(
    ...Array.from({ length: MAX_SHOTS }, (_, i) => h('button', { type: 'button', class: 'key', 'data-shots': String(i + 1), 'aria-label': `${i + 1}타` }, String(i + 1))),
    h('button', { type: 'button', id: 'clear-score', class: 'key clear' }, '지우기'),
  );

  $('player-count').addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-count]');
    if (button) changePlayers(Number(button.dataset.count));
  });
  $('course-count').addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-count]');
    if (button) changeCourses(Number(button.dataset.count));
  });
  $('player-names').addEventListener('change', (event) => {
    const input = event.target as HTMLInputElement;
    update(renamePlayer(round, Number(input.dataset.player), input.value));
  });
  $('venue').addEventListener('change', (event) => update(setVenue(round, (event.target as HTMLInputElement).value)));
  $('course-list').addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-letter]');
    if (!button) return;
    const c = Number(button.closest<HTMLElement>('.course-row')!.dataset.course);
    update(renameCourse(round, c, button.dataset.letter!));
  });
  $('course-list').addEventListener('change', (event) => {
    const input = event.target as HTMLInputElement;
    const c = Number(input.closest<HTMLElement>('.course-row')!.dataset.course);
    update(renameCourse(round, c, input.value));
  });
  $('setup-toggle').addEventListener('click', () => {
    setupOpen = !setupOpen;
    render();
  });

  $('keypad').addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!button || button.disabled) return;
    if (button.id === 'clear-score') clearSelected();
    else enterShots(Number(button.dataset.shots));
  });
  $('players').addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    const li = target.closest<HTMLElement>('.player');
    if (!li) return;
    const player = Number(li.dataset.player);
    if (target.closest('.penalty')) penalty(player);
    else if (target.closest('.player-pick') && selected !== player) {
      selected = player;
      render();
    }
  });

  document.querySelector('.par-pick')!.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-par]');
    if (!button) return;
    const par = Number(button.dataset.par) as Par;
    const next = setPar(round, round.current, par);
    if (next !== round) update(next);
  });
  document.querySelector('.par-pick')!.addEventListener('keydown', (event) => {
    const e = event as KeyboardEvent;
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = PARS.indexOf(parOf(round, round.current));
    const par = PARS[(i + step + PARS.length) % PARS.length];
    update(setPar(round, round.current, par));
    document.querySelector<HTMLButtonElement>(`.par-pick button[data-par="${par}"]`)!.focus();
  });

  $('prev-hole').addEventListener('click', () => go(round.current - 1));
  $('next-hole').addEventListener('click', forward);
  for (const id of ['hole-tabs', 'scorecard']) {
    $(id).addEventListener('click', (event) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-hole]');
      if (button) go(Number(button.dataset.hole));
    });
  }

  const startNew = () => {
    stale = false;
    clearRound();
    selected = 0;
    update(newRound(new Date(), round));
    setupOpen = true;
    render();
    window.scrollTo({ top: 0 });
  };
  const askNew = () => {
    if (confirm('지금 라운드의 점수를 지우고 새로 시작할까요? 사람, 구장, 코스 설정은 그대로 둡니다.')) startNew();
  };
  $('new-round').addEventListener('click', askNew);
  $('stale-new').addEventListener('click', askNew);
  $('stale-keep').addEventListener('click', () => {
    stale = false;
    // Saving marks the round as just edited, so the banner does not come back on the next load.
    update(round);
  });
  $('send-share').addEventListener('click', () => void shareReport());

  // Another tab of this tool saved the round: show that instead of overwriting it on the next tap.
  // If the saved round was removed or cannot be read, keep this tab's round and say it is not saved.
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    const next = loadRound();
    if (next) {
      round = next;
      saved = true;
      detached = false;
      rescued = false;
      stale = isStale(next);
      selected = nextToEnter(round, round.current, -1);
    } else {
      detached = true;
    }
    render();
  });
}

bind();
render();
trackSummaryHeight();
keepScreenOn();
registerOffline();

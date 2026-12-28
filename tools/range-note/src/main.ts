// Range Note: the page. State lives here and in localStorage (src/storage.ts); the pure parts are in session.ts,
// cues.ts, journal.ts, stats.ts and backup.ts. Elements are built from nodes (dom.ts), never HTML strings.
import './fonts.css';
import './style.css';
import { BACKUP_TYPE, backupName, backupText, mergeBackup, parseBackup, type BackupData } from './backup';
import { backupLine, nudgeText, shouldAskBackup, type BackupMark, type NudgeReason } from './backup-nudge';
import { homeParts, homePhone } from './home-steps';
import { CLUBS, clubGlyph, clubName, isClub, type ClubId } from './clubs';
import { CUES_MAX, cueFor, parseCues, splitSteps, TITLE_MAX, togglePin, type Cue } from './cues';
import { CUE_SETS, cueFromSet, keepsSet, recommendCueSet, type Recommendation } from './cue-sets';
import { $, h, setText } from './dom';
import { icon } from './icons';
import { drawLed, ledText } from './led';
import { ballsLabel, clock, durationLabel, exportText, goalLabel, goalOutcome, MISS_LABEL, missParts, NOTE_LABEL, roundLine, shortDate, timeLabel } from './journal';
import { registerOffline } from './offline';
import {
  buildRoutine, findRoutine, FOCUS_MAX, isMyRoutine, MY_ROUTINES_MAX, parseMyRoutines, routineBalls, ROUTINES, setMyRoutines, STEP_BALLS_MAX,
  STEPS_MAX, type Routine, type StepDraft,
} from './routines';
import { NINE, NINE_SHOTS, shuffle } from './round';
import { reviewStep, summarizeRoutine } from './review';
import { HINT_TEXT, missHint, showsAgain } from './hints';
import { play as playTempo, playing as tempoPlaying, stop as stopTempo, swungAt } from './metronome';
import { DEFAULT_TEMPO, EVERY, METER_CELLS, meterFrame, nextSwing, PACES, previewTime, tempoLabel, tempoSeconds, type MeterFrame, type Tempo } from './tempo';
import {
  addBalls, addDirection, addMiss, addNote, clean, cleanNote, current, DEFAULT_PLACE, DIRECTIONS, localDate, MISSES, newSession, NOTES_MAX,
  beginRound, goalResult, inHand, nextLap, nextStep, OUTCOMES, parseHistory, parseSession, PLACE_MAX, played, playShot, removeNote, roundShot, routineStep, setBalls,
  setGoal, setShotClub, stepLights, switchClub, totals, undoWord, type Block, type Note, type Outcome,
  type GoalKind, type NoteKind, type Session,
} from './session';
import { clubTotals, clubTrends, monthOf, monthSummary, type TrendMetric } from './stats';
import { KEYS, LEGACY_KEYS, pageStorage, parsePrefs, Store, type Prefs } from './storage';
import { VERSION_LABEL } from './version';
import { showPresses } from './press';
import { screenKeeper } from './wake';

type View = 'practice' | 'history' | 'cues';
const VIEWS: readonly View[] = ['practice', 'history', 'cues'];

const store = new Store(pageStorage());
const keeper = screenKeeper();

let session: Session | null = null;
let history: Session[] = [];
let cues: Cue[] = [];
let prefs: Prefs = { place: DEFAULT_PLACE, backedUpAt: null };
let view: View = 'practice';
/** Problems found reading storage, shown on 연습 until dismissed. */
let notices: string[] = [];
/** The session before each change, for 되돌리기. In memory only: a reload starts it empty. */
let undo: Session[] = [];
let persistAsked = false;
let detailId: string | null = null;
let editingCue: string | null = null;
/** The routine step (the session's id and the step) whose note was last asked for, so a step asks once (v5). */
let promptedStep = '';
/** The routines made on the phone (v8), newest first; routines.ts looks them up with the presets. */
let myRoutines: Routine[] = [];
/** The start check on 스윙 큐's display (v22): a set picked on its keys, or null for the one recommended. */
let shownSet: string | null = null;
/**
 * The ask for a backup file at the top of the sheet that opens as a practice is saved (v23): why it asks, or 'saved'
 * once the file is out; null otherwise. In memory only, and let go as the sheet closes, so a past practice opened from
 * the list asks nothing.
 */
let keepAsk: NudgeReason | 'saved' | null = null;
/** Opened from the home screen with nothing stored at all (v23), and its note not yet put away with 확인. */
let goneDue = false;
let goneClosed = false;

/** Opened from the home screen (v23): the manifest's display mode, or iOS's own flag. */
const standalone = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

function newId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

// ---------- Storage ----------

function readAll(): void {
  const found: string[] = [];
  let anything = false;
  const read = <T>(key: string, parse: (value: unknown) => T | null, label: string): T | null => {
    const result = store.read(key, parse);
    if (result.state !== 'missing') anything = true;
    if (result.state === 'ok') return result.value;
    if (result.state === 'unreadable') {
      found.push(result.copied
        ? `저장된 ${label}을 읽을 수 없어 따로 옮겨 두었어요.`
        : `저장된 ${label}을 읽을 수 없어 그대로 두었어요. 이 기기에서는 덮어쓰지 않아요.`);
    }
    return null;
  };
  const open = (value: unknown) => {
    const s = parseSession(value);
    return s && s.endedAt === null ? s : null;
  };
  // The routines made on the phone (v8) first, so a session that follows one is read with it.
  myRoutines = read(KEYS.routines, parseMyRoutines, '내 루틴 목록') ?? [];
  setMyRoutines(myRoutines);
  // v3 keeps sessions, now with notes, under new keys: what an earlier version kept is read into them once.
  store.upgrade(LEGACY_KEYS.session, KEYS.session, open);
  store.upgrade(LEGACY_KEYS.history, KEYS.history, parseHistory);
  session = read(KEYS.session, open, '진행 중인 연습');
  history = read(KEYS.history, parseHistory, '지난 연습') ?? [];
  cues = read(KEYS.cues, parseCues, '스윙 큐 목록') ?? [];
  prefs = read(KEYS.prefs, parsePrefs, '설정') ?? { place: DEFAULT_PLACE, backedUpAt: null };
  notices = found;
  // v23: opened from the home screen with nothing stored at all, as an app just added there is (an iPhone's keeps its
  // own storage apart from Safari's), or one whose storage was cleared: the start screen says how records come over.
  goneDue = !anything && standalone();
}

function save(key: string, value: unknown): boolean {
  if (!persistAsked) {
    persistAsked = true;
    void navigator.storage?.persist?.()?.catch(() => undefined);
  }
  const ok = value === null ? store.remove(key) : store.write(key, value);
  if (!ok && store.available) toast('저장하지 못했어요. 메뉴에서 백업 파일을 저장해 두세요.');
  return ok;
}

function setSession(next: Session | null, undoable = true): void {
  if (next === session) return;
  if (undoable && session) {
    undo.push(session);
    if (undo.length > 300) undo.shift();
  }
  session = next;
  save(KEYS.session, session);
  render();
  askStep();
}

// ---------- Small parts ----------

let toastTimer = 0;
function toast(text: string): void {
  const el = $('toast');
  el.textContent = text;
  el.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { el.hidden = true; }, 2800);
}

function openSheet(id: string): HTMLDialogElement {
  const dialog = $<HTMLDialogElement>(id);
  if (!dialog.open) {
    dialog.showModal();
    // The sheet itself takes focus as it opens, not its ✕, which wore a ring before anything was typed (v21, the user:
    // "close 버튼의 흰색 테두리 없애줘"). Tab still reaches the ✕, ringed; a screen reader starts at the sheet's title.
    dialog.focus();
  }
  return dialog;
}

function closeSheet(id: string): void {
  const dialog = $<HTMLDialogElement>(id);
  if (dialog.open) dialog.close();
}

function clubButtons(chosen: ClubId | null, pick: (club: ClubId) => void): HTMLButtonElement[] {
  return CLUBS.map((club) => {
    const button = h('button', { class: 'club', type: 'button', 'data-club': club.id, 'aria-pressed': String(club.id === chosen) }, club.name);
    button.addEventListener('click', () => pick(club.id));
    return button;
  });
}

let picked: ((club: ClubId | '' | null) => void) | null = null;

/**
 * The club sheet as a picker: resolves with the club tapped, '' for 공통 when offered, or null when closed. It opens over
 * another sheet where one is open (the finish and cue sheets), in place of a <select>.
 */
function pickClub(title: string, hint: string, chosen: ClubId | '', common: boolean, commonLabel = '공통'): Promise<ClubId | '' | null> {
  setText($('club-sheet-title'), title);
  setText($('club-sheet-hint'), hint);
  const buttons = clubButtons(chosen || null, (club) => answer(club));
  if (common) {
    const any = h('button', { class: 'club', type: 'button', 'data-club': '', 'aria-pressed': String(chosen === '') }, commonLabel);
    any.addEventListener('click', () => answer(''));
    buttons.unshift(any);
  }
  $('club-grid').replaceChildren(...buttons);
  openSheet('club-sheet');
  return new Promise((resolve) => { picked = resolve; });
}

function answer(club: ClubId | '' | null): void {
  const resolve = picked;
  picked = null;
  closeSheet('club-sheet');
  resolve?.(club);
}

/** A picker button's club, kept in data-club and shown as its words. */
function pickerClub(id: string): ClubId | '' {
  const value = $(id).dataset.club ?? '';
  return isClub(value) ? value : '';
}

function setPicker(id: string, club: ClubId | '', label: string): void {
  const button = $(id);
  button.dataset.club = club;
  setText(button.querySelector('span')!, club ? clubName(club) : '공통');
  button.setAttribute('aria-label', `${label} ${club ? clubName(club) : '공통'}, 바꾸기`);
}

/** The cue shown while practising, as a strip over the range: its title and club, then its steps on a line joined by →. */
function cueCard(cue: Cue): HTMLElement {
  return h('section', { class: 'cue-strip', id: 'cue-now', 'aria-label': '스윙 큐' },
    h('div', { class: 'cue-head' }, icon('cue', 'pill'), h('p', { class: 'title' }, cue.title), h('span', { class: 'tag' }, cue.club ? clubName(cue.club) : '공통')),
    h('ol', { class: 'steps' }, ...cue.steps.map((step) => h('li', {}, step))));
}

/** A free practice's first moments with no cue for the club (v22): the start check recommended, as a cue's strip. */
function startCard(pick: Recommendation): HTMLElement {
  return h('section', { class: 'cue-strip', id: 'cue-start', 'aria-label': '시작 점검' },
    h('div', { class: 'cue-head' }, icon('cue', 'pill'), h('p', { class: 'title' }, `시작 점검 · ${pick.set.title}`), h('span', { class: 'tag' }, '추천')),
    h('ol', { class: 'steps' }, ...pick.set.steps.map((step) => h('li', {}, step))));
}

/** Keeps a club's name with its count, and a label with its figure, on one line when a long list wraps (display only). */
const NBSP = String.fromCharCode(160);
const together = (text: string) => text.replace(/ (?=[0-9])/g, NBSP).replace(/번 /g, '번' + NBSP);

/** Where a club's checked balls went: the middle's share filled, the sides' left as track, and the counts. */
function directionView(block: Block): HTMLElement | null {
  const checked = block.left + block.center + block.right;
  if (checked === 0) return null;
  const bar = h('span', { class: 'bar', 'aria-hidden': 'true' });
  for (const [kind, n] of [['side', block.left], ['mid', block.center], ['side', block.right]] as const) {
    const part = h('i', { class: kind });
    part.style.flexGrow = String(n);
    bar.append(part);
  }
  return h('span', { class: 'dir' }, bar, h('span', { class: 'txt' }, `왼쪽 ${block.left} · 가운데 ${block.center} · 오른쪽 ${block.right}`));
}

/** A note as a row: its kind, the club and the time, what was written; on 연습 with a way to take it away. */
function noteRow(note: Note, removable: boolean): HTMLElement {
  const top = h('div', { class: 'note-top' },
    h('b', { class: `note-kind ${note.kind}` }, NOTE_LABEL[note.kind]),
    h('span', { class: 'meta' }, `${clubName(note.club)} · ${clock(note.at)}`));
  if (removable) {
    const remove = h('button', { class: 'icon-btn small', type: 'button', 'aria-label': `${NOTE_LABEL[note.kind]} 지우기` }, icon('trash', 'pill'));
    remove.addEventListener('click', () => {
      if (!session || !window.confirm(`이 ${NOTE_LABEL[note.kind]}을 지울까요?`)) return;
      setSession(removeNote(session, note.at), false);
    });
    top.append(remove);
  }
  return h('li', { class: 'note' }, top, h('p', { class: 'note-text' }, note.text));
}

function blockRow(block: Block, now: boolean): HTMLElement {
  return h('li', { class: 'block-row' },
    h('span', { class: 'b-club' }, clubName(block.club), now ? h('small', {}, '지금') : null),
    h('b', { class: 'b-balls' }, `${block.balls}구`),
    directionView(block),
    // The mishits (v4) on a line of their own under the direction: 뒤땅 2 · 탑볼 1.
    missParts(block).length ? h('span', { class: 'miss' }, missParts(block).join(' · ')) : null);
}

/** What a typed count may not fall below: the balls tagged with a direction or a mishit, said as they were tagged. */
function floorText(block: Block): string | null {
  const directions = block.left + block.center + block.right;
  const misses = block.fat + block.top + block.shank;
  if (directions + misses === 0) return null;
  return `${misses ? '방향·실수를' : '방향을'} 센 공 ${directions + misses}개보다 적게는 줄일 수 없어요.`;
}

// ---------- Rendering ----------

function render(): void {
  // The tempo ends with the session (v11).
  if (!session && tempoPlaying()) stopTempo();
  renderTop();
  renderTabs();
  renderDock();
  if (view === 'practice') renderPractice();
  if (view === 'history') renderHistory();
  if (view === 'cues') renderCues();
  keeper.want(session !== null);
}

function renderTop(): void {
  const today = localDate(new Date());
  if (session) {
    setText($('title'), session.place);
    const elapsed = Math.max(0, Math.round((Date.now() - session.startedAt) / 60_000));
    setText($('subtitle'), session.date === today
      ? `${clock(session.startedAt)} 시작 · ${durationLabel(elapsed)}째`
      : `${shortDate(session.date)} ${clock(session.startedAt)} 시작`);
  } else {
    // Before a session the bar is the app's own, its icon and name (Fairway Note's picker).
    setText($('title'), 'Range Note');
    setText($('subtitle'), '');
  }
  $('app-mark').hidden = session !== null;
  $('subtitle').hidden = session === null;
  $('finish-btn').hidden = session === null;
  // The lid's power lamp is lit while a session runs, whichever view is up (v21).
  $('app').toggleAttribute('data-session', session !== null);
}

function renderTabs(): void {
  for (const name of VIEWS) {
    const tab = $(`tab-${name}`);
    tab.setAttribute('aria-selected', String(name === view));
    tab.tabIndex = name === view ? 0 : -1;
    $(`view-${name}`).hidden = name !== view;
  }
}

function renderDock(): void {
  $('dock').hidden = !(session && view === 'practice');
  if (!session) return;
  const block = current(session);
  // In the round (v10) the top row is the shot to play: its club, which a tap changes for this shot, and its distance;
  // +10 steps aside, a shot being one ball, and +1 plays the shot without saying how it went.
  const shot = roundShot(session);
  $('dock').classList.toggle('round', shot !== null);
  const club = shot ? shot.club : block.club;
  const glyph = $('club-glyph');
  if (glyph.dataset.glyph !== clubGlyph(club)) {
    glyph.dataset.glyph = clubGlyph(club);
    glyph.replaceChildren(icon(clubGlyph(club), 'card'));
  }
  setText($('club-name'), clubName(club));
  $('club-btn').setAttribute('aria-label', shot ? `이번 샷 클럽 ${clubName(club)}, 바꾸기` : `지금 클럽 ${clubName(club)}, 바꾸기`);
  const value = shot ? shot.shot.meters : block.balls;
  setText($('count'), String(value));
  drawLed($('count-led'), ledText(value, 3));
  setText($('count-unit'), shot ? 'm' : '구');
  // The display's top line and how the club's balls went (v14): the day's balls, then left, middle, right and mishits.
  setText($('total'), String(totals(session.blocks).balls));
  setText($('split-left'), String(block.left));
  setText($('split-center'), String(block.center));
  setText($('split-right'), String(block.right));
  setText($('split-miss'), String(block.fat + block.top + block.shank));
  $('count-btn').setAttribute('aria-label', shot ? `이번 샷 ${shot.shot.meters}m` : `${clubName(block.club)} ${block.balls}구, 고치기`);
  $('count-btn').setAttribute('aria-disabled', String(shot !== null));
  setText($('add-1'), shot ? '결과 없이' : '+1');
  $('add-1').setAttribute('aria-label', shot ? '어떻게 갔는지 남기지 않고 이 샷 치기' : '공 1개 더하기');
  $<HTMLButtonElement>('undo-btn').disabled = undo.length === 0;
  // What 되돌리기 would take back (v26), a word under its arrow, so the last tap is seen where the thumb is (Norman's
  // feedback): the session before the last change against this one.
  const before = undo[undo.length - 1];
  const word = before ? undoWord(before, session) : '';
  setText($('undo-word'), word);
  $('undo-word').hidden = !word;
  // A mishit's word in the mishit keys' red, as each key's mark goes with what it changed (Teenage Engineering's law).
  $('undo-word').classList.toggle('miss', MISSES.some((miss) => MISS_LABEL[miss] === word));
  $('undo-btn').setAttribute('aria-label', word ? `되돌리기, ${word}` : '되돌리기');
  // A routine's step on the display (v26), its balls in lights and the balls left, read at a glance from the swing;
  // only while the club in hand is the step's, as only then does the step count.
  const step = shot ? null : routineStep(session);
  const counting = step && step.club === block.club ? step : null;
  $('step-lights').hidden = counting === null;
  $('lcd').classList.toggle('stepping', counting !== null);
  if (counting) drawStepLights(counting.balls, counting.target);
}

/** The step's cells on the display (v26): built again only when their number changes, each lit or out as the count's segments. */
function drawStepLights(balls: number, target: number): void {
  const { cells, lit } = stepLights(balls, target);
  const host = $('step-bar');
  let bar = host.querySelector('svg');
  if (!bar || bar.childElementCount !== cells) {
    bar = document.createElementNS(SVG_NS, 'svg');
    bar.setAttribute('viewBox', `0 0 ${cells * 10} 10`);
    bar.setAttribute('preserveAspectRatio', 'none');
    for (let i = 0; i < cells; i++) {
      const cell = document.createElementNS(SVG_NS, 'rect');
      for (const [name, value] of [['x', i * 10 + 1], ['y', 0], ['width', 8], ['height', 10]] as const) cell.setAttribute(name, String(value));
      bar.append(cell);
    }
    host.replaceChildren(bar);
  }
  [...bar.children].forEach((cell, i) => {
    const state = i < lit ? 'on' : 'off';
    if (cell.getAttribute('class') !== state) cell.setAttribute('class', state);
  });
  setText($('step-left'), String(Math.max(0, target - balls)));
}

function noticeCards(): HTMLElement[] {
  const cards = notices.map((text, i) => {
    const ok = h('button', { class: 'btn small', type: 'button' }, '확인');
    ok.addEventListener('click', () => {
      notices.splice(i, 1);
      render();
    });
    return h('section', { class: 'card notice', role: 'status' }, h('p', {}, text), ok);
  });
  if (!store.available) cards.push(h('section', { class: 'card notice', role: 'status' }, h('p', {}, '이 브라우저는 저장을 막고 있어요. 페이지를 닫으면 기록이 사라져요.')));
  return cards;
}

/**
 * Keeping the records (v23), on the start screen under its display: in the home-screen app with nothing stored, how
 * records come over from the browser (불러오기 is 메뉴's); in a browser, once, that the home screen keeps them longer,
 * its steps a sheet away (Fairway Note's v52 line).
 */
function keepCards(): HTMLElement[] {
  if (goneDue && !goneClosed && history.length === 0) {
    const load = h('button', { class: 'btn small', type: 'button' }, '불러오기');
    load.addEventListener('click', () => $('backup-file').click());
    const ok = h('button', { class: 'btn small', type: 'button' }, '확인');
    ok.addEventListener('click', () => {
      goneClosed = true;
      render();
    });
    return [h('section', { class: 'card tip', id: 'gone-card', role: 'status' },
      h('p', {}, '이 앱에는 아직 기록이 없어요. 홈 화면 앱은 브라우저와 기록을 따로 둘 수 있어요. 브라우저에서 메뉴의 파일로 저장을 누른 뒤 여기서 불러오세요.'),
      h('div', { class: 'tip-keys' }, load, ok))];
  }
  if (prefs.homeSeen || standalone()) return [];
  const how = h('button', { class: 'btn small', type: 'button', 'aria-haspopup': 'dialog' }, '방법 보기');
  how.addEventListener('click', openHome);
  return [h('section', { class: 'card tip', id: 'home-line' }, h('p', {}, '홈 화면에 추가하면 기록이 더 오래 남아요.'), how)];
}

/** The home screen's steps for this phone (v23); 알겠어요 puts the start screen's line away for good. */
function openHome(): void {
  const parts = homeParts(homePhone(navigator.userAgent, navigator.maxTouchPoints));
  $('hs-ios').hidden = !parts.ios;
  $('hs-android').hidden = !parts.android;
  $('hs-then').hidden = !parts.then;
  openSheet('home-sheet');
}

$('hs-ok').addEventListener('click', () => {
  prefs = { ...prefs, homeSeen: true };
  save(KEYS.prefs, prefs);
  closeSheet('home-sheet');
  render();
  // The line it came from is gone: the start screen's first key takes the focus.
  document.getElementById('routine-open')?.focus();
});

function renderPractice(): void {
  const root = $('view-practice');
  const nodes: Node[] = noticeCards();
  if (session) {
    const s = session;
    if (s.date !== localDate(new Date())) {
      const finishNow = h('button', { class: 'btn small', type: 'button' }, '마치기');
      finishNow.addEventListener('click', openFinish);
      nodes.push(h('section', { class: 'card notice', id: 'stale' }, h('p', {}, `${shortDate(s.date)}에 시작한 연습이 아직 열려 있어요. 마치고 새로 시작하거나 이어서 기록하세요.`), finishNow));
    }
    // The day's balls stand on the display's top line (v14), over the club's count; v2's ring with them is gone.
    const sum = totals(s.blocks);
    const strip = routineStrip(s);
    if (strip) nodes.push(strip);
    // The virtual nine holes (v10), the round's place and the shot to play.
    const lap = roundStrip(s);
    if (lap) nodes.push(lap);
    // The day's goal (v9), under the routine and over the cue.
    const goal = goalStrip(s);
    if (goal) nodes.push(goal);
    // The tempo while it repeats (v11).
    const beat = tempoStrip();
    if (beat) nodes.push(beat);
    // A mishit piling up on the row in hand (v12), with what usually causes it.
    const pattern = hintCard(s);
    if (pattern) nodes.push(pattern);
    const cue = cueFor(cues, inHand(s));
    if (cue) nodes.push(cueCard(cue));
    // What to check as practice starts (v22): before the first ball of a practice of one's own, the set recommended from
    // the last session, where a cue would stand. A routine and the nine holes bring their own first step.
    else if (sum.balls === 0 && !s.routine && !s.round) nodes.push(startCard(recommendCueSet(history)));
    // Notes while practising (v3): what was felt and what to fix, a tap from the cue, written with the club in hand.
    nodes.push(h('div', { class: 'note-add', role: 'group', 'aria-label': '메모와 목표' },
      ...(['feel', 'fix'] as const).map((kind) => {
        const add = h('button', { class: 'btn map', type: 'button', 'aria-haspopup': 'dialog' }, icon('plus', 'ctl'), NOTE_LABEL[kind]);
        add.addEventListener('click', () => openNote(kind));
        return add;
      }), goalButton(), tempoButton()));
    // The club in hand first: its row is the one to read between shots, and the older ones scroll under the dock.
    nodes.push(h('ol', { class: 'blocks card', id: 'blocks', 'aria-label': '클럽별 기록, 지금 클럽부터' },
      ...s.blocks.map((block, i) => blockRow(block, i === handRow(s))).reverse()));
    if (s.notes.length) {
      nodes.push(h('section', { class: 'card notes', 'aria-labelledby': 'notes-title' },
        h('h2', { class: 'label', id: 'notes-title' }, `연습 메모 ${s.notes.length}`),
        h('ol', { class: 'note-list', id: 'note-list' }, ...[...s.notes].reverse().map((note) => noteRow(note, true)))));
    }
    // How to count, while nothing is counted yet: a hint just over the counters, as Fairway Note's coach mark.
    if (sum.balls === 0) nodes.push(h('p', { class: 'coach', id: 'how' }, roundShot(s) ? '치고 나서 어떻게 갔는지 누르면 다음 샷으로 넘어가요' : '+10으로 빠르게 세고, 방향은 궁금한 공만 눌러요'));
  } else {
    const typed = document.getElementById('place-input') as HTMLInputElement | null;
    const place = h('input', { id: 'place-input', type: 'text', maxlength: String(PLACE_MAX), autocomplete: 'off', enterkeyhint: 'done', placeholder: DEFAULT_PLACE });
    place.value = typed ? typed.value : prefs.place;
    // The question on the machine's display (v14), the place as a field under it; the clubs at the foot, under the
    // thumb, since a club tapped starts the session.
    nodes.push(h('div', { class: 'hero display' },
      h('h2', { id: 'start-label' }, '어떤 클럽부터 칠까요?'),
      h('p', {}, '고르면 바로 시작해요. 기록은 이 폰에만 남아요.')),
      ...keepCards(),
      h('label', { class: 'place' }, h('span', {}, '장소'), place, icon('pencil', 'pill')));
    const pinned = cueFor(cues, null);
    // Preset routines (v5), a treadmill's programs: the picker opens over this screen.
    const routines = h('button', { class: 'btn routine-open', type: 'button', id: 'routine-open', 'aria-haspopup': 'dialog' }, icon('routine', 'ctl'), h('span', { class: 'name' }, '루틴으로 시작'), h('span', { class: 'meta' }, myRoutines.length ? `내 루틴 ${myRoutines.length}개 · 프리셋 ${ROUTINES.length}개` : `프리셋 ${ROUTINES.length}개`));
    routines.addEventListener('click', openRoutines);
    // The virtual nine holes (v10): a club a shot, as on a course, the holes in a new order each lap.
    const roundOpen = h('button', { class: 'btn routine-open', type: 'button', id: 'round-open' }, icon('flag', 'ctl'), h('span', { class: 'name' }, '실전 9홀로 시작'), h('span', { class: 'meta' }, `${NINE_SHOTS}샷`));
    roundOpen.addEventListener('click', () => {
      const order = shuffle(NINE.length, Math.random);
      start(NINE[order[0]].shots[0].club, undefined, order);
    });
    nodes.push(h('div', { class: 'bottom' }, pinned ? cueCard(pinned) : null, routines, roundOpen,
      h('section', { class: 'card' }, h('div', { class: 'clubs', id: 'start-clubs', role: 'group', 'aria-labelledby': 'start-label' }, ...clubButtons(null, start)))));
  }
  root.classList.toggle('start', !session);
  root.replaceChildren(...nodes);
}

/** A figure with its unit set small, so "2시간 10분" stays on one line in a third of the card. */
function stat(label: string, parts: [number, string][]): HTMLElement {
  const value = parts.length
    ? parts.flatMap(([n, unit], i) => [i ? ' ' : '', String(n), h('small', {}, unit)])
    : ['―'];   // U+2015, in the font's KS X 1001 subset; the em dash is not (v21)
  return h('div', {}, h('span', { class: 'label' }, label), h('b', {}, ...value));
}

/** durationLabel's hours and minutes, as parts. */
function durationParts(total: number): [number, string][] {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return [[minutes, '분']];
  return minutes === 0 ? [[hours, '시간']] : [[hours, '시간'], [minutes, '분']];
}

function renderHistory(): void {
  const root = $('view-history');
  // The month on a display at the top (v22), as the start screen's question is: its figures in the display's light.
  if (history.length === 0) {
    root.replaceChildren(h('section', { class: 'display', id: 'history-display', 'aria-labelledby': 'history-empty' },
      h('h2', { id: 'history-empty' }, '아직 마친 연습이 없어요'),
      h('p', {}, '연습 화면에서 마치기를 누르면 여기에 쌓이고, 골프 일지에 붙일 한 줄로 복사할 수 있어요.')));
    return;
  }
  const now = new Date();
  const month = monthOf(localDate(now));
  const sum = monthSummary(history, month);
  const last = history[0];
  const nodes: Node[] = [h('section', { class: 'display', id: 'history-display', 'aria-labelledby': 'month-title' },
    h('h2', { id: 'month-title' }, `${now.getMonth() + 1}월`),
    h('div', { class: 'stats', id: 'month-stats' }, stat('연습', [[sum.sessions, '번']]), stat('공', [[sum.balls, '구']]), stat('시간', sum.minutes ? durationParts(sum.minutes) : [])),
    h('p', { id: 'history-last' }, together(`마지막 연습 · ${shortDate(last.date)} · ${totals(last.blocks).balls}구`)))];
  const clubs = clubTotals(history, month);
  if (clubs.length) {
    const most = clubs[0].balls;
    nodes.push(h('section', { class: 'card', 'aria-labelledby': 'club-title' },
      h('h2', { class: 'label', id: 'club-title' }, '이번 달 클럽별 공'),
      h('ol', { class: 'club-bars', id: 'club-bars' }, ...clubs.slice(0, 8).map((total) => {
        const fill = h('i');
        fill.style.width = `${(total.balls / most) * 100}%`;
        return h('li', {}, h('span', {}, clubName(total.club)), h('span', { class: 'track', 'aria-hidden': 'true' }, fill), h('b', {}, String(total.balls)));
      }))));
  }
  nodes.push(trendCard());
  nodes.push(h('h2', { class: 'label', id: 'list-title' }, '지난 연습'));
  nodes.push(h('ol', { class: 'list card', id: 'history-list', 'aria-labelledby': 'list-title' }, ...history.map((s) => {
    const item = h('button', { class: 'item', type: 'button', 'data-id': s.id },
      h('span', { class: 'title' }, shortDate(s.date)),
      h('span', { class: 'meta' }, `${s.place} · ${timeLabel(s)}`),
      h('span', { class: 'meta' }, together(ballsLabel(s))));
    item.addEventListener('click', () => openDetail(s.id));
    return h('li', {}, item);
  })));
  root.replaceChildren(...nodes);
}

function renderCues(): void {
  const root = $('view-cues');
  // What to check as practice starts (v22), on a display at the top: the set recommended from the last session, or the
  // one picked on the keys under it, as a treadmill's display shows the program its keys pick.
  const pick = recommendCueSet(history);
  const shown = CUE_SETS.find((set) => set.id === shownSet) ?? pick.set;
  const recommended = shown.id === pick.set.id;
  const nodes: Node[] = [h('section', { class: 'display', id: 'cue-display', 'aria-labelledby': 'cue-display-title' },
    h('div', { class: 'display-head' }, h('h2', { id: 'cue-display-title' }, shown.title),
      h('span', { class: 'tag' }, recommended ? '오늘 추천' : shown.club ? clubName(shown.club) : '공통')),
    h('p', {}, recommended ? pick.reason : shown.why),
    h('ol', { class: 'steps' }, ...shown.steps.map((step) => h('li', {}, step))))];
  nodes.push(h('div', { class: 'set-keys', id: 'cue-sets', role: 'group', 'aria-label': '시작 점검 큐 세트' }, ...CUE_SETS.map((set) => {
    const key = h('button', { class: 'btn', type: 'button', 'data-set': set.id, 'aria-pressed': String(set.id === shown.id) },
      h('span', {}, set.title), set.id === pick.set.id ? h('small', {}, '추천') : null);
    key.addEventListener('click', () => {
      shownSet = set.id;
      render();
      document.querySelector<HTMLButtonElement>(`#cue-sets [data-set="${set.id}"]`)?.focus();
    });
    return key;
  })));
  const kept = keepsSet(cues, shown);
  const keep = h('button', { class: 'btn', type: 'button', id: 'cue-keep' }, icon('plus', 'ctl'), kept ? '내 큐에 있어요' : '내 큐에 담기');
  keep.toggleAttribute('disabled', kept);
  keep.addEventListener('click', () => {
    if (cues.length >= CUES_MAX) {
      toast(`큐는 ${CUES_MAX}개까지 담을 수 있어요. 안 쓰는 큐를 지우고 담아 주세요.`);
      return;
    }
    const cue = cueFromSet(shown, cues, newId(), localDate(new Date()));
    cues = [cue, ...cues];
    save(KEYS.cues, cues);
    render();
    toast(cue.pinned ? '내 큐에 담고 고정했어요. 연습 화면 맨 위에 보여요.' : '내 큐에 담았어요.');
  });
  const add = h('button', { class: 'btn primary', type: 'button', id: 'cue-add' }, icon('plus', 'ctl'), '큐 추가');
  add.addEventListener('click', () => openCue(null));
  nodes.push(keep, h('h2', { class: 'label', id: 'my-cues-title' }, '내 큐'), add);
  if (cues.length === 0) {
    nodes.push(h('section', { class: 'card' },
      h('p', { class: 'title' }, '연습 중 찾은 느낌을 단계로 적어 두세요'),
      h('p', { class: 'hint' }, '클럽을 정하면 그 클럽을 칠 때, 공통 큐는 고정하면 연습 화면 맨 위에 보여요. 마치기에서 오늘 찾은 큐를 바로 더할 수도 있어요.')));
  } else {
    nodes.push(h('ol', { class: 'cue-list', id: 'cue-list', 'aria-labelledby': 'my-cues-title' }, ...cues.map((cue) => h('li', {}, cueItem(cue)))));
  }
  root.replaceChildren(...nodes);
}

function cueItem(cue: Cue): HTMLElement {
  const pin = h('button', { class: 'btn small', type: 'button', 'aria-pressed': String(cue.pinned) }, icon('pin', 'pill'), '고정');
  pin.addEventListener('click', () => {
    cues = togglePin(cues, cue.id);
    save(KEYS.cues, cues);
    render();
  });
  const edit = h('button', { class: 'btn small', type: 'button' }, icon('pencil', 'pill'), '고치기');
  edit.addEventListener('click', () => openCue(cue.id));
  const remove = h('button', { class: 'btn small danger', type: 'button' }, icon('trash', 'pill'), '지우기');
  remove.addEventListener('click', () => {
    if (!window.confirm(`'${cue.title}' 큐를 지울까요?`)) return;
    cues = cues.filter((c) => c.id !== cue.id);
    save(KEYS.cues, cues);
    render();
  });
  return h('section', { class: 'card', 'aria-label': cue.title },
    h('div', { class: 'cue-top' }, h('p', { class: 'title' }, cue.title), h('span', { class: 'tag' }, cue.club ? clubName(cue.club) : '공통')),
    h('ol', { class: 'steps' }, ...cue.steps.map((step) => h('li', {}, step))),
    h('p', { class: 'label' }, `${shortDate(cue.date)}에 적음`),
    h('div', { class: 'row-actions' }, pin, edit, remove));
}

// ---------- Starting and counting ----------

function start(club: ClubId, routineId?: string, order?: number[]): void {
  const typed = document.getElementById('place-input') as HTMLInputElement | null;
  const place = clean(typed?.value ?? '', PLACE_MAX) || DEFAULT_PLACE;
  if (place !== prefs.place) {
    prefs = { ...prefs, place };
    save(KEYS.prefs, prefs);
  }
  undo = [];
  const fresh = newSession(new Date(), place, club, newId(), routineId);
  // The virtual nine holes (v10) start with the session, in the order given.
  setSession(order ? beginRound(fresh, order) : fresh, false);
}

const counter = (change: (s: Session, now: number) => Session) => () => {
  if (session) setSession(change(session, Date.now()));
};

/** A tap on the dock: in the round (v10) the shot played as the tap says, else the count it is for. */
const tap = (outcome: Outcome, count: (s: Session, now: number) => Session) => () => {
  if (!session) return;
  const playing = roundShot(session) !== null;
  setSession(playing ? playShot(session, outcome, Date.now()) : count(session, Date.now()));
  if (playing && session && !roundShot(session)) toast(`${NINE.length}홀을 마쳤어요. 어떻게 쳤는지는 위 띠에 있어요.`);
};

$('add-10').addEventListener('click', counter((s, now) => (roundShot(s) ? s : addBalls(s, 10, now))));
$('add-1').addEventListener('click', tap('plain', (s, now) => addBalls(s, 1, now)));
for (const direction of DIRECTIONS) $(`dir-${direction}`).addEventListener('click', tap(direction, (s, now) => addDirection(s, direction, now)));
// A mishit is a ball and what went wrong with it (v4), counted as a direction is.
for (const miss of MISSES) $(`miss-${miss}`).addEventListener('click', tap(miss, (s, now) => addMiss(s, miss, now)));
$('undo-btn').addEventListener('click', () => {
  const previous = undo.pop();
  if (!previous || !session) return;
  // 되돌리기 takes back counts, club changes and a routine's moves only: notes and the finish sheet's words written since
  // stay (v3; until then the whole earlier session came back, and words typed after the count went with it).
  session = { ...session, blocks: previous.blocks, lastBallAt: previous.lastBallAt, routine: previous.routine, round: previous.round };
  save(KEYS.session, session);
  render();
  askStep();
});

// ---------- Notes while practising (v3) ----------

let noteKind: NoteKind = 'feel';
const NOTE_EXAMPLE: Record<NoteKind, string> = { feel: '예: 손목을 풀었더니 스윙이 편함', fix: '예: 드라이버가 오른쪽으로 밀림, 어드레스 확인' };

function openNote(kind: NoteKind): void {
  if (!session) return;
  noteKind = kind;
  setText($('note-title'), NOTE_LABEL[kind]);
  setText($('note-hint'), `${clubName(inHand(session))} 칠 때 · ${clock(Date.now())}`);
  const text = $<HTMLTextAreaElement>('note-text');
  text.value = '';
  text.placeholder = NOTE_EXAMPLE[kind];
  $('note-error').hidden = true;
  openSheet('note-sheet');
  text.focus();
}

function saveNote(): void {
  if (!session) return;
  const next = addNote(session, noteKind, $<HTMLTextAreaElement>('note-text').value, Date.now());
  if (!next) {
    const error = $('note-error');
    setText(error, session.notes.length >= NOTES_MAX ? `메모는 한 연습에 ${NOTES_MAX}개까지 남길 수 있어요.` : '한 글자 이상 적어 주세요.');
    error.hidden = false;
    return;
  }
  closeSheet('note-sheet');
  // Not a count: 되돌리기 never takes a note back, so it does not join the undo list.
  setSession(next, false);
  toast(`${NOTE_LABEL[noteKind]}을 남겼어요.`);
}

$('note-save').addEventListener('click', saveNote);

// ---------- Routines (v5) ----------

/** A routine in the picker: tapped, it starts; one made on the phone has a pencil beside it to change it. */
function routineItem(routine: Routine): HTMLElement {
  const mine = isMyRoutine(routine.id);
  const pick = h('button', { class: 'routine', type: 'button' },
    h('span', { class: 'routine-top' }, h('b', { class: 'name' }, routine.title),
      // A preset says its balls in its title; one made on the phone says them here.
      h('span', { class: 'meta' }, mine ? `${routineBalls(routine)}구 · ${routine.steps.length}단계` : `${routine.steps.length}단계`)),
    // Each step a piece that never breaks, its arrow leading it, so a wrapped line starts with → as the cue strip's do.
    h('span', { class: 'line' }, ...routine.steps.flatMap((step, i) => [...(i ? [' '] : []), h('span', {}, `${i ? '→ ' : ''}${clubName(step.club)} ${step.balls}`)])),
    routine.summary ? h('span', { class: 'summary' }, routine.summary) : null);
  pick.addEventListener('click', () => {
    closeSheet('routine-sheet');
    start(routine.steps[0].club, routine.id);
  });
  if (!mine) return h('li', {}, pick);
  const edit = h('button', { class: 'icon-btn', type: 'button', 'aria-haspopup': 'dialog', 'aria-label': `${routine.title} 고치기` }, icon('pencil', 'ctl'));
  edit.addEventListener('click', () => openRoutineEditor(routine.id));
  return h('li', { class: 'mine' }, pick, edit);
}

/** The picker's lists: the routines made on the phone, newest first, then the presets. */
function renderRoutines(): void {
  $('my-routines').hidden = myRoutines.length === 0;
  $('my-routine-list').replaceChildren(...myRoutines.map(routineItem));
  $('routine-list').replaceChildren(...ROUTINES.map(routineItem));
}

/** The routines as a treadmill offers its programs: each with its balls, its steps and what it is for. */
function openRoutines(): void {
  renderRoutines();
  openSheet('routine-sheet');
}

/**
 * Where a routine stands, over the cue: its title and step with 다음 단계, the club and the count it asks for with what
 * to work on, and its steps as a treadmill draws its program, each as long as its balls, the one under way filling.
 */
function routineStrip(s: Session): HTMLElement | null {
  const routine = s.routine ? findRoutine(s.routine.id) : null;
  if (!routine || !s.routine) return null;
  const at = s.routine.step;
  const step = routineStep(s);
  const bar = h('ol', { class: 'routine-bar', 'aria-hidden': 'true' }, ...routine.steps.map((x, i) => {
    const part = h('li', i < at ? { class: 'done' } : i === at ? { class: 'now' } : {});
    part.style.flexGrow = String(x.balls);
    if (i === at && step) {
      const fill = h('i', {});
      fill.style.width = `${Math.min(100, (step.balls / step.target) * 100)}%`;
      part.append(fill);
    }
    return part;
  }));
  const head = h('div', { class: 'routine-head' }, icon('routine', 'pill'), h('p', { class: 'title' }, routine.title),
    h('span', { class: 'tag' }, step ? `${step.index + 1}/${step.count}` : '끝'));
  if (step) {
    // The step's drill on its coach's or outlet's own video (v25), opened outside the app: nothing loads until it is
    // tapped, and the link sends no page address with it.
    const video = routine.steps[at]?.video;
    if (video) head.append(h('a', { class: 'btn small', id: 'step-video', href: video.url, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `영상 · ${video.by}` }, icon('video', 'pill'), '영상'));
    const next = h('button', { class: 'btn small', type: 'button', 'aria-haspopup': 'dialog' }, '다음 단계');
    next.addEventListener('click', openStep);
    head.append(next);
  }
  const line = step
    ? h('p', { class: 'routine-step' }, h('b', {}, `${clubName(step.club)} ${step.balls}/${step.target}구`), step.focus ? h('span', {}, step.focus) : null)
    : h('p', { class: 'routine-step' }, h('span', {}, '루틴을 다 쳤어요. 마치기로 오늘 연습을 저장하세요.'));
  // How to tell the step went right (v22), under what to work on; a short phone leaves it to the step's end.
  const check = step ? routine.steps[at]?.check : undefined;
  return h('section', { class: 'routine-now', id: 'routine-now', 'aria-label': '연습 루틴' }, head, line,
    check ? h('p', { class: 'routine-check' }, `확인 · ${check}`) : null, bar);
}

let stepKind: NoteKind = 'feel';

function setStepKind(kind: NoteKind): void {
  stepKind = kind;
  $('step-feel').setAttribute('aria-pressed', String(kind === 'feel'));
  $('step-fix').setAttribute('aria-pressed', String(kind === 'fix'));
  // A routine may give its own examples (v6: 로우포인트 asks where the club met the mat).
  const routine = session?.routine ? findRoutine(session.routine.id) : null;
  $<HTMLTextAreaElement>('step-text').placeholder = routine?.notes?.[kind] ?? NOTE_EXAMPLE[kind];
}

/** A step's end, at its number or by 다음 단계: a note on the club that ended, then the next club (after the last, 마치기). */
function openStep(): void {
  const s = session;
  const step = s ? routineStep(s) : null;
  const routine = s?.routine ? findRoutine(s.routine.id) : null;
  if (!s || !step || !routine) return;
  promptedStep = `${s.id}:${step.index}`;
  const name = clubName(step.club);
  const next = routine.steps[step.index + 1];
  setText($('step-title'), step.done ? `${name} ${step.balls}구 끝` : `${name} ${step.balls}/${step.target}구에서 넘어가기`);
  setText($('step-hint'), step.focus ? `이번 목표 · ${step.focus}` : '');
  $('step-hint').hidden = !step.focus;
  // How to tell it went right (v22), as the strip said it; a short phone's strip leaves it to here.
  const own = routine.steps[step.index];
  setText($('step-check'), own?.check ? `확인 · ${own.check}` : '');
  $('step-check').hidden = !own?.check;
  // The step read back (v22): its balls in a line and one hint, by its routine and how they went.
  const block = current(s);
  const review = reviewStep(routine, block.club === step.club ? block : null);
  setText($('step-review-line'), review.line);
  setText($('step-review-hint'), review.hint);
  $('step-review-hint').hidden = !review.hint;
  $('step-review').dataset.kind = review.kind;
  setText($('step-next'), next ? `다음 · ${clubName(next.club)} ${next.balls}구${next.focus ? `, ${next.focus}` : ''}` : '마지막 클럽이에요. 이어서 오늘 연습을 마쳐요.');
  // Why the next step is there (v22), under it.
  setText($('step-why'), next?.why ?? '');
  $('step-why').hidden = !next?.why;
  setText($('step-skip'), next ? '메모 없이 다음' : '메모 없이 마치기');
  setText($('step-save'), next ? '저장하고 다음' : '저장하고 마치기');
  $<HTMLTextAreaElement>('step-text').value = '';
  setStepKind('feel');
  $('step-error').hidden = true;
  openSheet('step-sheet');
}

/** After a change: a step that has just reached its number asks for its note, once; one taken back below it may again. */
function askStep(): void {
  const step = session ? routineStep(session) : null;
  const key = session && step ? `${session.id}:${step.index}` : '';
  if (!step?.done) {
    if (key && promptedStep === key) promptedStep = '';
    return;
  }
  if (promptedStep !== key && !document.querySelector('dialog[open]')) openStep();
}

/** Ends the step: the note when one was written, then the next club; after the last step, the finish sheet. */
function endStep(withNote: boolean): void {
  if (!session) return;
  let s = session;
  const text = $<HTMLTextAreaElement>('step-text').value;
  const noted = withNote && text.trim() !== '';
  if (noted) {
    const next = addNote(s, stepKind, text, Date.now());
    if (!next) {
      setText($('step-error'), `메모는 한 연습에 ${NOTES_MAX}개까지 남길 수 있어요. 메모 없이 넘어가 주세요.`);
      $('step-error').hidden = false;
      return;
    }
    s = next;
  }
  closeSheet('step-sheet');
  // Moving on is undone as a club change is: 되돌리기 brings back the step and its club, and the note stays (v3).
  const moved = nextStep(s);
  setSession(moved);
  if (!routineStep(moved)) openFinish();
  else if (noted) toast(`${NOTE_LABEL[stepKind]}을 남겼어요.`);
}

$('step-feel').addEventListener('click', () => setStepKind('feel'));
$('step-fix').addEventListener('click', () => setStepKind('fix'));
$('step-save').addEventListener('click', () => endStep(true));
$('step-skip').addEventListener('click', () => endStep(false));

// ---------- The virtual nine holes (v10) ----------

/**
 * The round over the range: the hole and its par, the shot with its club and aim, how the shots have gone, and the lap as
 * a bar of holes, each as long as its shots. Once the lap is over it says so and offers another.
 */
function roundStrip(s: Session): HTMLElement | null {
  const round = s.round;
  if (!round) return null;
  const shot = roundShot(s);
  const t = round.tally;
  const bar = h('ol', { class: 'routine-bar', 'aria-hidden': 'true' }, ...round.order.map((index, i) => {
    const part = h('li', i < round.hole ? { class: 'done' } : i === round.hole ? { class: 'now' } : {});
    part.style.flexGrow = String(NINE[index].shots.length);
    if (i === round.hole) {
      const fill = h('i', {});
      fill.style.width = `${(round.shot / NINE[index].shots.length) * 100}%`;
      part.append(fill);
    }
    return part;
  }));
  const shots = OUTCOMES.reduce((sum, k) => sum + t[k], 0);
  const head = h('div', { class: 'routine-head' }, icon('flag', 'pill'),
    h('p', { class: 'title' }, shot ? `실전 9홀 · ${shot.holeNo}번 홀 파${shot.hole.par}` : `실전 9홀 끝${round.laps > 1 ? ` · ${round.laps}바퀴` : ''}`),
    h('span', { class: 'tag' }, shot ? `샷 ${shot.shotNo}/${shot.hole.shots.length}` : `${shots}샷`));
  if (!shot) {
    const again = h('button', { class: 'btn small', type: 'button' }, '한 바퀴 더');
    again.addEventListener('click', () => {
      if (session) setSession(nextLap(session, shuffle(NINE.length, Math.random)), false);
    });
    head.append(again);
  }
  return h('section', { class: 'routine-now', id: 'round-now', 'aria-label': '실전 9홀' }, head,
    shot ? h('p', { class: 'routine-step' }, h('b', {}, clubName(shot.club)), h('span', {}, shot.shot.aim)) : null,
    h('p', { class: 'round-tally' }, `가운데 ${t.center} · 왼쪽 ${t.left} · 오른쪽 ${t.right} · 실수 ${t.fat + t.top + t.shank}`),
    bar);
}

/** The row the next ball goes on, marked 지금: in the round its club's row since the round began, else the row in hand. */
function handRow(s: Session): number {
  const shot = roundShot(s);
  if (!shot || !s.round) return s.blocks.length - 1;
  for (let i = s.blocks.length - 1; i >= s.round.from; i--) if (s.blocks[i].club === shot.club && s.blocks[i].balls > 0) return i;
  return -1;
}

// ---------- Mishit patterns (v12) ----------

/** Hints closed on this page: the row and the mishit, with how many there were when closed. */
const closedHints = new Map<string, number>();

/**
 * A mishit piling up on the row in hand: the club, the mishit and its count, what usually causes it and what to try,
 * and 닫기. Closed, it comes back once 3 more of the same mishit come on the row.
 */
function hintCard(s: Session): HTMLElement | null {
  const row = handRow(s);
  const block = s.blocks[row];
  const hint = block ? missHint(block) : null;
  if (!block || !hint) return null;
  const key = `${s.id}:${row}:${hint.miss}`;
  if (!showsAgain(hint, closedHints.get(key))) return null;
  const close = h('button', { class: 'btn small', type: 'button' }, '닫기');
  close.addEventListener('click', () => {
    closedHints.set(key, hint.count);
    render();
  });
  return h('section', { class: 'routine-now', id: 'hint-now', 'aria-label': '실수 패턴' },
    h('div', { class: 'routine-head' }, icon('cue', 'pill'), h('p', { class: 'title' }, `${clubName(block.club)} ${MISS_LABEL[hint.miss]} ${hint.count}/${hint.of}구`), close),
    h('p', { class: 'hint-text' }, HINT_TEXT[hint.miss]));
}

// ---------- The tempo sound (v11) ----------

/** The tempo being set in the sheet; the one last started is kept with the settings. */
let tempoDraft: Tempo = DEFAULT_TEMPO;

/** 템포 beside the notes' buttons: the tempo sheet. */
function tempoButton(): HTMLButtonElement {
  const button = h('button', { class: 'btn map', type: 'button', id: 'tempo-open', 'aria-haspopup': 'dialog' }, icon('tempo', 'ctl'), '템포');
  button.addEventListener('click', openTempo);
  return button;
}

function renderTempoSheet(): void {
  // The preview starts its swing over at the tempo as now set (v24).
  previewFrom = performance.now();
  runMeters();
  for (const ratio of [3, 2] as const) $(`tempo-${ratio}`).setAttribute('aria-pressed', String(tempoDraft.ratio === ratio));
  for (const pace of PACES) $(`tempo-${pace}`).setAttribute('aria-pressed', String(tempoDraft.pace === pace));
  for (const every of EVERY) $(`tempo-every-${every}`).setAttribute('aria-pressed', String(tempoDraft.every === every));
  setText($('tempo-detail'), tempoSeconds(tempoDraft));
  // While it sounds, 멈추기 takes 닫기's place, and 시작 starts it again as set.
  $('tempo-stop').hidden = !tempoPlaying();
  $('tempo-close').hidden = tempoPlaying();
}

function openTempo(): void {
  tempoDraft = prefs.tempo ?? DEFAULT_TEMPO;
  renderTempoSheet();
  openSheet('tempo-sheet');
}

for (const ratio of [3, 2] as const) {
  $(`tempo-${ratio}`).addEventListener('click', () => {
    tempoDraft = { ...tempoDraft, ratio };
    renderTempoSheet();
  });
}
for (const pace of PACES) {
  $(`tempo-${pace}`).addEventListener('click', () => {
    tempoDraft = { ...tempoDraft, pace };
    renderTempoSheet();
  });
}
for (const every of EVERY) {
  $(`tempo-every-${every}`).addEventListener('click', () => {
    tempoDraft = { ...tempoDraft, every };
    renderTempoSheet();
  });
}
$('tempo-start').addEventListener('click', () => {
  prefs = { ...prefs, tempo: tempoDraft };
  save(KEYS.prefs, prefs);
  if (!playTempo(tempoDraft)) {
    toast('이 브라우저에서는 소리를 낼 수 없어요.');
    return;
  }
  closeSheet('tempo-sheet');
  render();
  // Its display stands above 템포, where a small phone may have scrolled past it (v24): bring it into view, clear of the plate.
  document.getElementById('tempo-now')?.scrollIntoView({ block: 'nearest' });
});
$('tempo-stop').addEventListener('click', () => {
  stopTempo();
  closeSheet('tempo-sheet');
  render();
});

/** The tempo over the range while it repeats: what it is, the swing in seconds, and 멈추기. */
function tempoStrip(): HTMLElement | null {
  if (!tempoPlaying()) return null;
  const tempo = prefs.tempo ?? DEFAULT_TEMPO;
  const stop = h('button', { class: 'btn small', type: 'button' }, '멈추기');
  stop.addEventListener('click', () => {
    stopTempo();
    render();
  });
  // The swing on a display of its own (v24), in place of its seconds in words.
  const meter = meterParts(h('div', { class: 'meter', id: 'tempo-meter', 'aria-hidden': 'true' }), true);
  runMeters();
  return h('section', { class: 'routine-now', id: 'tempo-now', 'aria-label': '템포 소리' },
    h('div', { class: 'routine-head' }, icon('tempo', 'pill'), h('p', { class: 'title' }, `템포 ${tempoLabel(tempo)}`), stop),
    meter);
}

// ---------- The tempo on its display (v24) ----------

const SVG_NS = 'http://www.w3.org/2000/svg';
/** When the sheet's preview began its swing, on the page's clock, and the frame the displays wait for. */
let previewFrom = 0;
let meterRequest = 0;

/**
 * Fills a tempo display: a bar of LED cells, the ball at its left end and the top at its right, and with `count` the
 * display's digits for the seconds to the next swing. The cells take the count's segment classes (on, off, and dim for
 * the trail), so they light and glow as the count does.
 */
function meterParts(host: HTMLElement, count: boolean): HTMLElement {
  const bar = document.createElementNS(SVG_NS, 'svg');
  bar.setAttribute('viewBox', `0 0 ${METER_CELLS * 10} 14`);
  bar.setAttribute('preserveAspectRatio', 'none');
  for (let i = 0; i < METER_CELLS; i++) {
    const cell = document.createElementNS(SVG_NS, 'rect');
    for (const [name, value] of [['x', i * 10 + 1], ['y', 0], ['width', 8], ['height', 14], ['data-i', i]] as const) cell.setAttribute(name, String(value));
    cell.setAttribute('class', 'off');
    bar.append(cell);
  }
  host.replaceChildren(
    h('div', { class: 'meter-bar led' }, bar),
    ...(count ? [h('div', { class: 'meter-count led' }), h('p', { class: 'meter-next' }, '다음')] : []),
    h('p', { class: 'meter-ends' }, h('span', {}, '공'), h('span', {}, '탑')));
  return host;
}

/** One frame on a display: its phase for the page's checks, each cell lit, dim or out, and the seconds to the next swing. */
function paintMeter(host: Element, shown: MeterFrame, next: number | null): void {
  host.setAttribute('data-phase', shown.phase);
  const cells = host.querySelectorAll('.meter-bar rect');
  shown.cells.forEach((state, i) => {
    if (cells[i] && cells[i].getAttribute('class') !== state) cells[i].setAttribute('class', state);
  });
  const digits = host.querySelector('.meter-count');
  if (digits && next !== null) drawLed(digits, ledText(next, 2));
}

/**
 * Moves the tempo's displays each frame while one is in view: the strip's with the swings it sounds, the sheet's with a
 * silent swing and a rest of its own. The time is the page's clock read each frame; with motion reduced the ends blink.
 */
function runMeters(): void {
  if (meterRequest) return;
  const step = () => {
    meterRequest = 0;
    const now = performance.now();
    const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    let shown = false;
    const strip = document.getElementById('tempo-meter');
    if (strip && strip.getClientRects().length && tempoPlaying()) {
      const tempo = prefs.tempo ?? DEFAULT_TEMPO;
      const t = (now - swungAt()) / 1000;
      paintMeter(strip, meterFrame(tempo, t, motion), nextSwing(tempo, t));
      shown = true;
    }
    if ($<HTMLDialogElement>('tempo-sheet').open) {
      paintMeter($('tempo-preview'), meterFrame(tempoDraft, previewTime(tempoDraft, (now - previewFrom) / 1000), motion), null);
      shown = true;
    }
    if (shown) meterRequest = requestAnimationFrame(step);
  };
  meterRequest = requestAnimationFrame(step);
}

meterParts($('tempo-preview'), false);

// ---------- A goal for the session (v9) ----------

/** The session's goal over the range: what it is, where it stands, and a bar filled to now with the target marked. */
function goalStrip(s: Session): HTMLElement | null {
  if (!s.goal) return null;
  const result = goalResult(s.blocks, s.goal);
  const change = h('button', { class: 'btn small', type: 'button', 'aria-haspopup': 'dialog' }, '바꾸기');
  change.addEventListener('click', openGoal);
  const fill = h('i', {});
  fill.style.width = `${result.value ?? 0}%`;
  const mark = h('b', {});
  mark.style.left = `${s.goal.target}%`;
  return h('section', { class: 'goal-now', id: 'goal-now', 'aria-label': '오늘의 목표' },
    h('div', { class: 'goal-head' }, icon('center', 'pill'), h('p', { class: 'title' }, goalLabel(s.goal)),
      h('span', { class: 'tag' }, result.met === null ? '기록 전' : result.met ? '달성' : '아직'), change),
    h('p', { class: 'goal-line' }, h('b', {}, result.value === null ? '―' : `${result.value}%`),
      h('span', {}, `${s.goal.kind === 'miss' ? '실수' : '가운데'} ${result.count} / ${result.of}구`)),
    h('span', { class: 'goal-bar', 'aria-hidden': 'true' }, fill, mark));
}

/** 목표 beside the notes' buttons: the goal sheet, to set the day's one goal or change it. */
function goalButton(): HTMLButtonElement {
  const button = h('button', { class: 'btn map', type: 'button', id: 'goal-open', 'aria-haspopup': 'dialog' }, icon('center', 'ctl'), '목표');
  button.addEventListener('click', openGoal);
  return button;
}

let goalKind: GoalKind = 'miss';

function setGoalKind(kind: GoalKind): void {
  goalKind = kind;
  $('goal-miss').setAttribute('aria-pressed', String(kind === 'miss'));
  $('goal-center').setAttribute('aria-pressed', String(kind === 'center'));
  setText($('goal-target-label'), kind === 'miss' ? '실수 비율, 이 % 이하로' : '가운데 비율, 이 % 이상으로');
  $<HTMLInputElement>('goal-target').value = kind === 'miss' ? '10' : '50';
}

function setGoalClub(club: ClubId | ''): void {
  const button = $('goal-club');
  button.dataset.club = club;
  setText(button.querySelector('span')!, club ? clubName(club) : '모든 클럽');
  button.setAttribute('aria-label', `목표의 클럽 ${club ? clubName(club) : '모든 클럽'}, 바꾸기`);
}

function openGoal(): void {
  if (!session) return;
  const goal = session.goal;
  setGoalKind(goal?.kind ?? 'miss');
  if (goal) $<HTMLInputElement>('goal-target').value = String(goal.target);
  setGoalClub(goal ? goal.club : inHand(session));
  $('goal-clear').hidden = !goal;
  $('goal-error').hidden = true;
  openSheet('goal-sheet');
}

$('goal-miss').addEventListener('click', () => setGoalKind('miss'));
$('goal-center').addEventListener('click', () => setGoalKind('center'));
$('goal-club').addEventListener('click', async () => {
  const club = await pickClub('목표의 클럽', '이 클럽의 공만 셉니다. 모든 클럽을 고르면 오늘 친 공을 다 셉니다.', pickerClub('goal-club'), true, '모든 클럽');
  if (club !== null) setGoalClub(club);
});
$('goal-save').addEventListener('click', () => {
  if (!session) return;
  const typed = $<HTMLInputElement>('goal-target').value.trim();
  if (!/^\d{1,3}$/.test(typed) || Number(typed) > 100) {
    setText($('goal-error'), '0부터 100 사이의 숫자로 적어 주세요.');
    $('goal-error').hidden = false;
    return;
  }
  closeSheet('goal-sheet');
  // Not a count: 되돌리기 never takes a goal back, so setting one does not join the undo list.
  setSession(setGoal(session, { kind: goalKind, club: pickerClub('goal-club'), target: Number(typed) }), false);
  toast('오늘의 목표를 정했어요.');
});
$('goal-clear').addEventListener('click', () => {
  if (!session) return;
  closeSheet('goal-sheet');
  setSession(setGoal(session, null), false);
  toast('목표를 지웠어요.');
});

// ---------- Each club's trend on 지난 연습 (v9) ----------

/** Which rate the trend card shows: mishits per ball, or the middle's share of the checked balls. */
let trendMetric: TrendMetric = 'miss';

/** Each club's rate over its last sessions: a bar a session, oldest first, and where it went from and to. */
function trendCard(): HTMLElement {
  const trends = clubTrends(history, trendMetric);
  const toggle = h('div', { class: 'kind', role: 'group', 'aria-label': '추이 기준' }, ...(['miss', 'center'] as const).map((metric) => {
    const button = h('button', { class: 'btn', type: 'button', 'aria-pressed': String(metric === trendMetric) }, metric === 'miss' ? '실수' : '가운데');
    button.addEventListener('click', () => {
      trendMetric = metric;
      renderHistory();
    });
    return button;
  }));
  const rows = trends.slice(0, 8).map((trend) => {
    // A row to its own highest value (10% at least), so a fall from 23% to 5% reads as one; the numbers say the rates.
    const top = Math.max(10, ...trend.points.map((point) => point.value));
    const bars = h('span', { class: 'spark', 'aria-hidden': 'true' }, ...trend.points.map((point) => {
      const bar = h('i', {});
      bar.style.height = `${Math.max(6, (point.value / top) * 100)}%`;
      return bar;
    }));
    const first = trend.points[0].value;
    const last = trend.points[trend.points.length - 1].value;
    return h('li', {}, h('span', { class: 'name' }, clubName(trend.club)), bars, h('b', {}, `${first}% → ${last}%`));
  });
  return h('section', { class: 'card', id: 'trend', 'aria-labelledby': 'trend-title' },
    h('h2', { class: 'label', id: 'trend-title' }, '클럽별 추이'),
    toggle,
    h('p', { class: 'hint' }, trendMetric === 'miss' ? '뒤땅·탑볼·생크가 친 공에서 차지한 비율, 낮을수록 좋아요. 연습 한 번이 막대 하나예요.' : '방향을 누른 공 중 가운데 비율, 높을수록 좋아요. 연습 한 번이 막대 하나예요.'),
    rows.length ? h('ol', { class: 'trends', id: 'trend-list' }, ...rows) : h('p', { class: 'hint', id: 'trend-empty' }, '같은 클럽을 두 번 이상 연습하면 추이가 보여요.'));
}

// ---------- Routines made on the phone (v8) ----------

/** The routine in the editor (null for a new one) and its steps as typed. */
let editingRoutine: string | null = null;
let drafts: StepDraft[] = [];

function openRoutineEditor(id: string | null): void {
  editingRoutine = id;
  const routine = id ? myRoutines.find((r) => r.id === id) ?? null : null;
  setText($('routine-edit-title'), routine ? '루틴 고치기' : '내 루틴 만들기');
  $<HTMLInputElement>('r-title').value = routine?.title ?? '';
  drafts = routine ? routine.steps.map((step) => ({ club: step.club, balls: String(step.balls), focus: step.focus })) : [{ club: '7i', balls: '20', focus: '' }];
  $('r-delete').hidden = !routine;
  $('r-error').hidden = true;
  renderDrafts();
  openSheet('routine-edit-sheet');
}

/**
 * The steps being made, a row each: its number, its club (picked on the club sheet), its balls and a way to take it
 * away, and under them what to work on.
 */
function renderDrafts(): void {
  $('r-steps').replaceChildren(...drafts.map((draft, i) => {
    const n = i + 1;
    const club = h('button', { class: 'btn pick', type: 'button', 'aria-haspopup': 'dialog', 'aria-label': `${n}단계 클럽 ${clubName(draft.club)}, 바꾸기` }, h('span', {}, clubName(draft.club)), icon('chevron-down', 'pill'));
    club.addEventListener('click', async () => {
      const chosen = await pickClub(`${n}단계 클럽`, '이 단계에서 칠 클럽을 골라요.', draft.club, false);
      if (chosen) {
        drafts[i] = { ...drafts[i], club: chosen };
        renderDrafts();
      }
    });
    const balls = h('input', { type: 'number', inputmode: 'numeric', min: '1', max: String(STEP_BALLS_MAX), step: '1', enterkeyhint: 'done', value: draft.balls, 'aria-label': `${n}단계 공 수` });
    balls.addEventListener('input', () => {
      drafts[i] = { ...drafts[i], balls: balls.value };
      renderTotal();
    });
    const remove = h('button', { class: 'icon-btn', type: 'button', 'aria-label': `${n}단계 지우기` }, icon('trash', 'ctl'));
    remove.disabled = drafts.length === 1;
    remove.addEventListener('click', () => {
      drafts.splice(i, 1);
      renderDrafts();
    });
    const focus = h('input', { class: 'focus', type: 'text', maxlength: String(FOCUS_MAX), autocomplete: 'off', enterkeyhint: 'done', placeholder: '할 것 (비워 두어도 돼요)', value: draft.focus, 'aria-label': `${n}단계 할 것` });
    focus.addEventListener('input', () => {
      drafts[i] = { ...drafts[i], focus: focus.value };
    });
    return h('li', { class: 'step-edit' },
      h('div', { class: 'step-edit-top' }, h('b', { class: 'n' }, String(n)), club, h('label', { class: 'balls' }, balls, h('span', {}, '구')), remove),
      focus);
  }));
  $<HTMLButtonElement>('r-add-step').disabled = drafts.length >= STEPS_MAX;
  renderTotal();
}

function renderTotal(): void {
  const balls = drafts.reduce((sum, draft) => sum + (Number(draft.balls) || 0), 0);
  setText($('r-total'), `${drafts.length}단계 · 모두 ${balls}구`);
}

function routineError(text: string): void {
  const error = $('r-error');
  setText(error, text);
  error.hidden = false;
}

$('routine-new').addEventListener('click', () => openRoutineEditor(null));

$('r-add-step').addEventListener('click', () => {
  if (drafts.length >= STEPS_MAX) return;
  // A new step starts as the one before it, its club and balls to change.
  const last = drafts[drafts.length - 1];
  drafts.push({ club: last?.club ?? '7i', balls: last?.balls ?? '20', focus: '' });
  renderDrafts();
  $('r-steps').lastElementChild?.scrollIntoView({ block: 'nearest' });
});

$('r-save').addEventListener('click', () => {
  if (!editingRoutine && myRoutines.length >= MY_ROUTINES_MAX) return routineError(`내 루틴은 ${MY_ROUTINES_MAX}개까지 둘 수 있어요. 안 쓰는 루틴을 지워 주세요.`);
  const built = buildRoutine(editingRoutine ?? `my-${newId()}`, $<HTMLInputElement>('r-title').value, drafts);
  if (!built.ok) return routineError(built.error);
  const made = built.routine;
  myRoutines = editingRoutine ? myRoutines.map((r) => (r.id === editingRoutine ? made : r)) : [made, ...myRoutines];
  setMyRoutines(myRoutines);
  save(KEYS.routines, myRoutines);
  closeSheet('routine-edit-sheet');
  renderRoutines();
  render();
  toast('내 루틴을 저장했어요.');
});

$('r-delete').addEventListener('click', () => {
  const routine = myRoutines.find((r) => r.id === editingRoutine);
  if (!routine || !window.confirm(`'${routine.title}' 루틴을 지울까요?`)) return;
  myRoutines = myRoutines.filter((r) => r.id !== routine.id);
  setMyRoutines(myRoutines);
  save(KEYS.routines, myRoutines);
  closeSheet('routine-edit-sheet');
  renderRoutines();
  render();
  toast('루틴을 지웠어요.');
});

$('club-btn').addEventListener('click', async () => {
  if (!session) return;
  // In the round (v10) the club picked plays this shot only; otherwise the club in hand changes.
  const shot = roundShot(session);
  if (shot) {
    const club = await pickClub('이번 샷 클럽', '이 샷만 고른 클럽으로 쳐요. 다음 샷은 코스대로예요.', shot.club, false);
    if (club && session) setSession(setShotClub(session, club), false);
    return;
  }
  const club = await pickClub('클럽 바꾸기', '친 공은 그대로 두고, 고른 클럽으로 새 줄을 시작해요.', current(session).club, false);
  if (club && session) setSession(switchClub(session, club));
});

function countError(text: string): void {
  const hint = $('count-hint');
  setText(hint, text);
  hint.classList.add('error');
}

$('count-btn').addEventListener('click', () => {
  // The round's shot (v10) is a distance, not a count to change.
  if (!session || roundShot(session)) return;
  const block = current(session);
  setText($('count-label'), `${clubName(block.club)} 공 수`);
  const hint = $('count-hint');
  hint.classList.remove('error');
  setText(hint, floorText(block) ?? '0부터 999까지 적을 수 있어요.');
  const input = $<HTMLInputElement>('count-input');
  input.value = String(block.balls);
  openSheet('count-sheet');
  input.select();
});

function saveCount(): void {
  if (!session) return;
  const text = $<HTMLInputElement>('count-input').value.trim();
  const block = current(session);
  const tagged = block.left + block.center + block.right + block.fat + block.top + block.shank;
  if (!/^\d{1,3}$/.test(text)) return countError('0부터 999 사이의 숫자로 적어 주세요.');
  if (Number(text) < tagged) return countError(floorText(block)!);
  closeSheet('count-sheet');
  setSession(setBalls(session, Number(text), Date.now()));
}
$('count-save').addEventListener('click', saveCount);
$('count-input').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    saveCount();
  }
});

// ---------- Finishing ----------

const NOTE_FIELDS = { 'f-feel': 'feel', 'f-stuck': 'stuck', 'f-next': 'next', 'f-cue': 'cue' } as const;

function openFinish(): void {
  if (!session) return;
  const s = session;
  setText($('finish-summary'), together(ballsLabel(s)) || '아직 친 공이 없어요.');
  // The day's goal and where it ended (v9).
  const goalLine = $('finish-goal');
  goalLine.hidden = !s.goal;
  if (s.goal) setText(goalLine, `오늘의 목표 · ${goalLabel(s.goal)} → ${goalOutcome(goalResult(s.blocks, s.goal))}`);
  // The virtual holes played (v10).
  const played9 = roundLine(s.round);
  $('finish-round').hidden = !played9;
  if (played9) setText($('finish-round'), played9);
  // A routine read back (v22): a line a step, then the step that went best and the one to look at next time.
  const routine = s.routine ? findRoutine(s.routine.id) : null;
  const read = routine && s.routine ? summarizeRoutine(routine, s.blocks, s.routine.step) : null;
  $('f-routine-row').hidden = !routine || !read || read.rows.length === 0;
  if (routine && read) {
    setText($('f-routine-title'), `루틴 · ${routine.title}`);
    $('f-routine').replaceChildren(...read.rows.map((row) => h('li', {}, row)));
    setText($('f-routine-best'), read.best ?? '');
    $('f-routine-best').hidden = !read.best;
    setText($('f-routine-work'), read.work ?? '');
    $('f-routine-work').hidden = !read.work;
  }
  // What was written while practising, to look at while writing how it went (v3).
  $('f-notes').replaceChildren(...s.notes.map((note) => noteRow(note, false)));
  $('f-notes-row').hidden = s.notes.length === 0;
  $<HTMLInputElement>('f-start').value = clock(s.startedAt);
  $<HTMLInputElement>('f-end').value = clock(s.lastBallAt ?? Date.now());
  $<HTMLInputElement>('f-place').value = s.place;
  for (const [id, key] of Object.entries(NOTE_FIELDS)) $<HTMLTextAreaElement>(id).value = s[key];
  setPicker('f-keep-club', current(s).club, '큐의 클럽');
  $<HTMLInputElement>('f-keep').checked = true;
  $('finish-error').hidden = true;
  updateKeepRow();
  openSheet('finish-sheet');
}

function updateKeepRow(): void {
  $('f-keep-row').hidden = $<HTMLTextAreaElement>('f-cue').value.trim() === '';
}

// What is typed into the finish sheet is kept on the open session as it is typed, so closing the sheet loses nothing.
for (const [id, key] of Object.entries(NOTE_FIELDS)) {
  $(id).addEventListener('input', () => {
    if (!session) return;
    session = { ...session, [key]: $<HTMLTextAreaElement>(id).value };
    save(KEYS.session, session);
    if (key === 'cue') updateKeepRow();
  });
}

/** A time typed for the session's day, or the fallback when the field is empty. */
function onDay(date: string, time: string, fallback: number): number {
  const match = /^(\d{2}):(\d{2})/.exec(time);
  if (!match) return fallback;
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d, Number(match[1]), Number(match[2])).getTime();
}

function finishError(text: string): void {
  const el = $('finish-error');
  setText(el, text);
  el.hidden = false;
}

function finish(): void {
  if (!session) return;
  const s = session;
  if (played(s).length === 0) return finishError('친 공이 없어 저장할 수 없어요. 기록 없이 끝내려면 버리기를 누르세요.');
  const startedAt = onDay(s.date, $<HTMLInputElement>('f-start').value, s.startedAt);
  const endedAt = onDay(s.date, $<HTMLInputElement>('f-end').value, s.lastBallAt ?? Date.now());
  if (endedAt < startedAt) return finishError('끝 시각이 시작보다 빨라요.');
  const done: Session = {
    ...s,
    place: clean($<HTMLInputElement>('f-place').value, PLACE_MAX) || DEFAULT_PLACE,
    startedAt,
    endedAt,
    blocks: played(s),
    feel: cleanNote($<HTMLTextAreaElement>('f-feel').value),
    stuck: cleanNote($<HTMLTextAreaElement>('f-stuck').value),
    next: cleanNote($<HTMLTextAreaElement>('f-next').value),
    cue: cleanNote($<HTMLTextAreaElement>('f-cue').value),
  };
  const nextHistory = [done, ...history.filter((x) => x.id !== done.id)].sort((a, b) => b.startedAt - a.startedAt);
  if (store.available && !store.write(KEYS.history, nextHistory)) {
    return finishError('저장하지 못했어요. 저장 공간을 확인하거나 메뉴에서 백업 파일을 저장하세요.');
  }
  history = nextHistory;
  if (done.cue && $<HTMLInputElement>('f-keep').checked && cues.length < CUES_MAX) {
    const steps = splitSteps(done.cue);
    const club = pickerClub('f-keep-club');
    if (steps.length) {
      cues = [{ id: newId(), title: `${club ? clubName(club) : '공통'} 큐`.slice(0, TITLE_MAX), steps, club, pinned: !club && !cues.some((c) => c.pinned), date: done.date }, ...cues];
      save(KEYS.cues, cues);
    }
  }
  if (done.place !== prefs.place) {
    prefs = { ...prefs, place: done.place };
    save(KEYS.prefs, prefs);
  }
  undo = [];
  session = null;
  save(KEYS.session, null);
  closeSheet('finish-sheet');
  render();
  // v23: the sheet that opens on the practice asks for a backup file at its top: at the first practice kept, five on
  // from the last backup, or thirty days on.
  keepAsk = shouldAskBackup(history.length, backupMark(), localDate(new Date()));
  openDetail(done.id);
  toast('연습을 저장했어요.');
}

$('finish-btn').addEventListener('click', openFinish);
$('finish-save').addEventListener('click', finish);
$('discard-btn').addEventListener('click', () => {
  if (!session) return;
  const balls = totals(session.blocks).balls;
  if (balls > 0 && !window.confirm(`공 ${balls}개 기록을 지우고 이 연습을 버릴까요? 되돌릴 수 없어요.`)) return;
  undo = [];
  session = null;
  save(KEYS.session, null);
  closeSheet('finish-sheet');
  render();
  toast('연습을 버렸어요.');
});

// ---------- A past session ----------

function openDetail(id: string): void {
  const s = history.find((x) => x.id === id);
  if (!s) return;
  detailId = id;
  setText($('detail-title'), `${shortDate(s.date)} 연습`);
  const facts: [string, string][] = [
    ['장소 · 시간', `${s.place} · ${timeLabel(s)}`],
    ['오늘의 목표', s.goal ? `${goalLabel(s.goal)} → ${goalOutcome(goalResult(s.blocks, s.goal))}` : ''],
    ['실전', roundLine(s.round)?.replace(/^실전 /, '') ?? ''],
    ['몸의 느낌', s.feel],
    ['막힌 것', s.stuck],
    ['다음 연습', s.next],
    ['오늘 찾은 큐', s.cue],
    ['연습 중 메모', s.notes.map((note) => `${NOTE_LABEL[note.kind]}(${clubName(note.club)} · ${clock(note.at)}) ${note.text.replace(/\n/g, ' / ')}`).join('\n')],
  ];
  $('detail-facts').replaceChildren(...facts.filter(([, value]) => value).map(([name, value]) => h('div', {}, h('dt', {}, name), h('dd', {}, value))));
  $('detail-blocks').replaceChildren(...s.blocks.map((block) => blockRow(block, false)));
  $<HTMLTextAreaElement>('detail-export').value = exportText(s);
  $('share-btn').hidden = typeof navigator.share !== 'function';
  renderKeep();
  openSheet('detail-sheet');
}

/** The ask for a backup file at the top of the past-session sheet (v23), as the practice was saved, then how to restore. */
function renderKeep(): void {
  const ask = keepAsk;
  const card = $('keep-card');
  card.hidden = ask === null;
  if (ask === null) return;
  const saved = ask === 'saved';
  setText($('keep-title'), saved ? '백업 파일을 저장했어요' : '백업 파일을 저장해 두세요');
  setText($('keep-text'), ask === 'saved' ? '새 폰에서는 메뉴의 불러오기로 이 파일을 열면 돼요.' : nudgeText(ask, history.length, backupMark(), localDate(new Date())));
  // The file's keys under the words; 나중에, then 알겠어요, by the title.
  $('keep-keys').hidden = saved;
  $('keep-share').hidden = !canShareFiles();
  setText($('keep-later'), saved ? '알겠어요' : '나중에');
}

/** The file is out: the card says how to bring it back, its keys gone but the one that puts it away. */
function keptFile(): void {
  keepAsk = 'saved';
  renderKeep();
  $('keep-later').focus();
}

$('keep-save').addEventListener('click', () => {
  saveBackupFile(false);
  keptFile();
});
$('keep-share').addEventListener('click', async () => {
  if (await shareBackupFile()) keptFile();
});
$('keep-later').addEventListener('click', () => {
  keepAsk = null;
  renderKeep();
  // The sheet keeps the focus as the card goes.
  $('detail-sheet').focus();
});
$('detail-sheet').addEventListener('close', () => { keepAsk = null; });

$('copy-btn').addEventListener('click', async () => {
  const area = $<HTMLTextAreaElement>('detail-export');
  try {
    await navigator.clipboard.writeText(area.value);
    toast('복사했어요. 골프 일지 표에 붙여 넣으세요.');
  } catch {
    area.focus();
    area.select();
    toast('복사하지 못했어요. 선택된 글을 길게 눌러 복사하세요.');
  }
});

$('share-btn').addEventListener('click', async () => {
  try {
    await navigator.share({ text: $<HTMLTextAreaElement>('detail-export').value });
  } catch (error) {
    if ((error as DOMException).name !== 'AbortError') toast('공유하지 못했어요. 일지용 복사를 써 보세요.');
  }
});

$('delete-btn').addEventListener('click', () => {
  const s = history.find((x) => x.id === detailId);
  if (!s || !window.confirm(`${shortDate(s.date)} 연습을 지울까요? 되돌릴 수 없어요.`)) return;
  history = history.filter((x) => x.id !== s.id);
  save(KEYS.history, history);
  closeSheet('detail-sheet');
  render();
  toast('연습을 지웠어요.');
});

// ---------- Swing cues ----------

function openCue(id: string | null): void {
  editingCue = id;
  const cue = id ? cues.find((c) => c.id === id) ?? null : null;
  setText($('cue-sheet-title'), cue ? '스윙 큐 고치기' : '스윙 큐 추가');
  $<HTMLInputElement>('c-title').value = cue?.title ?? '';
  setPicker('c-club', cue ? cue.club : session ? current(session).club : '', '큐의 클럽');
  $<HTMLTextAreaElement>('c-steps').value = cue ? cue.steps.join('\n') : '';
  $('cue-error').hidden = true;
  openSheet('cue-sheet');
}

$('cue-save').addEventListener('click', () => {
  const steps = splitSteps($<HTMLTextAreaElement>('c-steps').value);
  const error = $('cue-error');
  if (steps.length === 0) {
    setText(error, '단계를 한 줄 이상 적어 주세요.');
    error.hidden = false;
    return;
  }
  if (!editingCue && cues.length >= CUES_MAX) {
    setText(error, `스윙 큐는 ${CUES_MAX}개까지 둘 수 있어요. 안 쓰는 큐를 지워 주세요.`);
    error.hidden = false;
    return;
  }
  const club = pickerClub('c-club');
  const title = clean($<HTMLInputElement>('c-title').value, TITLE_MAX) || `${club ? clubName(club) : '공통'} 큐`;
  cues = editingCue
    ? cues.map((c) => (c.id === editingCue ? { ...c, title, steps, club } : c))
    : [{ id: newId(), title, steps, club, pinned: !club && !cues.some((c) => c.pinned), date: localDate(new Date()) }, ...cues];
  save(KEYS.cues, cues);
  closeSheet('cue-sheet');
  render();
  toast('스윙 큐를 저장했어요.');
});

// ---------- Menu: backup and about ----------

const backupData = (): BackupData => ({ history, cues, routines: myRoutines });

function canShareFiles(): boolean {
  try {
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [new File(['{}'], 'range-note-backup.json', { type: BACKUP_TYPE })] });
  } catch {
    return false;
  }
}

/** The last backup as the prefs keep it: its date, and the practices kept then (null for one before v23). */
const backupMark = (): BackupMark | null => (prefs.backedUpAt ? { at: prefs.backedUpAt, count: prefs.backedUpCount ?? null } : null);

function renderMenu(): void {
  setText($('version'), VERSION_LABEL);
  // Where the records live is said once, under 앱 정보; here only the backup: since v23 how long ago and how many
  // practices since, a warning while practices are on the phone alone or the backup is due again.
  const line = backupLine(history.length, backupMark(), localDate(new Date()));
  const status = $('backup-status');
  setText(status, `${store.available ? '' : '이 브라우저는 저장을 막고 있어 기록이 남지 않아요. '}${line.text}`);
  status.classList.toggle('warn', !store.available || line.warn);
  $('backup-share').hidden = !canShareFiles();
}

function backedUp(): void {
  // The practices the file holds are counted too (v23), to ask again five practices on.
  prefs = { ...prefs, backedUpAt: localDate(new Date()), backedUpCount: history.length };
  save(KEYS.prefs, prefs);
  renderMenu();
}

/** Downloads the backup file: 메뉴's 파일로 저장, and the ask's (v23), which says so itself. */
function saveBackupFile(announce = true): void {
  const now = new Date();
  const url = URL.createObjectURL(new Blob([backupText(backupData(), now)], { type: BACKUP_TYPE }));
  const link = h('a', { href: url, download: backupName(now), hidden: '' });
  document.body.append(link);
  link.click();
  link.remove();
  // The download keeps its own copy; the URL only has to outlive the click.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  backedUp();
  if (announce) toast('백업 파일을 저장했어요.');
}

/** Shares the backup file (메뉴's 파일 공유, and the ask's, v23); true once it went. */
async function shareBackupFile(): Promise<boolean> {
  const now = new Date();
  const file = new File([backupText(backupData(), now)], backupName(now), { type: BACKUP_TYPE });
  try {
    await navigator.share({ files: [file], title: '연습장 노트 백업' });
    backedUp();
    return true;
  } catch (error) {
    if ((error as DOMException).name !== 'AbortError') toast('공유하지 못했어요. 파일로 저장을 써 보세요.');
    return false;
  }
}

$('menu-btn').addEventListener('click', () => {
  renderMenu();
  openSheet('menu-sheet');
  $('menu-btn').setAttribute('aria-expanded', 'true');
});
$('menu-sheet').addEventListener('close', () => $('menu-btn').setAttribute('aria-expanded', 'false'));

$('backup-save').addEventListener('click', () => saveBackupFile());
$('backup-share').addEventListener('click', () => { void shareBackupFile(); });

$('backup-load').addEventListener('click', () => $('backup-file').click());
$('backup-file').addEventListener('change', async () => {
  const input = $<HTMLInputElement>('backup-file');
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  const data = parseBackup(await file.text());
  if (!data) {
    toast('연습장 노트 백업 파일이 아니에요.');
    return;
  }
  const { data: merged, added } = mergeBackup(backupData(), data);
  history = merged.history;
  cues = merged.cues;
  myRoutines = merged.routines;
  setMyRoutines(myRoutines);
  save(KEYS.history, history);
  save(KEYS.cues, cues);
  save(KEYS.routines, myRoutines);
  // The home-screen app's note on how records come over goes with what came (v23).
  if (added.sessions || added.cues || added.routines) goneClosed = true;
  render();
  renderMenu();
  toast(added.sessions || added.cues || added.routines ? `지난 연습 ${added.sessions}개, 스윙 큐 ${added.cues}개${added.routines ? `, 내 루틴 ${added.routines}개` : ''}를 더했어요.` : '새로 더할 기록이 없어요.');
});

// ---------- Frame ----------

for (const name of VIEWS) {
  $(`tab-${name}`).addEventListener('click', () => {
    if (view === name) return;
    view = name;
    render();
    $('views').scrollTop = 0;
  });
}
$('tab-practice').parentElement!.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  const step = event.key === 'ArrowRight' ? 1 : VIEWS.length - 1;
  view = VIEWS[(VIEWS.indexOf(view) + step) % VIEWS.length];
  render();
  $(`tab-${view}`).focus();
});

for (const dialog of document.querySelectorAll('dialog')) {
  // A tap on the backdrop closes a sheet; the sheet's own parts fill it, so only the backdrop targets the dialog.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  for (const button of dialog.querySelectorAll('[data-close]')) button.addEventListener('click', () => dialog.close());
}

const CUE_CLUB_HINT = '그 클럽을 칠 때 연습 화면에 이 큐가 보여요. 공통 큐는 고정하면 늘 맨 위에 보여요.';
for (const id of ['f-keep-club', 'c-club']) {
  $(id).addEventListener('click', async () => {
    const club = await pickClub('큐의 클럽', CUE_CLUB_HINT, pickerClub(id), true);
    if (club !== null) setPicker(id, club, '큐의 클럽');
  });
}
// A sheet closed without a choice answers null, so a waiting picker never hangs.
$('club-sheet').addEventListener('close', () => answer(null));

// Another tab's save replaces this tab's state, so tabs never quietly overwrite each other.
window.addEventListener('storage', (event) => {
  if (event.key !== null && !event.key.startsWith('range-note:')) return;
  readAll();
  undo = [];
  render();
});
window.setInterval(() => { if (session) renderTop(); }, 30_000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') renderTop();
  // A page put away stops the tempo (v11): it does not sound on, unseen.
  else if (tempoPlaying()) {
    stopTempo();
    render();
  }
});

readAll();
render();
registerOffline();
// The metal keys sink under a finger on an iPhone too (v26): iOS sets :active only where a touch listener is.
showPresses(document);

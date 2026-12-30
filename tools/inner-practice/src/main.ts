import './fonts.css';
import './style.css';
import { stayLit } from './awake';
import { backupName, backupText, BACKUP_TYPE, parseBackup } from './backup';
import { EVENING, FEEL, FOUR, MORNING, PAUSE, WEEK1, WEEKS, WORRY } from './content';
import { dayOf, dayTitle, isEvening, timeOf } from './days';
import { icon } from './icons';
import { canPrompt, holdInstallPrompt, installed, phoneOf, promptInstall, STEPS } from './install';
import { NAME } from './name';
import { registerOffline } from './offline';
import { comesBack, COMES_BACK, dayNumber, empty, learnedDays, merge, sentence, settled, underWay, writeMoment, yesterdaysPlan, type Evening, type Moment, type Morning } from './records';
import { drawScene } from './scene';
import { askWeather, PLACES, Sky, type Weather } from './sky';
import { KEY, Store } from './store';
import { followViewport } from './viewport';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const esc = (t: unknown) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function browserStorage(): Storage | null { try { return window.localStorage; } catch { return null; } }
const store = new Store(browserStorage());
const [bar, view, foot, tabs] = [$('bar'), $('view'), $('foot'), $('tabs')];
const scene = drawScene($('scene'));
const sky = new Sky(browserStorage(), askWeather);

/* ---------- Where the reader is: one address a screen, so the phone's back button steps back a question ---------- */

type Route = { at: 'today' | 'week' | 'log' | 'more' } | { at: 'am' | 'now' | 'pm' | 'practice'; n: number };
const path = (r: Route) => ('n' in r ? `#/${r.at}/${r.n + 1}` : r.at === 'today' ? '#/' : `#/${r.at}`);

function read(): Route {
  const [, at, n] = /^#\/(\w*)(?:\/(\d+))?$/.exec(location.hash) ?? [];
  if (at === 'week' || at === 'log' || at === 'more') return { at };
  if (at === 'am' || at === 'now' || at === 'pm' || at === 'practice') return { at, n: Math.max(0, Number(n ?? 1) - 1) };
  return { at: 'today' };
}
/** How many screens were opened since 오늘, kept with each history entry. */
const depth = () => Number((history.state as { depth?: number } | null)?.depth ?? 0);
let route = read();
let today = dayOf(new Date());

function open(r: Route, replace = false): void {
  history[replace ? 'replaceState' : 'pushState']({ depth: replace ? depth() : depth() + 1 }, '', path(r));
  arrive();
}
/** Back to 오늘 over every screen opened since, so the back button does not walk into a finished evening. The first of
    them is not 오늘 when the app was opened at a question, as from the home screen's 잠깐 멈추기: popstate puts it right. */
let homing = false;
function home(): void {
  if (depth() > 0) { homing = true; history.go(-depth()); }
  else if (route.at === 'today') draw();
  else open({ at: 'today' }, true);
}
function back(otherwise: Route): void {
  if (depth() > 0) history.back();
  else open(otherwise, true);
}
function arrive(): void {
  route = read();
  today = dayOf(new Date());
  editing = false;
  draw();
  scrollTo(0, 0);
  view.scrollTop = 0;
  view.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
}

/* ---------- Pieces ---------- */

let editing = false; // a sentence that came back is being rewritten on 오늘
let byWorry = false;
let notice = ''; // what the last backup, restore or erase did, on 설정
let erasing = false;

const am = (): Morning => store.day(today).am ?? {};
const pm = (): Evening => store.day(today).pm ?? {};
/** The pauses of the day that have words. */
const moments = (day = today): Moment[] => settled(store.day(day).now);
/** What the evening's first question lists, by the number each is stored under: the author's four are 0–3. */
function toCheck(day: string): { i: number; of?: string; text: string }[] {
  const plan = yesterdaysPlan(store.records, day);
  return [...(plan ? [{ i: 5, of: '어제 정한 행동', text: plan }] : []), { i: 4, of: '이번 주에 매일 할 일', text: WEEK1.check }, ...FOUR.map((text, i) => ({ i, text }))];
}
const button = (label: string, data: string, cls = '') => `<button type="button" class="${cls}" ${data}>${label}</button>`;
/** The key that goes on: a word and the sun. */
const sunKey = (label: string, data: string, mark: 'go' | 'check' = 'go', cls = 'sun-key') => `<button type="button" class="${cls}" ${data}><span>${label}</span><i>${icon(mark)}</i></button>`;
const card = (label: string, text: string, acts = '') => `<div class="card"><p class="label">${label}</p><p>${esc(text)}</p>${acts && `<div class="acts">${acts}</div>`}</div>`;
const field = (id: string, value: string | undefined, example: string, label: string, seen = false) =>
  `<div class="field"><label for="${id}"${seen ? '' : ' class="sr"'}>${label}</label><textarea id="${id}" rows="${seen ? 2 : 3}" placeholder="${esc(example)}" autocapitalize="off" autocomplete="off">${esc(value)}</textarea></div>`;
const choices = (list: readonly string[], on: (i: number) => boolean, group: string, label: string, cls = 'chips') =>
  `<div class="${cls}" role="group" aria-label="${label}" data-group="${group}">${list.map((t, i) => `<button type="button" data-i="${i}" aria-pressed="${on(i)}">${cls === 'rows' ? `<span class="box">${icon('check')}</span>` : ''}<span>${esc(t)}</span></button>`).join('')}</div>`;

/* ---------- 오늘 ---------- */

const filled = (v?: string) => Boolean(v?.trim());
/** The furthest question with an answer: where 이어서 쓰기 opens. */
function reached(at: 'am' | 'pm'): number {
  if (at === 'am') return MORNING.findLastIndex((q) => filled(am()[q.id]));
  const v = pm();
  const has = { four: Boolean(v.four?.length), when: filled(v.when), good: filled(v.good), thought: filled(v.thought) || Boolean(v.feel?.length), worry: v.worry !== undefined, did: filled(v.did), end: filled(v.learned) || filled(v.next) };
  return evening().findLastIndex((s) => has[s]);
}

function drawToday(): void {
  const now = new Date();
  const evenings = isEvening(now);
  const morning = am(), night = pm();
  const n = dayNumber(store.records, today);
  const old = comesBack(store.records, today);
  const start = (at: 'am' | 'pm') => {
    const r = reached(at);
    return sunKey(r < 0 ? (at === 'am' ? '아침 기록 쓰기' : '저녁 기록 쓰기') : '이어서 쓰기', `data-open="#/${at}/${Math.max(0, r) + 1}"`, 'go', 'start');
  };
  // Between the two, the day's one key is the pause.
  const daytime = Boolean(morning.done) && !evenings && !night.done;
  const key = night.done ? '' : daytime ? sunKey('잠깐 멈추기', 'data-now', 'go', 'start') : start(evenings ? 'pm' : 'am');
  scene.show(1, night.done ? 'up' : 'key', key);
  let main: string;
  if (night.done) {
    main = `<h1 tabindex="-1">오늘 기록을 마쳤어요</h1><div class="card"><p class="label">오늘 알게 된 것</p><p class="said">${esc(night.learned)}</p></div><p class="soft">${COMES_BACK[0]}일 뒤에 이 문장을 다시 보여 드릴게요.</p>
      ${filled(night.next) ? card('내일 해 볼 작은 행동', night.next!) : ''}<div class="acts">${button('오늘 기록 다시 보기', 'data-open="#/pm/1"')}</div>`;
  } else if (evenings) {
    main = `<h1 tabindex="-1">오늘 하루를 돌아봐요</h1><p class="soft">질문 여섯 개에 하나씩 답해요. 쓰다가 멈춰도 그대로 남아 있어요.</p>
      ${filled(morning.do) ? card('아침에 정한 일', morning.do!) : ''}${noted()}${morning.done ? '' : `<div class="acts">${button('아침 기록도 쓰기', 'data-open="#/am/1"')}</div>`}`;
  } else if (daytime) {
    main = `<p class="label">오늘 집중할 일</p><h1 tabindex="-1">${esc(morning.do)}</h1>
      ${filled(morning.shake) || filled(morning.then) ? `<dl class="plan">${filled(morning.shake) ? `<dt>마음이 흔들릴 것 같은 때</dt><dd>${esc(morning.shake)}</dd>` : ''}${filled(morning.then) ? `<dt>그때 할 행동</dt><dd>${esc(morning.then)}</dd>` : ''}</dl>` : ''}
      ${noted()}<p class="soft">마음이 흔들리면 그림을 눌러 1분만 멈춰 보세요. 저녁에 다시 열면 오늘을 돌아보는 질문이 나와요.</p><div class="acts">${button('아침 기록 고치기', 'data-open="#/am/1"')}${button(reached('pm') < 0 ? '저녁 기록 미리 쓰기' : '저녁 기록 이어서 쓰기', `data-open="#/pm/${Math.max(0, reached('pm')) + 1}"`)}</div>`;
  } else {
    const plan = yesterdaysPlan(store.records, today);
    main = `<h1 tabindex="-1">오늘 하루를 준비해요</h1><p class="soft">집중할 일 하나와, 마음이 흔들릴 때 할 행동을 정해요.</p>${plan ? card('어제 정한 작은 행동', plan) : ''}`;
  }
  const first = Object.keys(store.records.days).length === 0 && !installed() && phoneOf(navigator.userAgent, navigator.maxTouchPoints) !== 'other';
  const ex = WEEK1.exercises[n % 7];
  const over = n >= 7, solved = !over && store.practice(`1-${n + 1}`).seen;
  bar.innerHTML = `<p>${dayTitle(today)}</p>${settingsKey()}`;
  view.innerHTML = `<section class="now">${main}</section>
    ${first ? `<section class="part"><h2>홈 화면에 추가하기</h2><p class="soft">앱처럼 바로 열 수 있어요.${phoneOf(navigator.userAgent, navigator.maxTouchPoints) === 'ios' ? ' 아이폰에서는 사파리와 홈 화면 앱의 기록이 따로 저장되니, 먼저 추가하고 쓰는 편이 좋아요.' : ''}</p><div class="acts">${button('추가하는 방법', 'data-open="#/more"')}</div></section>` : ''}
    ${old ? `<section class="part" id="again"><h2>전에 남긴 문장</h2>${editing ? '' : `<p class="said">${esc(sentence(store.day(old)))}</p>`}${editing ? `${field('newsay', sentence(store.day(old)), '', '고쳐 쓴 문장')}<div class="acts">${button('고친 문장 저장', 'data-again="save"', 'go')}</div>` : `<p class="soft">${dayTitle(old)}에 썼어요. 지금도 그렇게 생각하나요?</p><div class="acts">${button('네, 그래요', 'data-again="same"')}${button('고쳐 쓰기', 'data-again="edit"')}</div>`}</section>` : ''}
    ${daytime ? '' : `<section class="part"><h2>마음이 흔들릴 때</h2><p class="soft">숨을 고르고, 지금 할 수 있는 일을 하나 정해요. 1분이면 돼요.</p><div class="acts">${button('잠깐 멈추기', 'data-now')}</div></section>`}
    <section class="part"><h2>${over ? '1주차 연습 다시 보기' : '오늘의 연습'}</h2>${over ? '<p class="soft">지금은 1주차까지만 들어 있어요. 풀었던 연습을 다시 볼 수 있어요.</p>' : `<p><b>${ex.name}</b></p><p class="soft">${solved ? '오늘 연습을 마쳤어요.' : n === 0 ? '먼저 ‘이번 주’의 짧은 글을 읽고 풀면 좋아요.' : '하루에 하나씩, 5분 안에 풀 수 있어요.'}</p>`}
    <div class="acts">${button('이번 주 글 읽기', 'data-open="#/week"')}${over ? '' : button(solved ? '연습 다시 보기' : '연습 풀기', `data-open="#/practice/${n + 1}"`)}</div></section>
    ${sky.place === null ? `<section class="part"><h2>풍경에 날씨 담기</h2><p class="soft">위쪽 그림은 지금 시각에 맞춰 바뀌어요. 지역을 고르면 그곳의 날씨도 Open-Meteo에서 받아 와 담아요. 쓴 기록은 보내지 않아요.</p><div class="acts">${button('지역 고르기', 'data-open="#/more"')}${button('날씨 없이 보기', 'data-place=""')}</div></section>` : ''}`;
}
/** What was written in the day's pauses, one a line. */
const noted = () => (moments().length ? card('오늘 적어 둔 일', moments().map((m) => `${m.at}  ${m.what?.trim() || m.act!.trim()}`).join('\n')) : '');
const settingsKey = () => `<button type="button" class="key" data-open="#/more" aria-label="설정">${icon('more')}</button>`;

/* ---------- The questions, one a screen ---------- */

type Step = 'four' | 'when' | 'good' | 'thought' | 'worry' | 'did' | 'end';
const evening = (): Step[] => (pm().none ? ['four', 'good', 'end'] : ['four', 'when', 'thought', 'worry', 'did', 'end']);
const MOMENT = ['breathe', 'what', 'act'] as const;
const stepsOf = (at: 'am' | 'now' | 'pm'): readonly string[] => (at === 'am' ? MORNING.map((q) => q.id) : at === 'now' ? MOMENT : evening());

function eveningBody(step: Step, v: Evening): string {
  switch (step) {
    case 'four': return `<div class="rows" role="group" aria-label="오늘 실천한 것" data-group="four">${toCheck(today).map(({ i, of, text }) => `<button type="button" data-i="${i}" aria-pressed="${Boolean(v.four?.includes(i))}"><span class="box">${icon('check')}</span><span>${of ? `<span class="label">${of}</span> ` : ''}${esc(text)}</span></button>`).join('')}</div>`;
    case 'when': {
      // What was written at the moment itself is a better reminder than what the morning expected.
      const cards = moments().flatMap((m, i) => (filled(m.what) ? [card(`${m.at}에 적은 일`, m.what!, v.when?.includes(m.what!.trim()) ? '' : button('이 일로 답하기', `data-use="${i}"`))] : []));
      return `${cards.join('') || (filled(am().shake) ? card('아침에 예상한 순간', am().shake!) : '')}${field('when', v.when, EVENING.when.example, EVENING.when.ask)}<div class="acts">${button('오늘은 없었어요', 'data-none="yes"')}</div>`;
    }
    case 'good': return `${field('good', v.good, EVENING.good.example, EVENING.good.ask)}<div class="acts">${button('흔들린 순간 쓰기', 'data-none="no"')}</div>`;
    case 'thought': return `${field('thought', v.thought, EVENING.thought.example, EVENING.thought.ask)}${choices(FEEL, (i) => Boolean(v.feel?.includes(i)), 'feel', '그때의 감정')}`;
    case 'worry': return choices(WORRY, (i) => v.worry === i, 'worry', '가장 가까운 걱정');
    case 'did': return `${filled(am().then) ? card('아침에 정한 행동', am().then!) : ''}${moments().filter((m) => filled(m.act)).map((m) => card(`${m.at}에 정한 일`, m.act!)).join('')}${field('did', v.did, EVENING.did.example, EVENING.did.ask)}`;
    case 'end': return `${field('learned', v.learned, EVENING.learned.example, EVENING.learned.ask, true)}${field('next', v.next, EVENING.next.example, EVENING.next.ask, true)}`;
  }
}

/** The minute at the moment itself: the sun breathes, then what happened, then the one thing to do. */
function pauseBody(step: (typeof MOMENT)[number]): string {
  if (step === 'breathe') return `<div class="breaths" aria-hidden="true">${'<i></i>'.repeat(6)}</div><p class="soft">결과 때문에 흔들렸다면 속으로 말해 보세요. ‘${WEEK1.say}.’</p>`;
  const m = underWay(store.day(today).now, timeOf(new Date()));
  return `${step === 'act' && filled(am().then) ? card('아침에 정한 행동', am().then!) : ''}${field(step, m?.[step], PAUSE[step].example, PAUSE[step].ask)}`;
}

function drawQuestion(at: 'am' | 'now' | 'pm', asked: number): void {
  const steps = stepsOf(at);
  const n = Math.min(asked, steps.length - 1);
  const breathing = at === 'now' && n === 0;
  document.body.classList.toggle('breathing', breathing);
  if (breathing) scene.show(1, 'breath', '<p class="breath" aria-hidden="true"><span>들이쉬어요</span><span>내쉬어요</span></p>');
  else scene.show(0.16 + (0.84 * n) / (steps.length - 1));
  let ask: string, help: string, body: string;
  if (at === 'am') {
    const q = MORNING[n];
    ({ ask, help } = q);
    const before = n === 1 ? am().do : n === 2 ? am().shake : '';
    body = `${filled(before) ? card(n === 1 ? '오늘 집중할 일' : '마음이 흔들릴 것 같은 때', before!) : ''}${field(q.id, am()[q.id], q.example, q.ask)}`;
  } else if (at === 'now') {
    ({ ask, help } = PAUSE[MOMENT[n]]);
    if (breathing && sky.hour() === 'night') help = help.replaceAll('해가', '달이'); // What rises in the picture then.
    body = pauseBody(MOMENT[n]);
  } else {
    ({ ask, help } = EVENING[evening()[n]]);
    body = eveningBody(evening()[n], pm());
  }
  flowBar({ am: '아침 기록', now: '잠깐 멈추기', pm: '저녁 기록' }[at], n, steps.length);
  view.innerHTML = `<h1 tabindex="-1">${ask}</h1><p class="soft">${help}</p>${body}`;
  foot.innerHTML = `<p class="need" id="need" role="alert"></p>${n ? button(`${icon('back')}<span class="sr">이전 질문</span>`, 'data-step="-1"', 'prev') : ''}${n < steps.length - 1 ? sunKey('다음', 'data-step="1"') : sunKey('마치기', 'data-step="1"', 'check')}`;
}

function flowBar(title: string, n: number, of: number): void {
  bar.innerHTML = `<button type="button" class="key" data-close aria-label="닫기">${icon('close')}</button><p>${title} <span class="soft">${n + 1}/${of}</span></p><p class="state" id="state" role="status"></p>
    <div class="steps" aria-hidden="true">${Array.from({ length: of }, (_, i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</div>`;
}

function step(by: number): void {
  const at = route.at as 'am' | 'now' | 'pm';
  const steps = stepsOf(at);
  const n = Math.min((route as { n: number }).n, steps.length - 1);
  if (by < 0) { if (depth() > 1) history.back(); else open({ at, n: n - 1 }, true); return; }
  const missing = at === 'am' && n === 0 && !filled(am().do) ? ['do', '한 가지만 적어 주세요.'] : steps[n] === 'end' && !filled(pm().learned) ? ['learned', '알게 된 것을 한 문장만 적으면 마칠 수 있어요.'] : null;
  if (missing) { $('need').textContent = missing[1]; $(missing[0]).focus(); return; }
  if (n < steps.length - 1) { open({ at, n: n + 1 }); return; }
  if (at === 'now') endPause();
  else store.patchDay(today, at === 'am' ? { am: { done: true } } : { pm: { done: true } });
  home();
}
/** The next pause starts a new one. Nothing is written if this one was only breathing. */
function endPause(): void { if (store.day(today).now) store.patchDay(today, { now: moments() }); }

/* ---------- 이번 주 and its practice ---------- */

function drawWeek(): void {
  const n = dayNumber(store.records, today);
  bar.innerHTML = `<p>1주차 <span class="soft">${WEEKS[0][1]}</span></p>${settingsKey()}`;
  view.innerHTML = `<h1 tabindex="-1">${WEEKS[0][0]}</h1><div class="read">${WEEK1.read.map((p) => `<p>${p}</p>`).join('')}</div>
    <section class="part"><h2>이번 주에 매일 할 일</h2><p>${WEEK1.train}</p></section>
    <section class="part"><h2>연습 일곱 개</h2><p class="soft">하루에 하나씩 풀어요. 순서를 바꾸어도 괜찮아요.</p><ol class="list">${WEEK1.exercises.map((e, i) => `<li><button type="button" data-open="#/practice/${i + 1}"><span class="num">${i + 1}</span><span class="grow">${e.name}</span>${store.practice(`1-${i + 1}`).seen ? `<span class="tag done">${icon('check')}완료</span>` : i === n ? '<span class="tag">오늘</span>' : ''}${icon('next')}</button></li>`).join('')}</ol></section>
    <section class="part"><h2>8주 동안 다룰 주제</h2><ol class="list weeks">${WEEKS.map(([t, c], i) => `<li><span class="num">${i + 1}</span><span class="grow">${t}<br><span class="soft">${c}</span></span>${i ? '' : '<span class="tag">이번 주</span>'}</li>`).join('')}</ol><p class="soft">지금은 1주차까지만 들어 있어요.</p></section>
    <p class="soft">힘든 기억이 떠올라 견디기 어려우면 잠시 멈추고 전문가의 도움을 받으세요. 이 앱은 치료를 대신하지 않아요.</p>`;
}

function drawPractice(asked: number): void {
  const n = Math.min(asked, WEEK1.exercises.length - 1);
  const e = WEEK1.exercises[n], x = store.practice(`1-${n + 1}`);
  const body = e.pick
    ? `<div class="rows" role="group" aria-label="${e.name}" data-group="pick">${e.pick.options.map((t, i) => `<button type="button" data-i="${i}" aria-pressed="${Boolean(x.pick?.includes(i))}" ${x.seen ? 'disabled' : ''}><span class="box">${icon('check')}</span><span class="grow">${t}</span>${x.seen && e.pick!.right.includes(i) ? '<span class="tag done">정답</span>' : ''}</button>`).join('')}</div>`
    : field('answer', x.text, e.frame ?? '여기에 적어 보세요', e.ask);
  scene.show(1);
  flowBar('1주차 연습', n, WEEK1.exercises.length);
  view.innerHTML = `<h1 tabindex="-1">${e.name}</h1><p>${e.ask}</p>${body}${x.seen ? `<section class="card answer" id="shown" tabindex="-1"><h2 class="label">해설</h2><p>${e.answer}</p></section>${e.pick ? `<div class="acts">${button('다시 풀기', 'data-again-pick')}</div>` : ''}` : ''}`;
  foot.innerHTML = x.seen ? sunKey('마치기', 'data-close', 'check') : sunKey('해설 보기', 'data-check');
  ready();
}
/** The answer opens once something is written or chosen. */
function ready(): void {
  const check = foot.querySelector<HTMLButtonElement>('[data-check]');
  if (!check || !('n' in route)) return;
  const x = store.practice(`1-${route.n + 1}`), e = WEEK1.exercises[route.n];
  check.disabled = e.pick ? !x.pick?.length : !filled(x.text) || x.text!.trim() === e.frame?.trim();
}

/* ---------- 기록 ---------- */

function drawLog(): void {
  const { days } = store.records;
  const learned = learnedDays(store.records);
  const rows = (title: string, value?: string) => (filled(value) ? `<dt>${title}</dt><dd>${esc(value)}</dd>` : '');
  const did = (d: string, on: number[] = []) => toCheck(d).filter((c) => on.includes(c.i)).map((c) => c.text).join('\n');
  const names = (list: readonly string[], on?: number[]) => (on?.length ? on.map((i) => list[i]).filter(Boolean).join(', ') : '');
  const item = (d: string) => {
    const { am: a, pm: p, again } = days[d];
    const s = sentence(days[d]), paused = moments(d);
    return `<li><details><summary><span class="${s ? 'said' : ''}">${s ? esc(s) : filled(a?.do) ? esc(a!.do) : esc(paused[0]?.what || paused[0]?.act || '쓰다가 멈춘 기록')}</span><span class="soft">${dayTitle(d)}${s ? '' : ', 저녁 기록 없음'}</span></summary><dl>
      ${rows('집중할 일', a?.do)}${rows('마음이 흔들릴 것 같은 때', a?.shake)}${rows('그때 할 행동', a?.then)}${rows('잠깐 멈춘 때', paused.map((m) => [`${m.at}  ${m.what?.trim() || m.act!.trim()}`, m.what?.trim() && m.act?.trim() && `정한 일: ${m.act.trim()}`].filter(Boolean).join('\n')).join('\n'))}${rows('실천한 것', did(d, p?.four))}
      ${p?.none ? rows('가장 집중한 순간', p.good) : rows('마음이 흔들린 순간', p?.when) + rows('떠오른 생각', p?.thought) + rows('감정', names(FEEL, p?.feel)) + rows('걱정', p?.worry === undefined ? '' : WORRY[p.worry]) + rows('그때 한 행동', p?.did)}
      ${again?.some((x) => x.text) ? rows('처음 쓴 문장', p?.learned) : ''}${rows('다음 날 해 볼 행동', p?.next)}</dl></details></li>`;
  };
  const all = Object.keys(days).sort().reverse();
  const groups: [string, string[]][] = byWorry
    ? [...WORRY.map((w, i): [string, string[]] => [w, learned.filter((d) => !days[d].pm?.none && days[d].pm?.worry === i)]), ['걱정을 고르지 않은 날', learned.filter((d) => !days[d].pm?.none && days[d].pm?.worry === undefined)], ['마음이 흔들리지 않은 날', learned.filter((d) => days[d].pm?.none)]]
    : [['', all]];
  bar.innerHTML = `<p>기록</p>${settingsKey()}`;
  view.innerHTML = `<h1 tabindex="-1">내가 남긴 문장</h1>${all.length
    ? `<p class="soft">${byWorry ? '같은 걱정이 든 날끼리 모았어요. 문장이 많이 모인 걱정을 눈여겨보세요.' : '누르면 그날 쓴 내용을 모두 볼 수 있어요.'}</p><div class="chips" role="group" aria-label="정렬"><button type="button" data-sort="day" aria-pressed="${!byWorry}">날짜별</button><button type="button" data-sort="worry" aria-pressed="${byWorry}">걱정별</button></div>
      ${groups.filter(([, l]) => l.length).map(([t, l]) => `<section class="${t ? 'part' : ''}">${t ? `<h2>${t}</h2>` : ''}<ul class="days">${l.map(item).join('')}</ul></section>`).join('') || '<p>저녁 기록을 마친 날이 아직 없어요.</p>'}`
    : '<p class="soft">저녁 기록을 마치면 그날 알게 된 문장이 여기에 모여요. 점수나 연속 기록은 세지 않아요.</p>'}`;
}

/* ---------- 설정 ---------- */

function drawMore(): void {
  const phone = phoneOf(navigator.userAgent, navigator.maxTouchPoints);
  bar.innerHTML = `<button type="button" class="key" data-close aria-label="닫기">${icon('close')}</button><p>설정</p>`;
  view.innerHTML = `<h1 tabindex="-1" class="sr">설정</h1>
    ${installed() ? '' : `<section><h2>홈 화면에 추가하기</h2>${canPrompt() ? `<p class="soft">설치하면 앱처럼 바로 열려요.</p><div class="acts">${button('홈 화면에 추가', 'data-install', 'go')}</div>` : `<ol class="how">${STEPS[phone].map((s) => `<li>${s}</li>`).join('')}</ol>`}${phone === 'ios' ? '<p class="soft">아이폰에서는 사파리와 홈 화면 앱의 기록이 따로 저장돼요. 사파리에서 이미 썼다면 백업 파일을 저장한 뒤 홈 화면 앱에서 불러오세요.</p>' : ''}</section>`}
    <section class="part"><h2>풍경</h2><p>위쪽 그림은 지금 시각에 맞춰 새벽, 낮, 해&nbsp;질&nbsp;녘, 밤으로 바뀌어요. 지역을 고르면 그곳의 날씨도 담아요.</p>${places()}<p id="weather" role="status">${weatherNow()}</p>
      <p class="soft">날씨는 <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo.com</a>에서 받아요(<a href="https://creativecommons.org/licenses/by/4.0/deed.ko" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>, 여섯 가지로 묶어 그림). 그때 고른 도시의 위치와 접속 주소(IP)가 전해져요. 휴대폰의 실제 위치는 묻지 않고, 쓴 기록은 보내지 않아요.</p></section>
    <section class="part"><h2>기록 보관</h2><p>기록은 이 기기의 브라우저에만 저장되고 서버로 보내지 않아요. 브라우저의 사이트 데이터를 지우면 기록도 지워지니 가끔 백업 파일을 저장해 두세요.</p>
      <div class="acts">${button('백업 파일 저장', 'data-backup')}${button('백업 불러오기', 'data-restore')}</div><input type="file" id="file" accept=".json,application/json" hidden />
      <p class="need calm" id="notice" role="status">${esc(notice)}</p>
      ${erasing ? `<div class="card"><p>이 기기에 쓴 기록을 모두 지울까요? 되돌릴 수 없어요.</p><div class="acts">${button('취소', 'data-erase="no"')}${button('모두 지우기', 'data-erase="yes"', 'warn')}</div></div>` : button('모든 기록 지우기', 'data-erase="ask"', 'text')}</section>
    <section class="part"><h2>이 앱에 대해</h2><p>짐 머피의 책 『내면 근력』을 읽고 만든 연습장이에요. 책의 내용은 쪽수를 밝히고 풀어 썼으며, 저자나 출판사와는 관계가 없어요.</p>
      <p>아침에 할 행동을 미리 정하는 방식과 저녁에 하루를 돌아보는 질문은 <a href="https://doi.org/10.1037/ccp0000356" target="_blank" rel="noopener noreferrer">Crane 외(2019)</a>와 <a href="https://doi.org/10.1002/smi.3141" target="_blank" rel="noopener noreferrer">Falon 외(2022)</a>의 자기 성찰 연구를 참고했어요. 행동을 ‘언제, 무엇을’으로 정해 다시 떠올리는 것은 <a href="https://doi.org/10.1080/10463283.2024.2334563" target="_blank" rel="noopener noreferrer">Sheeran 외(2024)</a>를, 내쉬는 숨을 더 길게 하는 것은 <a href="https://doi.org/10.1007/s10484-014-9253-x" target="_blank" rel="noopener noreferrer">Van Diest 외(2014)</a>를 참고했어요.</p>
      <p class="soft">글꼴: <a href="./assets/Pretendard-LICENSE.txt">Pretendard</a>, <a href="./assets/NotoSerifKR-LICENSE.txt">Noto Serif KR</a></p></section>
    <p><a class="site" href="../../">carpenta.github.io로 돌아가기</a></p>`;
}

async function saveBackup(): Promise<void> {
  const now = new Date();
  const file = new File([backupText(store.records, now)], backupName(now), { type: BACKUP_TYPE });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); say('백업 파일을 내보냈어요.'); } catch (error) { if ((error as Error).name !== 'AbortError') download(file); }
    return;
  }
  download(file);
}
function download(file: File): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  say(`${file.name} 파일로 저장했어요.`);
}
async function restore(file: File): Promise<void> {
  const records = parseBackup(await file.text());
  if (!records) return say('이 앱의 백업 파일이 아니에요.');
  const result = merge(store.records, records);
  if (!store.replace(result.records)) return say('저장 공간이 없어 불러오지 못했어요.');
  say(`${result.added}일치 기록을 불러왔어요.${result.kept ? ` 이 기기에 이미 있는 ${result.kept}일은 그대로 두었어요.` : ''}`);
}
function say(text: string): void { notice = text; if (route.at === 'more') draw(); }

/* ---------- Drawing and events ---------- */

/** The picture follows the hour and, where a town is picked, its weather. */
function look(): void { scene.under(sky.hour(), sky.weather() ?? 'clear'); }
async function lookOut(): Promise<void> {
  look();
  if (!(await sky.refresh())) return;
  look();
  const line = document.getElementById('weather');
  if (line) line.textContent = weatherNow();
}
const WEATHER: Record<Weather, string> = { clear: '맑음', clouds: '구름 조금', overcast: '흐림', fog: '안개', rain: '비', snow: '눈' };
function weatherNow(): string {
  if (!sky.place) return '지금은 시각에만 맞춰 그려요.';
  const weather = sky.weather();
  if (weather) return `지금 ${PLACES[sky.place][0]} 날씨: ${WEATHER[weather]}`;
  return sky.failed ? '날씨를 받지 못했어요. 지금은 시각에만 맞춰 그려요.' : '날씨를 받고 있어요.';
}
// Keys rather than a <select>: WebKit styles a select's inside with a style sheet that the page's own policy refuses.
const places = () => `<div class="chips" role="group" aria-label="날씨를 볼 지역">${[['', '날씨 없이'], ...Object.entries(PLACES).map(([id, [name]]) => [id, name])].map(([id, name]) => `<button type="button" data-place="${id}" aria-pressed="${sky.place === id}">${name}</button>`).join('')}</div>`;

function draw(): void {
  const flow = 'n' in route;
  document.body.classList.toggle('flow', flow);
  document.body.classList.toggle('plain', route.at === 'more');
  document.body.classList.remove('breathing');
  document.body.classList.toggle('reading', route.at === 'week' || route.at === 'log');
  foot.innerHTML = '';
  if (route.at === 'week' || route.at === 'log' || route.at === 'more') scene.show(1);
  switch (route.at) {
    case 'today': drawToday(); break;
    case 'week': drawWeek(); break;
    case 'log': drawLog(); break;
    case 'more': drawMore(); break;
    case 'practice': drawPractice(route.n); break;
    default: drawQuestion(route.at, route.n);
  }
  void stayLit(document.body.classList.contains('breathing'));
  if (store.failed) warn();
  tabs.innerHTML = ([['today', '오늘'], ['week', '이번 주'], ['log', '기록']] as const).map(([k, t]) => `<button type="button" data-tab="${k}"${route.at === k ? ' aria-current="page"' : ''}>${icon(k)}<span>${t}</span></button>`).join('');
  view.querySelectorAll('textarea').forEach(grow);
  document.title = `${{ today: '오늘', week: '이번 주', log: '기록', more: '설정', am: '아침 기록', now: '잠깐 멈추기', pm: '저녁 기록', practice: '연습' }[route.at]} — ${NAME}`;
}
function warn(): void {
  if (!$('warn')) view.insertAdjacentHTML('afterbegin', '<p class="card need" id="warn" role="alert">이 브라우저에 기록을 저장하지 못했어요. 개인정보 보호 모드이거나 저장 공간이 부족한지 확인해 주세요.</p>');
}
/** A field is as tall as its words, where the browser does not do it by itself. */
function grow(t: HTMLTextAreaElement): void {
  if (CSS.supports('field-sizing', 'content')) return;
  t.style.height = 'auto';
  t.style.height = `${t.scrollHeight + 2}px`;
}

function keep(id: string, value: string): void {
  if (id === 'newsay') return;
  if (route.at === 'practice') { store.patchPractice(`1-${route.n + 1}`, { text: value }); ready(); }
  else if (route.at === 'now') store.patchDay(today, { now: writeMoment(store.day(today).now, timeOf(new Date()), { [id]: value }) });
  else store.patchDay(today, route.at === 'am' ? { am: { [id]: value } } : { pm: { [id]: value } });
  const state = document.getElementById('state');
  if (state) state.textContent = store.failed ? '' : '저장됨';
  if (store.failed) warn();
}

view.addEventListener('input', (event) => {
  const t = event.target;
  if (t instanceof HTMLTextAreaElement) {
    grow(t);
    keep(t.id, t.value);
    const need = document.getElementById('need');
    if (need) need.textContent = '';
  }
});
view.addEventListener('change', (event) => {
  const t = event.target as HTMLInputElement;
  if (t.id === 'file' && t.files?.[0]) void restore(t.files[0]);
});
// A practice answer's labels are put in as it is first opened, and taken out again if nothing was added.
const frame = () => (route.at === 'practice' ? WEEK1.exercises[route.n]?.frame : undefined);
view.addEventListener('focusin', (event) => {
  const t = event.target, labels = frame();
  if (!(t instanceof HTMLTextAreaElement) || !labels || t.value) return;
  t.value = labels;
  grow(t);
  const first = () => { if (t.value === labels) t.setSelectionRange(labels.indexOf('\n'), labels.indexOf('\n')); };
  first();
  // The tap that opened the field puts the caret where it fell: move it to the first label once the tap is over.
  t.addEventListener('click', first, { once: true });
});
view.addEventListener('focusout', (event) => {
  const t = event.target;
  if (t instanceof HTMLTextAreaElement && frame() && t.value === frame()) { t.value = ''; grow(t); if (store.practice(`1-${(route as { n: number }).n + 1}`).text) keep(t.id, ''); }
});

/** Presses a choice: several in a list, or one of a few. */
function choose(group: string, i: number, pressed: HTMLElement): void {
  const toggled = (list: number[] = []) => (list.includes(i) ? list.filter((x) => x !== i) : [...list, i].sort((a, b) => a - b));
  if (group === 'pick') { const key = `1-${(route as { n: number }).n + 1}`; store.patchPractice(key, { pick: toggled(store.practice(key).pick) }); ready(); }
  else if (group === 'worry') store.patchDay(today, { pm: { worry: pm().worry === i ? undefined : i } });
  else store.patchDay(today, { pm: { [group]: toggled(pm()[group as 'four' | 'feel']) } });
  const on = (n: number) => (group === 'worry' ? pm().worry === n : group === 'pick' ? store.practice(`1-${(route as { n: number }).n + 1}`).pick!.includes(n) : pm()[group as 'four' | 'feel']!.includes(n));
  pressed.parentElement!.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(on(Number(b.dataset.i)))));
  const state = document.getElementById('state');
  if (state && !store.failed) state.textContent = '저장됨';
}

function again(act: string): void {
  const old = comesBack(store.records, today);
  if (!old) return;
  const seen = store.day(old).again ?? [];
  if (act === 'edit') { editing = true; draw(); $('newsay').focus(); return; }
  const text = act === 'save' ? $<HTMLTextAreaElement>('newsay').value.trim() : '';
  store.patchDay(old, { again: [...seen, text && text !== sentence(store.day(old)) ? { on: today, text } : { on: today }] });
  editing = false;
  draw();
  view.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
}

document.addEventListener('click', (event) => {
  const b = (event.target as Element).closest('button');
  if (!b || b.disabled) return;
  const d = b.dataset;
  const group = b.closest<HTMLElement>('[data-group]')?.dataset.group;
  if (group) return choose(group, Number(d.i), b);
  if (d.place !== undefined) {
    sky.pick(d.place);
    if (route.at === 'today') return draw(); // The offer has been answered.
    for (const key of b.parentElement!.children) key.setAttribute('aria-pressed', String(key === b));
    $('weather').textContent = weatherNow();
    return void lookOut();
  }
  if (d.open) { const from = history.state; history.pushState({ depth: Number(from?.depth ?? 0) + 1 }, '', d.open); return arrive(); }
  if (d.tab) {
    if (d.tab === route.at) return scrollTo({ top: 0, behavior: 'smooth' });
    if (d.tab === 'today') return home();
    return open({ at: d.tab as 'week' | 'log' }, route.at !== 'today');
  }
  if (d.step) return step(Number(d.step));
  if ('now' in d) { endPause(); return open({ at: 'now', n: 0 }); }
  if (d.use) { const { what } = moments()[Number(d.use)]; store.patchDay(today, { pm: { when: [pm().when?.trim(), what!.trim()].filter(Boolean).join('\n') } }); draw(); return $('when').focus(); }
  if ('close' in d && route.at === 'now') endPause();
  if ('close' in d) return route.at === 'am' || route.at === 'now' || route.at === 'pm' ? home() : back({ at: route.at === 'practice' ? 'week' : 'today' });
  if (d.none) { store.patchDay(today, { pm: { none: d.none === 'yes' } }); return open(route, true); }
  if ('check' in d) { store.patchPractice(`1-${(route as { n: number }).n + 1}`, { seen: true }); draw(); $('shown').focus({ preventScroll: true }); return $('shown').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  if ('againPick' in d) { store.patchPractice(`1-${(route as { n: number }).n + 1}`, { seen: false, pick: [] }); return arrive(); }
  if (d.again) return again(d.again);
  if (d.sort) { byWorry = d.sort === 'worry'; draw(); return view.querySelector<HTMLElement>(`[data-sort=${d.sort}]`)?.focus(); }
  if ('install' in d) return void promptInstall().then(draw);
  if ('backup' in d) return void saveBackup();
  if ('restore' in d) return $('file').click();
  if (d.erase) {
    erasing = d.erase === 'ask';
    if (d.erase === 'yes') { store.replace(empty()); notice = '모든 기록을 지웠어요.'; } else notice = '';
    draw();
  }
});
// A tap on the buttons under a question keeps the keyboard's place until the next question is drawn.
foot.addEventListener('mousedown', (event) => event.preventDefault());

window.addEventListener('popstate', () => {
  if (homing && read().at !== 'today') history.replaceState({ depth: 0 }, '', path({ at: 'today' }));
  homing = false;
  notice = '';
  erasing = false;
  arrive();
});
// Another tab wrote: show it, unless something is being written here.
window.addEventListener('storage', (event) => {
  if (event.key !== KEY && event.key !== null) return;
  store.load();
  if (!(document.activeElement instanceof HTMLTextAreaElement)) draw();
});
// Opened again on a later day, or in the evening of the same one.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (dayOf(new Date()) !== today && (route.at === 'am' || route.at === 'now' || route.at === 'pm')) { today = dayOf(new Date()); return home(); }
  today = dayOf(new Date());
  void lookOut();
  if (document.body.classList.contains('breathing')) void stayLit(true);
  if (route.at === 'today' && !editing) draw();
});

followViewport(document.documentElement, document.body);
holdInstallPrompt(() => { if (route.at === 'more') draw(); });
draw();
void lookOut();
setInterval(() => void lookOut(), 60_000);
registerOffline();

export const HOLE_COUNT = 18;
/** A round is 18 holes, or 9 when one nine is played on its own (v11). */
export const HOLE_COUNTS: readonly number[] = [9, HOLE_COUNT];
export const DEFAULT_PAR = 4;
export const PARS = [3, 4, 5] as const;
export type Par = (typeof PARS)[number];

/**
 * Pars for Everis Golf Resort, 새별 (front, holes 1-9) then 레이크 (back, holes 10-18), from the
 * operator's scorecard (shinangolf.com/club/course/everis, checked 2026-11-19). Editable per hole.
 */
export const COURSE_PARS: readonly Par[] = [4, 4, 5, 3, 4, 4, 3, 5, 4, 4, 3, 4, 4, 5, 5, 3, 4, 4];

/** The course a round is played on, by display name so a round reads the same if the bundle changes. */
export interface RoundCourse {
  /** Bundled course id, or null for a course typed in by hand. */
  id: string | null;
  name: string;
  /** Nine names, front (holes 1-9) and back (10-18). Empty for a course typed in by hand. */
  front: string;
  back: string;
}

/** Rounds saved before courses could be chosen were played on Everis 새별 then 레이크. */
export const DEFAULT_COURSE: RoundCourse = { id: 'everis', name: '에버리스 골프리조트', front: '새별', back: '레이크' };

export function roundCourse(round: Pick<Round, 'course'>): RoundCourse {
  return round.course ?? DEFAULT_COURSE;
}

/** "에버리스 골프리조트 새별·레이크", one nine played twice once, or the name alone. */
export function courseLabel(c: RoundCourse): string {
  const nines = c.front === c.back ? c.front : [c.front, c.back].filter(Boolean).join('·');
  return nines ? `${c.name} ${nines}` : c.name;
}

/** The course label of a round, with "9홀" after it for a round of one nine: "에버리스 골프리조트 새별 9홀". */
export function roundLabel(round: Pick<Round, 'course'> & { holes: ArrayLike<unknown> }): string {
  const label = courseLabel(roundCourse(round));
  return round.holes.length === 9 ? `${label} 9홀` : label;
}

/** Counted items on a hole. OB and hazard add one penalty stroke each; mulligans and bunkers are noted but never counted. */
export const COUNTERS = ['driver', 'approach', 'putts', 'ob', 'hazard', 'mulligan', 'bunker'] as const;
/** Penalties: each adds one stroke. */
export const PENALTIES = ['ob', 'hazard'] as const;
export type Counter = (typeof COUNTERS)[number];
export const MAX_COUNT = 15;

/** Counters whose shots can carry an optional detail tag. */
export const TAGGED = ['driver', 'approach', 'putts'] as const;
export type Tagged = (typeof TAGGED)[number];

/** Detail chips per counter, in display order. Stored values; labels are in TAG_LABELS. */
export const SHOT_TAGS = {
  // far-left, far-right, long and short came with the tee-shot pad of the 상세 card.
  driver: ['fairway', 'left', 'right', 'far-left', 'far-right', 'long', 'short', 'ob-left', 'ob-right', 'whiff', 'mishit'],
  // close (붙음), in (칩인) and mishit came with 상세's 어프로치 (v28): the short shots of the same list.
  approach: ['green', 'short', 'long', 'left', 'right', 'bunker', 'hazard', 'whiff', 'close', 'in', 'mishit'],
  putts: ['in', 'short', 'long', 'left', 'right'],
} as const satisfies Record<Tagged, readonly string[]>;
export type ShotTag<K extends Tagged = Tagged> = (typeof SHOT_TAGS)[K][number];

export const TAG_LABELS: { [K in Tagged]: Record<ShotTag<K>, string> } = {
  driver: {
    fairway: '페어웨이', left: '좌', right: '우', 'far-left': '많이 좌', 'far-right': '많이 우', long: '길게', short: '짧게',
    'ob-left': '좌 OB', 'ob-right': '우 OB', whiff: '헛스윙', mishit: '뒤땅/토핑',
  },
  approach: {
    green: '온그린', short: '짧게', long: '길게', left: '좌', right: '우', bunker: '벙커', hazard: '해저드', whiff: '헛스윙',
    close: '붙음', in: '칩인', mishit: '뒤땅/토핑',
  },
  putts: { in: '들어감', short: '짧게', long: '길게', left: '좌', right: '우' },
};

/**
 * 상세's two parts of the middle count (v28). 세컨: the full shots toward the green after the tee shot, layups too.
 * 어프로치: the short shots around the green (chips, pitches, bunker shots). 기본 counts both as 그린까지.
 */
export const PARTS = ['second', 'short'] as const;
export type Part = (typeof PARTS)[number];
export const PART_LABELS: Record<Part, string> = { second: '세컨', short: '어프로치' };
export const isPart = (key: string): key is Part => (PARTS as readonly string[]).includes(key);

const OB_TAGS: readonly string[] = ['ob-left', 'ob-right'];

/** Per-shot tags: entry i belongs to shot i of that counter. Never longer than the count; no trailing nulls. */
export type ShotTags = { [K in Tagged]?: (ShotTag<K> | null)[] };

export interface Hole {
  par: Par;
  driver: number;
  approach: number;
  putts: number;
  ob: number;
  /** Penalty area drops, one penalty stroke each. Rounds saved before it existed read as 0. */
  hazard: number;
  mulligan: number;
  /** Times in a bunker (상세, v14): noted, never a stroke. Rounds saved before it existed read as 0. */
  bunker: number;
  /** Optional shot details. Missing when nothing is tagged, and in rounds saved before tags existed. */
  tags?: ShotTags;
  /** How many of the OB penalties were added by choosing an OB tag, so clearing the tag can take them back. */
  obByTag?: number;
  /**
   * The 어프로치 part of `approach` (v28), once the hole's split is known: entered or touched in 상세 (or said). 세컨 is
   * the rest. Missing on a hole entered in 기본 and in rounds saved before v28: the split is not known. 0 … approach.
   */
  short?: number;
}

export interface Round {
  version: 1;
  /** Local date the round started, YYYY-MM-DD. */
  date: string;
  current: number;
  holes: Hole[];
  /** When the round was last changed, ms since the epoch. Missing in rounds saved before it was added. */
  lastEdited?: number;
  /** Missing in rounds saved before courses could be chosen: those are DEFAULT_COURSE. */
  course?: RoundCourse;
  /**
   * Set by 라운드 마치기: the player has moved on from the hole being played, as 다음 홀 does on the other holes, so it
   * counts without a putt (a chip-in on the last hole). Recording on that hole again, or going to another, clears it.
   */
  closed?: true;
  /**
   * A past round entered as strokes per hole only (v44, 지난 라운드 넣기): each hole's strokes are kept in `approach`,
   * with no clubs, putts or penalties, so its stats count strokes and results only.
   */
  entered?: true;
}

export function emptyHole(par: Par = DEFAULT_PAR): Hole {
  return { par, driver: 0, approach: 0, putts: 0, ob: 0, hazard: 0, mulligan: 0, bunker: 0 };
}

export function localDate(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function newRound(now = new Date(), setup: { course: RoundCourse; pars: readonly Par[] } = { course: DEFAULT_COURSE, pars: COURSE_PARS }): Round {
  return { version: 1, date: localDate(now), current: 0, holes: setup.pars.map((par) => emptyHole(par)), course: { ...setup.course } };
}

/**
 * A past round entered as strokes per hole (v44): finished on every hole with strokes, dated `date`, on `setup`'s
 * course. v49: 0 is a hole left empty (not remembered), kept as a hole with no strokes, so it is not finished and counts
 * nowhere, as a hole skipped while recording; at least one hole has strokes. v50 (B1): `puttsPerHole` too, kept in the
 * hole's putts and the strokes before them in `approach`, so the saved form is as it was; 0 is no putts entered (as on
 * every entered round before v50), so a chip-in stays unknown. Putts are fewer than the hole's strokes: the tee shot is
 * no putt.
 */
export function enteredRound(date: string, setup: { course: RoundCourse; pars: readonly Par[] }, strokesPerHole: readonly number[], puttsPerHole: readonly number[] = setup.pars.map(() => 0)): Round {
  if (strokesPerHole.length !== setup.pars.length || puttsPerHole.length !== setup.pars.length) throw new Error('one count per hole');
  if (strokesPerHole.some((n) => !Number.isInteger(n) || n < 0 || n > 15)) throw new Error('0 to 15 strokes a hole');
  if (strokesPerHole.every((n) => n === 0)) throw new Error('strokes on at least one hole');
  if (puttsPerHole.some((n, i) => !Number.isInteger(n) || n < 0 || (n > 0 && n >= strokesPerHole[i]))) throw new Error('putts fewer than the strokes');
  return {
    version: 1,
    date,
    current: setup.pars.length - 1,
    holes: setup.pars.map((par, i) => ({ ...emptyHole(par), approach: strokesPerHole[i] - puttsPerHole[i], putts: puttsPerHole[i] })),
    course: { ...setup.course },
    closed: true,
    entered: true,
  };
}

export function isTagged(key: Counter): key is Tagged {
  return (TAGGED as readonly string[]).includes(key);
}

export function isShotTag<K extends Tagged>(key: K, tag: unknown): tag is ShotTag<K> {
  return (SHOT_TAGS[key] as readonly unknown[]).includes(tag);
}

export function tagAt<K extends Tagged>(hole: Hole, key: K, index: number): ShotTag<K> | null {
  return (hole.tags?.[key]?.[index] as ShotTag<K> | undefined) ?? null;
}

/** Writes one counter's tag list, keeping the hole free of empty lists, trailing nulls and a zero OB link. */
function withTags<K extends Tagged>(hole: Hole, key: K, list: (ShotTag<K> | null)[], ob = hole.ob, obByTag = hole.obByTag ?? 0): Hole {
  const trimmed = list.slice(0, hole[key]);
  while (trimmed.length && trimmed[trimmed.length - 1] === null) trimmed.pop();
  const tags: ShotTags = { ...hole.tags };
  if (trimmed.length) (tags as Record<K, (ShotTag<K> | null)[]>)[key] = trimmed;
  else delete tags[key];
  const out: Hole = { ...hole, ob };
  delete out.tags;
  delete out.obByTag;
  if (Object.keys(tags).length) out.tags = tags;
  const link = Math.min(obByTag, ob);
  if (link > 0) out.obByTag = link;
  return out;
}

const obTagCount = (hole: Hole) => (hole.tags?.driver ?? []).filter((t) => t !== null && OB_TAGS.includes(t)).length;

/**
 * Tags shot `index` of a counter (null clears it). An OB tag adds one OB penalty unless the OB counter already
 * covers every OB-tagged tee shot; clearing it takes back only a penalty a tag added.
 */
export function setTag<K extends Tagged>(hole: Hole, key: K, index: number, tag: ShotTag<K> | null): Hole {
  if (!Number.isInteger(index) || index < 0 || index >= hole[key]) return hole;
  if (tag !== null && !isShotTag(key, tag)) return hole;
  const before = tagAt(hole, key, index);
  if (before === tag) return hole;
  const list = Array.from({ length: Math.max(index + 1, hole.tags?.[key]?.length ?? 0) }, (_, i) => tagAt(hole, key, i));
  list[index] = tag;
  let ob = hole.ob;
  let link = hole.obByTag ?? 0;
  const wasOb = before !== null && OB_TAGS.includes(before);
  const isOb = tag !== null && OB_TAGS.includes(tag);
  if (isOb && !wasOb && ob < obTagCount(hole) + 1 && ob < MAX_COUNT) {
    ob += 1;
    link += 1;
  } else if (wasOb && !isOb && link > 0) {
    ob -= 1;
    link -= 1;
  }
  return withTags(hole, key, list, ob, link);
}

/** The tee shot's result on the 상세 pad: the first drive's tag. */
export function teeTag(hole: Hole): ShotTag<'driver'> | null {
  return tagAt(hole, 'driver', 0);
}

/** Sets the tee shot's result (null clears it). A result with no drive counted yet counts the tee shot first. */
export function setTeeTag(hole: Hole, tag: ShotTag<'driver'> | null): Hole {
  if (tag === null) return hole.driver ? setTag(hole, 'driver', 0, null) : hole;
  return setTag(hole.driver ? hole : bump(hole, 'driver', 1), 'driver', 0, tag);
}

/* ---------- 세컨 and 어프로치 (v28): the middle count split in two on a hole ---------- */

/** Whether the hole's split is known (see Hole.short). */
export const isSplit = (h: Pick<Hole, 'short'>): boolean => h.short !== undefined;
/** 어프로치: none on a hole whose split is not known. */
export const shortOf = (h: Hole): number => h.short ?? 0;
/** 세컨: the middle count less its 어프로치, so all of it on a hole whose split is not known. */
export const secondOf = (h: Hole): number => h.approach - shortOf(h);
export const partOf = (h: Hole, part: Part): number => (part === 'second' ? secondOf(h) : shortOf(h));

/**
 * The middle count's shots are one tag list, 세컨 first, then 어프로치. One shot more at `at` (untagged; the details
 * after it move along with their shots), or the shot at `at` taken out with its detail.
 */
function withShot(h: Hole, at: number): Hole {
  const list = h.tags?.approach ?? [];
  const next = at < list.length ? [...list.slice(0, at), null, ...list.slice(at)] : list.slice();
  return withTags({ ...h, approach: h.approach + 1 }, 'approach', next);
}

function withoutShot(h: Hole, at: number): Hole {
  const list = h.tags?.approach ?? [];
  return withTags({ ...h, approach: h.approach - 1 }, 'approach', [...list.slice(0, at), ...list.slice(at + 1)]);
}

/**
 * One 세컨 or 어프로치 more or less (`delta` times). 세컨 changes the middle count only; 어프로치 changes both it and
 * itself. A change records the hole's split, all of it 세컨 until then; with nothing changed the hole stays as it was.
 */
export function bumpPart(hole: Hole, part: Part, delta: number): Hole {
  let h: Hole = isSplit(hole) ? hole : { ...hole, short: 0 };
  let changed = false;
  for (let d = delta; d !== 0; d -= Math.sign(d)) {
    if (d > 0 ? h.approach >= MAX_COUNT : partOf(h, part) === 0) break;
    if (part === 'second') h = d > 0 ? withShot(h, secondOf(h)) : withoutShot(h, secondOf(h) - 1);
    else h = d > 0 ? { ...withShot(h, h.approach), short: shortOf(h) + 1 } : { ...withoutShot(h, h.approach - 1), short: shortOf(h) - 1 };
    changed = true;
  }
  return changed ? h : hole;
}

/**
 * Sets 세컨 or 어프로치 to `n` (the long press, a spoken number), within 15 on the middle count. On a hole whose split
 * is not known it records it even when `n` is already the count: 어프로치 0 says all of it was 세컨.
 */
export function setPart(hole: Hole, part: Part, n: number): Hole {
  const h: Hole = isSplit(hole) ? hole : { ...hole, short: 0 };
  const other = part === 'second' ? shortOf(h) : secondOf(h);
  const target = Math.max(0, Math.min(Math.round(n), MAX_COUNT - other));
  // `h` itself when the count is already right: the hole as it was, or with its split now recorded.
  return bumpPart(h, part, target - partOf(h, part));
}

export function bump(hole: Hole, key: Counter, delta: number): Hole {
  // 기본's 그린까지 on a split hole (v28): a shot more or less is a 세컨, and once 세컨 is 0 a shot less is an 어프로치,
  // so the middle count never drops below its 어프로치.
  if (key === 'approach' && isSplit(hole)) {
    let h = hole;
    for (let d = delta; d !== 0; d -= Math.sign(d)) {
      const next = d > 0 || secondOf(h) > 0 ? bumpPart(h, 'second', Math.sign(d)) : bumpPart(h, 'short', -1);
      if (next === h) break;
      h = next;
    }
    return h;
  }
  const next = Math.min(MAX_COUNT, Math.max(0, hole[key] + delta));
  if (next === hole[key]) return hole;
  let out: Hole = { ...hole, [key]: next };
  if (next < hole[key] && isTagged(key) && (hole.tags?.[key]?.length ?? 0) > next) {
    // The last shot goes with its tag, and with any OB penalty that tag added.
    for (let i = hole[key] - 1; i >= next; i--) out = setTag({ ...out, [key]: i + 1 }, key, i, null);
    out = withTags({ ...out, [key]: next }, key, out.tags?.[key] ?? []);
  } else if (key === 'ob' && (out.obByTag ?? 0) > next) {
    out = withTags(out, 'driver', out.tags?.driver ?? []);
  }
  return out;
}

/** Strokes on the card: every shot plus one penalty stroke per OB and per hazard. */
export function strokes(h: Hole): number {
  return h.driver + h.approach + h.putts + h.ob + h.hazard;
}

/** A hole counts as played once a shot or penalty is entered. Mulligans alone do not. */
export function played(h: Hole): boolean {
  return strokes(h) > 0;
}

/** A round left untouched this long is offered to continue or replace on load. */
export const STALE_MS = 12 * 60 * 60 * 1000;

/** A recorded round whose last edit is 12 hours old, or, without lastEdited, one started on an earlier day. */
export function isStale(round: Round, now = new Date()): boolean {
  if (!round.holes.some((x) => played(x) || x.mulligan > 0)) return false;
  if (round.lastEdited !== undefined) return now.getTime() - round.lastEdited >= STALE_MS;
  return round.date !== localDate(now);
}

/**
 * A hole counts toward totals and analysis once it is finished: holed with a putt, or left for another hole or by
 * 라운드 마치기 (a chip-in has no putt). The hole being played without a putt yet is in progress, so a tee shot alone
 * never shows as an eagle.
 */
export function finished(round: Round, index: number): boolean {
  const h = round.holes[index];
  return played(h) && (h.putts > 0 || index !== round.current || round.closed === true);
}

/** Green in regulation: on the green (at least one putt) in par minus two strokes, penalty strokes included. */
export function gir(h: Hole): boolean {
  return h.putts > 0 && h.driver + h.approach + h.ob + h.hazard <= h.par - 2;
}

export interface Totals {
  holes: number;
  par: number;
  strokes: number;
  putts: number;
  driver: number;
  approach: number;
  ob: number;
  hazard: number;
  mulligan: number;
}

/** Totals of the finished holes in [start, end). Mulligans count on every hole. */
export function totals(round: Round, start = 0, end = round.holes.length): Totals {
  const t: Totals = { holes: 0, par: 0, strokes: 0, putts: 0, driver: 0, approach: 0, ob: 0, hazard: 0, mulligan: 0 };
  for (let i = start; i < end; i++) {
    const h = round.holes[i];
    t.mulligan += h.mulligan;
    if (!finished(round, i)) continue;
    t.holes += 1;
    t.par += h.par;
    t.strokes += strokes(h);
    t.putts += h.putts;
    t.driver += h.driver;
    t.approach += h.approach;
    t.ob += h.ob;
    t.hazard += h.hazard;
  }
  return t;
}

export type ScoreName = 'eagle' | 'birdie' | 'par' | 'bogey' | 'double' | 'triple';
export const SCORE_LABELS: Record<ScoreName, string> = {
  eagle: '이글 이하',
  birdie: '버디',
  par: '파',
  bogey: '보기',
  double: '더블 보기',
  triple: '트리플 이상',
};

/** A hole's score in the words golfers use, for the score badge: 홀인원, 알바트로스 … 쿼드러플 보기, then +n. */
export function scoreWord(strokes: number, par: number): string {
  if (strokes === 1) return '홀인원';
  const d = strokes - par;
  if (d <= -3) return '알바트로스';
  const words: Record<number, string> = { [-2]: '이글', [-1]: '버디', 0: '파', 1: '보기', 2: '더블 보기', 3: '트리플 보기', 4: '쿼드러플 보기' };
  return words[d] ?? `+${d}`;
}

/**
 * The score badge's word under its number (v29): two syllables at most, so it fits the 60px ring at 13px and with 큰 글씨
 * at 15px ("쿼드러플" spilled out, "트리플" and "알바트로스" touched or crossed it). 이글 to 더블 in words, 더블 without 보기
 * as on the scorecard's marks; past them the score against par, as golfers write it on a card: −3, +3, +4 …
 * 홀인원 the badge shows alone, in place of the number it already says (main.ts).
 */
export function badgeWord(strokes: number, par: number): string {
  // v39: Ace and Par in golf's own words; every other score against par, as a card writes it (the user: the long English
  // words broke the badge, "+2" is fine). The spoken name keeps the whole word (scoreWord).
  if (strokes === 1) return 'Ace';
  const d = strokes - par;
  if (d === 0) return 'Par';
  return d > 0 ? `+${d}` : `−${-d}`;
}

export function scoreName(toPar: number): ScoreName {
  if (toPar <= -2) return 'eagle';
  if (toPar === -1) return 'birdie';
  if (toPar === 0) return 'par';
  if (toPar === 1) return 'bogey';
  if (toPar === 2) return 'double';
  return 'triple';
}

export type Area = 'driver' | 'approach' | 'putts' | 'penalty';
/** The middle count is 그린까지 (v28; 아이언 in v20–v26, 어프로치 before): every shot after the tee shot until the green. */
export const AREA_LABELS: Record<Area, string> = { driver: '티샷', approach: '그린까지', putts: '퍼트', penalty: '벌타' };

/** Green in regulation by the split (v28): putted, no 어프로치, on in 티샷 + 세컨 (penalties too) ≤ Par−2. */
export function splitGir(h: Hole): boolean {
  return isSplit(h) && h.putts > 0 && shortOf(h) === 0 && h.driver + h.approach + h.ob + h.hazard <= h.par - 2;
}

/** An up and down (v28): one 어프로치, then one putt, or none when it went in. */
export function upAndDown(h: Hole): boolean {
  return isSplit(h) && shortOf(h) === 1 && h.putts <= 1;
}

/** What the split holes add to the analysis (v28). The combined numbers stay as they are. */
export interface SplitStats {
  /** Finished holes whose split is known. */
  holes: number;
  /** 세컨 and 어프로치 shots on them. */
  second: number;
  short: number;
  /** Strokes over their own pattern, never offset by a better hole: 세컨 against Par−3, 어프로치 against none. */
  lost: Record<Part, number>;
  /** Greens in regulation by the split (splitGir). */
  gir: number;
  /** Holes with an 어프로치 (chances), and the up and downs among them. */
  upDown: { made: number; chances: number };
}

export interface Analysis {
  totals: Totals;
  front: Totals;
  back: Totals;
  toPar: number;
  /** An entered round (v44): only strokes and results count; putts, greens, penalties and areas are not known. */
  entered: boolean;
  /**
   * Finished holes whose putts are known, over which putts and greens count: every finished hole of a round recorded
   * hole by hole; on an entered round (v50, B1) those entered with putts.
   */
  puttHoles: number;
  puttsPerHole: number;
  onePutts: number;
  threePutts: number;
  girHoles: number;
  distribution: Record<ScoreName, number>;
  byPar: { par: Par; holes: number; average: number }[];
  /** Strokes over a regulation pattern (one tee shot, par−3 approaches, two putts) per area, never offset by a better hole. Penalties are OB and hazard strokes. */
  lost: Record<Area, number>;
  /** Areas with the most lost strokes; several when tied, empty when nothing was lost. */
  worstAreas: Area[];
  best: { hole: number; toPar: number } | null;
  worst: { hole: number; toPar: number } | null;
  /** Tag counts on finished holes; null when no finished hole has a tag. */
  details: Details | null;
  /** The split holes' own numbers (v28). */
  split: SplitStats;
}

/**
 * Tag counts by club. The middle count's: on a split hole under 세컨 or 어프로치 by which shot carries the tag, and
 * under 그린까지 (`approach`) on a hole whose split is not known (v28).
 */
export type Details = { [K in Tagged]: Partial<Record<ShotTag<K>, number>> } & { [P in Part]: Partial<Record<ShotTag<'approach'>, number>> };

function details(round: Round): Details | null {
  const out: Details = { driver: {}, approach: {}, second: {}, short: {}, putts: {} };
  let any = false;
  for (const [i, h] of round.holes.entries()) {
    if (!finished(round, i)) continue;
    for (const key of TAGGED) {
      for (const [k, tag] of (h.tags?.[key] ?? []).entries()) {
        if (tag === null) continue;
        const bucket = key === 'approach' && isSplit(h) ? (k < secondOf(h) ? 'second' : 'short') : key;
        const counts = out[bucket] as Record<string, number>;
        counts[tag] = (counts[tag] ?? 0) + 1;
        any = true;
      }
    }
  }
  return any ? out : null;
}

function splitStats(round: Round): SplitStats {
  const s: SplitStats = { holes: 0, second: 0, short: 0, lost: { second: 0, short: 0 }, gir: 0, upDown: { made: 0, chances: 0 } };
  for (const [i, h] of round.holes.entries()) {
    if (!finished(round, i) || !isSplit(h)) continue;
    s.holes += 1;
    s.second += secondOf(h);
    s.short += shortOf(h);
    s.lost.second += Math.max(0, secondOf(h) - (h.par - 3));
    s.lost.short += shortOf(h);
    if (splitGir(h)) s.gir += 1;
    if (shortOf(h) > 0) {
      s.upDown.chances += 1;
      if (upAndDown(h)) s.upDown.made += 1;
    }
  }
  return s;
}

/** One hole of a nine as the summary's strip has it (v64): its number, and its strokes and score against par once finished. */
export interface HoleToPar { hole: number; strokes: number | null; toPar: number | null }

/**
 * Every hole against its par, a nine at a time, for the summary's strip (v64). An unrecorded hole keeps its place with no
 * score; a nine with nothing recorded is left out. `start` is the nine's first index.
 */
export function holesToPar(round: Round): { start: number; holes: HoleToPar[] }[] {
  const nines: { start: number; holes: HoleToPar[] }[] = [];
  for (let start = 0; start < round.holes.length; start += 9) {
    const holes = round.holes.slice(start, start + 9).map((h, k): HoleToPar => {
      if (!finished(round, start + k)) return { hole: start + k + 1, strokes: null, toPar: null };
      return { hole: start + k + 1, strokes: strokes(h), toPar: strokes(h) - h.par };
    });
    if (holes.some((h) => h.strokes !== null)) nines.push({ start, holes });
  }
  return nines;
}

export function analyze(round: Round): Analysis {
  const holes = round.holes;
  const all = totals(round);
  const distribution: Record<ScoreName, number> = { eagle: 0, birdie: 0, par: 0, bogey: 0, double: 0, triple: 0 };
  const lost: Record<Area, number> = { driver: 0, approach: 0, putts: 0, penalty: 0 };
  let onePutts = 0;
  let threePutts = 0;
  let girHoles = 0;
  let best: { hole: number; toPar: number } | null = null;
  let worst: { hole: number; toPar: number } | null = null;

  for (const [i, h] of holes.entries()) {
    if (!finished(round, i)) continue;
    const diff = strokes(h) - h.par;
    distribution[scoreName(diff)] += 1;
    if (h.putts === 1) onePutts += 1;
    if (h.putts >= 3) threePutts += 1;
    if (gir(h)) girHoles += 1;
    lost.driver += Math.max(0, h.driver - 1);
    lost.approach += Math.max(0, h.approach - (h.par - 3));
    lost.putts += Math.max(0, h.putts - 2);
    lost.penalty += h.ob + h.hazard;
    if (!best || diff < best.toPar) best = { hole: i + 1, toPar: diff };
    if (!worst || diff > worst.toPar) worst = { hole: i + 1, toPar: diff };
  }
  // With every hole at the same score there is no best or worst hole to point at.
  const spread = best !== null && worst !== null && best.toPar !== worst.toPar;

  const byPar = PARS.map((par) => {
    const list = holes.filter((h, i) => h.par === par && finished(round, i));
    const sum = list.reduce((s, h) => s + strokes(h), 0);
    return { par, holes: list.length, average: list.length ? sum / list.length : 0 };
  });

  const most = Math.max(...Object.values(lost));
  const worstAreas = most > 0 ? (Object.keys(lost) as Area[]).filter((area) => lost[area] === most) : [];
  // v50 (B1): an entered hole with no putts entered holds 0 (none known), so it is never a one- or three-putt or a green
  // in regulation; only the holes with putts make the average.
  const puttHoles = round.entered === true ? holes.filter((x, i) => finished(round, i) && x.putts > 0).length : all.holes;

  return {
    totals: all,
    front: totals(round, 0, 9),
    back: totals(round, 9),
    toPar: all.strokes - all.par,
    entered: round.entered === true,
    puttHoles,
    puttsPerHole: puttHoles ? all.putts / puttHoles : 0,
    onePutts,
    threePutts,
    girHoles,
    distribution,
    byPar,
    lost,
    worstAreas,
    best: spread ? best : null,
    worst: spread ? worst : null,
    details: details(round),
    split: splitStats(round),
  };
}

export function formatToPar(n: number): string {
  if (n === 0) return 'E';
  return n > 0 ? `+${n}` : `${n}`;
}

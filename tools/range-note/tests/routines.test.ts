import { describe, expect, it } from 'vitest';
import {
  buildRoutine, findRoutine, isMyRoutine, isRoutineStep, MY_ROUTINES_MAX, parseMyRoutines, routineBalls, ROUTINES, setMyRoutines, STEPS_MAX,
  type Routine, type StepDraft,
} from '../src/routines';

describe('practice routines (v5)', () => {
  it('are each a named list of steps, a known club and a number of balls with a focus, ids unique', () => {
    expect(new Set(ROUTINES.map((r) => r.id)).size).toBe(ROUTINES.length);
    for (const routine of ROUTINES) {
      expect(routine.title.length, routine.id).toBeGreaterThan(0);
      expect(routine.steps.length, routine.id).toBeGreaterThanOrEqual(3);
      expect(routine.steps.every(isRoutineStep), routine.id).toBe(true);
    }
  });

  it('keep a session between 50 and 100 balls, as range coaches advise', () => {
    for (const routine of ROUTINES) {
      expect(routineBalls(routine), routine.id).toBeGreaterThanOrEqual(50);
      expect(routineBalls(routine), routine.id).toBeLessThanOrEqual(100);
    }
  });

  it('start and end the basic one with wedges, the driver in the middle', () => {
    const basic = findRoutine('basic-100')!;
    expect(routineBalls(basic)).toBe(100);
    expect(['aw', 'sw', 'pw']).toContain(basic.steps[0].club);
    expect(['aw', 'sw', 'pw']).toContain(basic.steps.at(-1)!.club);
    const driver = basic.steps.findIndex((s) => s.club === 'dr');
    expect(driver).toBeGreaterThan(0);
    expect(driver).toBeLessThan(basic.steps.length - 1);
    expect(findRoutine('nope')).toBeNull();
  });

  it('say their balls in their titles, which the picker shows with only the steps\' number', () => {
    for (const routine of ROUTINES) expect(routine.title, routine.id).toContain(`${routineBalls(routine)}구`);
  });

  it('give their own note examples, when they do, for both kinds', () => {
    for (const routine of ROUTINES.filter((r) => r.notes)) {
      expect(routine.notes!.feel, routine.id).toMatch(/^예: ./);
      expect(routine.notes!.fix, routine.id).toMatch(/^예: ./);
    }
  });

  it('make the low point one of its drills: a punch first, a towel behind and a coin ahead, the lead foot, full swings last', () => {
    const low = findRoutine('low-point-80')!;
    const focus = low.steps.map((s) => s.focus);
    expect(focus[0]).toContain('펀치');
    expect(focus.some((f) => f.includes('수건'))).toBe(true);
    expect(focus.some((f) => f.includes('동전'))).toBe(true);
    expect(focus.some((f) => f.includes('왼발'))).toBe(true);
    expect(focus.at(-1)).toContain('풀스윙');
    // Irons and the pitching wedge, the clubs hit off the mat, whose low point is ahead of the ball.
    expect(low.steps.every((s) => s.club.endsWith('i') || s.club === 'pw')).toBe(true);
    expect(low.notes?.fix).toContain('공 뒤');
  });

  it('make the direction one aim before it swings: a stick by the feet, the face on a spot before the feet, the ball started over it, the fairway as 가운데, a new target each ball', () => {
    const direction = findRoutine('direction-80')!;
    const focus = direction.steps.map((s) => s.focus);
    expect(focus[0]).toContain('평행');
    const aim = focus.findIndex((f) => f.includes('페이스 먼저'));
    const start = focus.findIndex((f) => f.includes('출발'));
    expect(aim).toBeGreaterThanOrEqual(0);
    expect(start).toBeGreaterThan(aim);
    expect(direction.steps.find((s) => s.club === 'dr')?.focus).toContain('가운데');
    expect(focus.at(-1)).toContain('목표를 바꾸');
    // The note asks how the ball started and how it bent, which a path drill would need to know.
    expect(direction.notes?.feel).toContain('출발');
    expect(direction.notes?.fix).toContain('휨');
  });

  it('make the sequence one feel the lower body lead: feet together first, a step at the top, the weight to the lead foot with the elbow in, the hips first on the driver, a practice swing before each ball last', () => {
    const sequence = findRoutine('sequence-80')!;
    const focus = sequence.steps.map((s) => s.focus);
    // Pete Cowen's drill as he gives it: a 7-iron, ten balls, the feet together.
    expect(sequence.steps[0]).toMatchObject({ club: '7i', balls: 10 });
    expect(focus[0]).toContain('발 모으고');
    const step = focus.findIndex((f) => f.includes('왼발 딛고'));
    const shift = focus.findIndex((f) => f.includes('왼발로 체중'));
    expect(step).toBeGreaterThan(0);
    expect(shift).toBeGreaterThan(step);
    expect(sequence.steps.find((s) => s.club === 'dr')?.focus).toContain('골반 먼저');
    expect(focus.at(-1)).toContain('빈스윙');
    // The note asks what moved first and what the ball did; the app judges neither.
    expect(sequence.notes?.feel).toContain('왼발');
    expect(sequence.notes?.fix).toContain('어깨가 먼저');
  });

  it('make the address one set up before it swings: the right hand hung for the distance, the ball where the practice swing brushed, the hips folded, then on the driver the thighs\' line and its own order', () => {
    const address = findRoutine('address-70')!;
    const focus = address.steps.map((s) => s.focus);
    expect(focus[0]).toContain('오른손 늘어뜨려');
    const ball = focus.findIndex((f) => f.includes('스친 자리'));
    const posture = focus.findIndex((f) => f.includes('엉덩이부터 접고'));
    expect(ball).toBeGreaterThan(0);
    expect(posture).toBeGreaterThan(ball);
    // The driver twice in a row, the thighs' line before its own order (the second on a row of its own, v8).
    expect(address.steps.filter((s) => s.club === 'dr').map((s) => s.focus)).toEqual([expect.stringContaining('허벅지'), expect.stringContaining('손만 왼쪽으로')]);
    expect(address.steps.at(-1)?.club).toBe('dr');
    // The note asks what the setup changed: where the hand hung, where the thighs pointed.
    expect(address.notes?.feel).toContain('손을 늘어뜨리니');
    expect(address.notes?.fix).toContain('허벅지 선');
  });

  it('make the driver one decide behind the ball and take one feel to it (v18): v5\'s clubs and balls, balance, tempo and tension in turn, then the driver, and a good ball kept to end on', () => {
    const driver = findRoutine('driver-60')!;
    // The clubs and balls are v5's, so a session under way keeps its step.
    expect(driver.steps.map((s) => [s.club, s.balls])).toEqual([['9i', 10], ['ut', 10], ['3w', 10], ['dr', 25], ['pw', 5]]);
    const focus = driver.steps.map((s) => s.focus);
    // Vision54's BTT in its order: balance, tempo, tension.
    expect(focus[0]).toContain('피니시에서 3초');
    expect(focus[1]).toContain('템포 소리 3:1');
    expect(focus[2]).toContain('힘을 빼고');
    // The Think Box behind the ball, one feel in the Play Box.
    expect(driver.steps.find((s) => s.club === 'dr')?.focus).toBe('뒤에서 정하고, 들어서면 느낌 하나로');
    // The Memory Box: the last ball thought of is a good one.
    expect(focus.at(-1)).toContain('좋았던 공');
    expect(driver.summary).toContain('느낌 하나');
    // The note asks whether the ball was decided before it was hit; the app judges neither.
    expect(driver.notes?.feel).toContain('뒤에서 정하고');
    expect(driver.notes?.fix).toContain('생각이 바뀐');
  });
});

describe('routines made on the phone (v8)', () => {
  const step = (club: StepDraft['club'], balls: string, focus = ''): StepDraft => ({ club, balls, focus });

  it('are built from the editor\'s words: the name and each line folded, balls as typed, and one club twice allowed', () => {
    expect(buildRoutine('my-1', '  웨지   거리감 ', [step('sw', '20', ' 30m   캐리 '), step('sw', ' 10 ')])).toEqual({
      ok: true,
      routine: { id: 'my-1', title: '웨지 거리감', summary: '', steps: [{ club: 'sw', balls: 20, focus: '30m 캐리' }, { club: 'sw', balls: 10, focus: '' }] },
    });
  });

  it('are refused with what is wrong, said for its step', () => {
    expect(buildRoutine('my-1', ' ', [step('sw', '20')])).toEqual({ ok: false, error: '이름을 적어 주세요.' });
    expect(buildRoutine('my-1', '웨지', [])).toEqual({ ok: false, error: '단계를 하나 이상 더해 주세요.' });
    expect(buildRoutine('my-1', '웨지', [step('sw', '20'), step('pw', '0')])).toEqual({ ok: false, error: '2단계 공은 1부터 100 사이로 적어 주세요.' });
    for (const typed of ['101', '2.5', '', '-3', '1e2']) expect(buildRoutine('my-1', '웨지', [step('sw', typed)]), typed).toMatchObject({ ok: false });
    expect(buildRoutine('my-1', '웨지', Array.from({ length: STEPS_MAX + 1 }, () => step('sw', '5')))).toMatchObject({ ok: false });
  });

  it('are read back strictly, and looked up with the presets once the page sets them', () => {
    const made = (buildRoutine('my-a', '웨지', [step('sw', '20', '30m')]) as { routine: Routine }).routine;
    expect(parseMyRoutines(JSON.parse(JSON.stringify([made])))).toEqual([made]);
    expect(parseMyRoutines([])).toEqual([]);
    expect(parseMyRoutines([made, made])).toBeNull();
    expect(parseMyRoutines([{ ...made, id: 'basic-100' }])).toBeNull();
    expect(parseMyRoutines([{ ...made, title: '' }])).toBeNull();
    expect(parseMyRoutines([{ ...made, steps: [] }])).toBeNull();
    expect(parseMyRoutines([{ ...made, steps: [{ club: 'x', balls: 1, focus: '' }] }])).toBeNull();
    expect(parseMyRoutines([{ ...made, steps: [{ club: 'sw', balls: 0, focus: '' }] }])).toBeNull();
    expect(parseMyRoutines(Array.from({ length: MY_ROUTINES_MAX + 1 }, (_, i) => ({ ...made, id: `my-${i}` })))).toBeNull();
    expect(parseMyRoutines({})).toBeNull();
    expect(findRoutine('my-a')).toBeNull();
    setMyRoutines([made]);
    expect(findRoutine('my-a')).toEqual(made);
    expect(findRoutine('basic-100')?.title).toBe('기본 100구');
    setMyRoutines([]);
    expect(isMyRoutine('my-a')).toBe(true);
    expect(isMyRoutine('basic-100')).toBe(false);
  });
});

describe('the presets read back (v22)', () => {
  it('say for every step why it is there and how to tell it went right, and what each reads first', () => {
    for (const routine of ROUTINES) {
      expect(['direction', 'contact', 'both'], routine.id).toContain(routine.measure);
      for (const [i, step] of routine.steps.entries()) {
        expect(step.why?.length ?? 0, `${routine.id} ${i + 1}`).toBeGreaterThan(0);
        expect(step.check?.length ?? 0, `${routine.id} ${i + 1}`).toBeGreaterThan(0);
        expect(step.check!.length, `${routine.id} ${i + 1}: one short line on the strip`).toBeLessThanOrEqual(24);
      }
    }
    // The direction and driver routines read where the balls went; the drills read how they were struck.
    expect(ROUTINES.map((r) => [r.id, r.measure])).toEqual([
      ['basic-100', 'both'], ['low-point-80', 'contact'], ['direction-80', 'direction'], ['sequence-80', 'contact'],
      ['address-70', 'contact'], ['short-70', 'contact'], ['driver-60', 'direction'], ['driver-5510', 'direction'],
      ['irons-80', 'contact'], ['trajectory-60', 'contact'], ['shape-60', 'direction'], ['pressure-70', 'direction'],
    ]);
  });

  it('use only the placeholders a step\'s end fills, and say a count and ask for the feel rather than judge a ball', () => {
    for (const routine of ROUTINES) {
      const review = routine.review ?? {};
      const lines = [...Object.values(review.miss ?? {}), review.missAny, review.side, review.good, review.few].filter((x): x is string => !!x);
      for (const line of lines) {
        for (const key of line.match(/\{\w+\}/g) ?? []) expect(['{n}', '{side}', '{pct}', '{m}', '{k}'], `${routine.id}: ${line}`).toContain(key);
      }
      if (review.good) expect(review.good, routine.id).toMatch(/^(실수 \{m\}구|가운데 \{pct\}%): .*느낀 점에 (적어 두세요|남기세요)/);
    }
  });
});

describe('the presets of v25 and the steps\' videos', () => {
  it('end the driver at twenty balls, 5 · 5 · 10 in a row, with wedges first and last (이동환\'s 5-5-10)', () => {
    const r = findRoutine('driver-5510')!;
    const drivers = r.steps.filter((s) => s.club === 'dr');
    expect(drivers.map((s) => s.balls)).toEqual([5, 5, 10]);
    const first = r.steps.findIndex((s) => s.club === 'dr');
    expect(r.steps.slice(first, first + 3).every((s) => s.club === 'dr')).toBe(true);
    expect(['aw', 'sw', 'pw']).toContain(r.steps[0].club);
    expect(['aw', 'sw', 'pw']).toContain(r.steps.at(-1)!.club);
    expect(drivers[0].focus).toContain('거꾸로');
    expect(drivers[1].focus).toContain('80~90%');
    expect(drivers.every((s) => s.why?.includes('이동환'))).toBe(true);
  });

  it('take three heights with irons and never a curve: the hands at the ribs low, over the head high, a height called each ball last', () => {
    const r = findRoutine('trajectory-60')!;
    const focus = r.steps.map((s) => s.focus);
    expect(r.steps.every((s) => s.club.endsWith('i'))).toBe(true);
    expect(focus.some((f) => f.includes('갈비뼈'))).toBe(true);
    expect(focus.some((f) => f.includes('머리 위'))).toBe(true);
    expect(focus.at(-1)).toContain('정하고');
    for (const step of r.steps) expect(`${step.focus} ${step.why}`, step.focus).not.toMatch(/드로우|페이드/);
  });

  it('curve both ways from the setup, a draw and its mirror, then alternated, so it takes the player for neither a slicer nor a hooker', () => {
    const r = findRoutine('shape-60')!;
    const [, draw, fade, both] = r.steps;
    expect(draw.focus).toMatch(/^드로우: 몸은 목표 오른쪽/);
    expect(fade.focus).toMatch(/^페이드: 몸은 목표 왼쪽/);
    expect(draw.check).toBe('오른쪽 출발, 왼쪽으로 휘면 성공');
    expect(fade.check).toBe('왼쪽 출발, 오른쪽으로 휘면 성공');
    expect(both.focus).toContain('드로우 · 페이드');
    // A ball bent back to the target is 가운데.
    expect(r.measure).toBe('direction');
    expect(r.review?.few).toContain('휘어 들어온 공을 가운데로');
  });

  it('put no condition on the pressure finish\'s first half and one on every step of its second (Lawrence 2014)', () => {
    const r = findRoutine('pressure-70')!;
    const half = r.steps.findIndex((s) => s.why?.includes('부담을 걸어요'));
    expect(half).toBeGreaterThan(0);
    for (const step of r.steps.slice(0, half)) expect(step.focus, step.focus).not.toMatch(/연속|\d+구를 목표/);
    for (const step of r.steps.slice(half)) expect(step.check, step.focus).toMatch(/연속|이상이면/);
    expect(r.steps[0].why).toContain('Lawrence 2014');
  });

  it('link a step only to a YouTube video named by its channel, each video once', () => {
    const videos = ROUTINES.flatMap((r) => r.steps.flatMap((s) => (s.video ? [s.video] : [])));
    expect(videos).toHaveLength(16);
    for (const v of videos) {
      expect(v.url).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/);
      expect(v.by.length, v.url).toBeGreaterThan(0);
    }
    expect(new Set(videos.map((v) => v.url)).size).toBe(videos.length);
    // The drills they show: the towel, the alignment stick, the step, Harmon's hanging hand, the stance for both curves.
    const at = (id: string, i: number) => findRoutine(id)!.steps[i].video;
    expect(at('low-point-80', 1)).toEqual({ url: 'https://www.youtube.com/watch?v=raX0f4iwOWM', by: 'HackMotion' });
    expect(at('direction-80', 0)?.by).toBe('Titleist');
    expect(at('sequence-80', 1)?.by).toBe('Padraig Harrington');
    expect(at('address-70', 0)?.by).toBe('Golf Digest');
    expect(at('shape-60', 3)).toEqual({ url: 'https://www.youtube.com/watch?v=PKqYjgypqdw', by: 'SBS Golf' });
    expect(at('low-point-80', 0)).toBeUndefined();
  });

  it('keep no video on a routine made on the phone: only its club, balls and focus are read back', () => {
    const read = parseMyRoutines([{ id: 'my-v', title: '영상', steps: [{ club: '7i', balls: 10, focus: '', video: { url: 'https://example.com', by: 'x' } }] }]);
    expect(read?.[0].steps[0]).toEqual({ club: '7i', balls: 10, focus: '' });
  });
});

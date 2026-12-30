import { describe, expect, it } from 'vitest';
import { hourOf, PLACE_KEY, PLACES, Sky, sunAt, WEATHER_KEY, weatherOf } from '../src/sky';

const kst = (text: string) => new Date(`${text}:00+09:00`);
function box(start: Record<string, string> = {}): Storage {
  const held = new Map(Object.entries(start));
  return { getItem: (k: string) => held.get(k) ?? null, setItem: (k: string, v: string) => void held.set(k, v), removeItem: (k: string) => void held.delete(k) } as unknown as Storage;
}

describe('the hour', () => {
  // Sunrise and sunset in Seoul as Open-Meteo gives them, to a minute.
  it.each([['2026-12-30T07:46', true], ['2026-12-30T17:22', false], ['2026-06-21T05:11', true], ['2026-06-21T19:56', false]])('has the sun at the horizon at %s in Seoul', (time, rising) => {
    const sun = sunAt(kst(time), 37.57, 126.98);
    expect(Math.abs(sun.height + 0.83)).toBeLessThan(0.6); // The rim shows when the middle is 0.83° under.
    expect(sun.rising).toBe(rising);
  });
  it('goes from night to dawn, day, dusk and night, earlier in summer', () => {
    const hours = (day: string, times: string[]) => times.map((t) => hourOf(kst(`${day}T${t}`), 'seoul'));
    expect(hours('2026-12-30', ['06:30', '07:30', '09:30', '16:00', '17:20', '18:30'])).toEqual(['night', 'dawn', 'day', 'day', 'dusk', 'night']);
    expect(hours('2026-06-21', ['04:00', '05:10', '06:30', '18:30', '19:50', '21:00'])).toEqual(['night', 'dawn', 'day', 'day', 'dusk', 'night']);
  });
  it('names only towns in Korea', () => {
    for (const [name, lat, lon] of Object.values(PLACES)) expect([name, lat > 33 && lat < 38.7, lon > 126 && lon < 130]).toEqual([name, true, true]);
  });
});

describe('the weather', () => {
  it('reads the WMO codes', () => {
    expect([0, 1, 2, 3, 45, 48, 51, 57, 61, 67, 71, 77, 80, 82, 85, 86, 95, 99].map(weatherOf)).toEqual(['clear', 'clear', 'clouds', 'overcast', 'fog', 'fog', 'rain', 'rain', 'rain', 'rain', 'snow', 'snow', 'rain', 'rain', 'snow', 'snow', 'rain', 'rain']);
    expect([null, '3', 4, 100].map(weatherOf)).toEqual([null, null, null, null]);
  });

  const asked: string[] = [];
  let now = 0, answer: () => Promise<unknown> = async () => ({ current: { weather_code: 71 } });
  const sky = (storage: Storage) => new Sky(storage, (url) => { asked.push(url); return answer(); }, () => now);
  const reset = () => { asked.length = 0; now = kst('2026-12-30T21:00').getTime(); answer = async () => ({ current: { weather_code: 71 } }); };

  it('asks nothing until a town is picked, and nothing once the reader wants no weather', async () => {
    reset();
    const s = sky(box());
    expect([await s.refresh(), s.place, s.weather()]).toEqual([false, null, null]);
    s.pick('');
    expect([await s.refresh(), s.place]).toEqual([false, '']);
    expect(asked).toEqual([]);
  });
  it('sends the town and nothing else, keeps the answer, and asks again after half an hour', async () => {
    reset();
    const storage = box(), s = sky(storage);
    s.pick('jeju');
    expect(await s.refresh()).toBe(true);
    expect(asked).toEqual(['https://api.open-meteo.com/v1/forecast?latitude=33.5&longitude=126.53&current=weather_code']);
    expect(s.weather()).toBe('snow');
    now += 29 * 60_000;
    const next = sky(storage);
    expect([next.place, next.weather(), await next.refresh()]).toEqual(['jeju', 'snow', false]);
    now += 2 * 60_000;
    expect(await next.refresh()).toBe(true);
    expect(asked).toHaveLength(2);
  });
  it('keeps an answer for three hours when there is no new one, then follows the hour alone', async () => {
    reset();
    const s = sky(box({ [PLACE_KEY]: 'seoul', [WEATHER_KEY]: JSON.stringify({ place: 'seoul', code: 61, at: now }) }));
    answer = async () => { throw new Error('offline'); };
    now += 100 * 60_000;
    expect([await s.refresh(), s.failed, s.weather()]).toEqual([true, true, 'rain']);
    now += 100 * 60_000;
    expect(s.weather()).toBeNull();
    s.pick('busan');
    expect([s.failed, s.weather()]).toEqual([false, null]);
  });
  it('does not draw one town\'s weather over another\'s', async () => {
    reset();
    const s = sky(box());
    s.pick('seoul');
    const late = s.refresh();
    s.pick('jeju');
    expect(await late).toBe(false);
    expect(s.weather()).toBeNull();
  });
  it('reads past what it cannot use', () => {
    reset();
    const s = sky(box({ [PLACE_KEY]: 'toString', [WEATHER_KEY]: '{' }));
    expect([s.place, s.weather()]).toEqual([null, null]);
  });
});

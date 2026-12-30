// What the sky over the picture is like now. The hour comes from the sun's height, worked out here; the weather is asked
// of Open-Meteo, and only for a town the reader has picked. Without one the app makes no request at all.
export type Hour = 'dawn' | 'day' | 'dusk' | 'night';
export type Weather = 'clear' | 'clouds' | 'overcast' | 'fog' | 'rain' | 'snow';

/** Towns by name, with the coordinates of the town and not of the reader. */
export const PLACES: Readonly<Record<string, readonly [name: string, lat: number, lon: number]>> = {
  seoul: ['서울', 37.57, 126.98], incheon: ['인천', 37.46, 126.71], suwon: ['수원', 37.26, 127.03], uijeongbu: ['의정부', 37.74, 127.03],
  chuncheon: ['춘천', 37.88, 127.73], gangneung: ['강릉', 37.75, 128.88], daejeon: ['대전', 36.35, 127.38], sejong: ['세종', 36.48, 127.29],
  cheongju: ['청주', 36.64, 127.49], hongseong: ['홍성', 36.6, 126.66], jeonju: ['전주', 35.82, 127.15], gwangju: ['광주', 35.16, 126.85],
  mokpo: ['목포', 34.81, 126.39], yeosu: ['여수', 34.76, 127.66], daegu: ['대구', 35.87, 128.6], andong: ['안동', 36.57, 128.73],
  pohang: ['포항', 36.02, 129.34], busan: ['부산', 35.18, 129.08], ulsan: ['울산', 35.54, 129.31], changwon: ['창원', 35.23, 128.68],
  jeju: ['제주', 33.5, 126.53], seogwipo: ['서귀포', 33.25, 126.56],
};

const RAD = Math.PI / 180;
/** The sun's height over the horizon in degrees, and whether it is still climbing. Good to about half a degree. */
export function sunAt(now: Date, lat: number, lon: number): { height: number; rising: boolean } {
  const d = now.getTime() / 86_400_000 - 10_957.5; // Days since noon UTC on 1 January 2000.
  const g = (357.529 + 0.98560028 * d) * RAD;
  const along = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const tilt = 23.439 * RAD;
  const up = Math.asin(Math.sin(tilt) * Math.sin(along));
  const across = Math.atan2(Math.cos(tilt) * Math.sin(along), Math.cos(along));
  const turn = (18.697374558 + 24.06570982441908 * d) * 15 * RAD + lon * RAD - across;
  const height = Math.asin(Math.sin(lat * RAD) * Math.sin(up) + Math.cos(lat * RAD) * Math.cos(up) * Math.cos(turn)) / RAD;
  return { height, rising: Math.sin(turn) < 0 };
}

/** Night until the sun is 6° under the horizon, day once it stands 8° over it: dawn and dusk last about an hour and a half. */
export function hourOf(now: Date, place?: string | null): Hour {
  // Without a town: Seoul on a Korean clock, elsewhere the middle of the clock's own time zone.
  const zone = -now.getTimezoneOffset() / 4;
  const [, lat, lon] = PLACES[place ?? ''] ?? (zone === 135 ? PLACES.seoul : ['', 37, zone]);
  const { height, rising } = sunAt(now, lat, lon);
  return height < -6 ? 'night' : height >= 8 ? 'day' : rising ? 'dawn' : 'dusk';
}

/** The WMO weather codes Open-Meteo answers with. */
export function weatherOf(code: unknown): Weather | null {
  if (typeof code !== 'number') return null;
  if (code <= 1) return 'clear';
  if (code === 2) return 'clouds';
  if (code === 3) return 'overcast';
  if (code === 45 || code === 48) return 'fog';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  return code >= 51 && code <= 99 ? 'rain' : null;
}

// Beside the records, not in them: a backup file carries neither.
export const PLACE_KEY = 'inner-practice:place:v1';
export const WEATHER_KEY = 'inner-practice:weather:v1';
const MINUTE = 60_000;
/** Asked again after half an hour; not shown once three hours old. */
const FRESH = 30 * MINUTE, KEPT = 180 * MINUTE;

export class Sky {
  /** The town picked, '' for no weather, null while the reader has not said. */
  place: string | null = null;
  /** The last request did not bring an answer. */
  failed = false;
  private seen: { place: string; weather: Weather; at: number } | null = null;
  private asking = '';
  constructor(private readonly storage: Storage | null, private readonly ask: (url: string) => Promise<unknown>, private readonly now: () => number = Date.now) { this.load(); }

  load(): void {
    const read = (key: string) => { try { return this.storage?.getItem(key) ?? null; } catch { return null; } };
    const place = read(PLACE_KEY);
    this.place = place === '' || (place !== null && Object.hasOwn(PLACES, place)) ? place : null;
    try {
      const { place: of, code, at } = JSON.parse(read(WEATHER_KEY) ?? '{}') as { place?: string; code?: unknown; at?: number };
      const weather = weatherOf(code);
      this.seen = of && weather && typeof at === 'number' ? { place: of, weather, at } : null;
    } catch { this.seen = null; }
  }

  pick(place: string): void {
    this.place = Object.hasOwn(PLACES, place) ? place : '';
    this.failed = false;
    try {
      this.storage?.setItem(PLACE_KEY, this.place);
      if (!this.place) this.storage?.removeItem(WEATHER_KEY);
    } catch { /* Kept until the app is closed. */ }
  }

  hour(): Hour { return hourOf(new Date(this.now()), this.place); }
  /** Null when it is not known: the picture then follows the hour alone. */
  weather(): Weather | null {
    const age = this.seen ? this.now() - this.seen.at : -1;
    return this.seen && this.seen.place === this.place && age >= 0 && age < KEPT ? this.seen.weather : null;
  }

  /** Asks for the weather when there is a town and the last answer is old. True once there is something new to draw. */
  async refresh(): Promise<boolean> {
    const { place } = this;
    if (!place || this.asking === place) return false;
    if (this.weather() && this.now() - this.seen!.at < FRESH) return false;
    this.asking = place;
    const [, lat, lon] = PLACES[place];
    let code: unknown;
    try { code = ((await this.ask(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code`)) as { current?: { weather_code?: unknown } })?.current?.weather_code; } catch { /* Offline, or the service is down. */ }
    if (this.asking === place) this.asking = '';
    if (this.place !== place) return false; // Another town was picked while this one was on its way.
    const weather = weatherOf(code);
    this.failed = !weather;
    if (!weather) return true;
    this.seen = { place, weather, at: this.now() };
    try { this.storage?.setItem(WEATHER_KEY, JSON.stringify({ place, code, at: this.seen.at })); } catch { /* Asked again next time. */ }
    return true;
  }
}

/** Sends the town's coordinates and nothing else of the reader's: no cookies, no address of the page. */
export async function askWeather(url: string): Promise<unknown> {
  const answer = await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (!answer.ok) throw new Error(`the weather answered ${answer.status}`);
  return answer.json();
}

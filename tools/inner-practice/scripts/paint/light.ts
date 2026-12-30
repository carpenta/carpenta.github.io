// The hour's light and the sky's weather, for the painter.
import { hex, mix, type V3 } from './brush';
export type Hour = 'dawn' | 'day' | 'dusk' | 'night';
/** clear: a few towering clouds. clouds: more of them. grey: a closed sky, for overcast, fog, rain and snow. */
export type Sky = 'clear' | 'clouds' | 'grey';

export interface Light {
  sky: [at: number, colour: V3][];
  lit: V3; half: V3; shade: V3; /* clouds: to the sun, across, away */
  glow: V3; glows: number;
  ambient: V3; key: V3; /* what falls on the land, as a share of its own colour */
  haze: V3; /* what the far things fade into */
  dark: boolean; windows: number;
}
const stops = (...list: [number, string][]): [number, V3][] => list.map(([at, c]) => [at, hex(c)]);
const LIGHTS: Record<Hour, Light> = {
  dawn: { sky: stops([0, '#7f9fd0'], [.4, '#b4c0e2'], [.62, '#dccbe0'], [.76, '#f7d5cf'], [.86, '#ffdcb8'], [1, '#ffe6bd']), lit: hex('#fff1e2'), half: hex('#f5cfca'), shade: hex('#b3a9cf'), glow: hex('#ffd9a0'), glows: .75, ambient: [.66, .67, .82], key: [.42, .27, .12], haze: hex('#e3c9d4'), dark: false, windows: .25 },
  day: { sky: stops([0, '#6fb2e0'], [.34, '#93cbea'], [.62, '#b9e1ef'], [.8, '#d9f0f1'], [1, '#f1f7ea']), lit: hex('#ffffff'), half: hex('#e6eff8'), shade: hex('#b4cbe4'), glow: hex('#fffbe0'), glows: .7, ambient: [.66, .75, .84], key: [.45, .36, .14], haze: hex('#bfdfee'), dark: false, windows: 0 },
  dusk: { sky: stops([0, '#262a5e'], [.36, '#4b437e'], [.6, '#644c86'], [.7, '#77548a'], [.76, '#a86a88'], [.84, '#e2937f'], [1, '#ffcb92']), lit: hex('#f4a887'), half: hex('#a56a8c'), shade: hex('#5b4a82'), glow: hex('#ffb877'), glows: .6, ambient: [.43, .36, .58], key: [.62, .3, .06], haze: hex('#b0708a'), dark: true, windows: .85 },
  night: { sky: stops([0, '#0c1236'], [.36, '#171f55'], [.62, '#272d70'], [.8, '#3b3f86'], [1, '#5a5a9c']), lit: hex('#7482c4'), half: hex('#4a5599'), shade: hex('#2a3170'), glow: hex('#b9c6ff'), glows: .42, ambient: [.17, .21, .42], key: [.12, .16, .28], haze: hex('#3a4085'), dark: true, windows: 1 },
};
const GREY: Record<Hour, [top: string, low: string, lit: string, half: string, shade: string, haze: string]> = {
  dawn: ['#a5aac6', '#e6d9dd', '#efe5ea', '#cfcbdc', '#a9abc7', '#d4cdd9'],
  day: ['#9fb6c8', '#e4ecee', '#f4f7f8', '#d2dde5', '#a8bccb', '#cbd9e0'],
  dusk: ['#3a3c66', '#8a6f8e', '#8f7598', '#665b86', '#474572', '#76658c'],
  night: ['#121836', '#343b6b', '#48507f', '#30376a', '#1e2550', '#2f3666'],
};
export function lightOf(hour: Hour, sky: Sky): Light {
  const l = LIGHTS[hour];
  if (sky !== 'grey') return l;
  const [top, low, lit, half, shade, haze] = GREY[hour].map(hex);
  return { ...l, sky: [[0, top], [.62, mix(top, low, .5)], [1, low]], lit, half, shade, haze, glow: mix(l.glow, low, .5), glows: l.glows * .5 };
}

import { Sheet } from './brush';
import type { Hour, Sky } from './light';
import { finish, paintLand, paintSky } from './scene';
/** Painted at `fine` dots to the unit and scaled down to `scale`, as WebP in base64. */
async function out(sheet: Sheet, scale: number, quality: number): Promise<string> {
  const small = new Sheet(sheet.w, sheet.h, scale);
  small.ctx.imageSmoothingQuality = 'high';
  small.put(sheet);
  const bytes = new Uint8Array(await (await small.canvas.convertToBlob({ type: 'image/webp', quality })).arrayBuffer());
  let text = '';
  for (let i = 0; i < bytes.length; i += 32_768) text += String.fromCharCode(...bytes.subarray(i, i + 32_768));
  return btoa(text);
}
Object.assign(globalThis, {
  sky: (hour: Hour, kind: Sky, fine: number, scale: number, quality: number) => out(paintSky(hour, kind, fine), scale, quality),
  land: (hour: Hour, cover: 'fair' | 'snow', fine: number, scale: number, quality: number) => out(finish(paintLand(hour, cover, fine), fine), scale, quality),
});

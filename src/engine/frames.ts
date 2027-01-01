/* Which moments of a scene are really drawn. The preview, the thumbnails and the exporter all count frames here, so the picture the editor rests on is the last picture of the film. */
/** An 8 second scene at 30 frames a second has 240 frames, numbered 0 to 239. */
export const frameCount = (dur: number, fps: number) => Math.max(1, Math.round(dur * fps));
/** The moment of the last frame. An element that lasts to the end of its scene is still on screen here. */
export const lastTime = (dur: number, fps: number) => (frameCount(dur, fps) - 1) / fps;
/** The moment to draw when the playhead stands at `t`. At the very end that is the last frame, never the nothing after it. */
export const frameTime = (t: number, dur: number, fps: number) => Math.max(0, Math.min(t, lastTime(dur, fps)));

export interface Head { /** Scene, by its place in the film. */ i: number; t: number; playing: boolean }
export interface Run { durs: number[]; /** Goes on into the next scene. */ film: boolean; loop: boolean; /** Work area of the scene. */ range?: [number, number] | null }
/** Moves the playhead on by `dt` seconds. At the end it stops and stays there, unless the maker switched Loop on. */
export function advance(h: Head, dt: number, r: Run): Head {
  let { i, t } = h; const before = t; t += dt;
  if (r.range && before < r.range[1] && t >= r.range[1]) return r.loop ? { i, t: r.range[0], playing: true } : { i, t: r.range[1], playing: false };
  while (t >= r.durs[i] - 1e-9) {
    if (r.film && i + 1 < r.durs.length) { t -= r.durs[i]; i++; continue; }
    if (!r.loop) return { i, t: r.durs[i], playing: false };
    t = Math.min(t - r.durs[i], .1); if (r.film) i = 0; break;
  }
  return { i, t, playing: true };
}

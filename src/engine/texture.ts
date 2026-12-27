/* Pictures an area can be filled with: its flag, real imagery and height. They are fetched once, and when something is not there the reason is kept for the editor instead of a made-up replacement. */
import { satTile, demTile, loadRegions, net } from './pack';
import { hdTile } from './imagery';
import { clamp } from './types';

/** What could not be shown, by element, in plain words. */
export const trouble = { of: new Map<string, string>(), heard: new Set<() => void>(), say(id: string, why: string | null) { if ((this.of.get(id) ?? null) === why) return; if (why) this.of.set(id, why); else this.of.delete(id); this.heard.forEach(f => f()); } };
const base = () => new URL('./flags/', document.baseURI).href;
let list: Promise<Record<string, string>> | null = null;
export const flags = () => list ??= fetch(base() + 'index.json').then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => { list = null; return {}; });
const pics = new Map<string, Promise<HTMLImageElement | null>>();
const picture = (src: string) => { let p = pics.get(src); if (!p) { p = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { pics.delete(src); ok(null); }; i.src = src; }); pics.set(src, p); } return p; };
/** The flag of a country, or the picture chosen for this area. Null when there is none. */
export async function flagOf(place: string, src?: string): Promise<HTMLImageElement | null> { if (src) return picture(src); const f = (await flags())[place]; return f ? picture(base() + f + '.svg') : null; }

export interface Sheet { c: HTMLCanvasElement; /** 'sharp' when every online picture came, 'built-in' when only the offline map was used. */ from: 'sharp' | 'built-in' }
/** Real imagery between the edges of a map picture. `x0`, `y0` and `k` are the picture's own measures: world fractions and pixels per world. */
export async function imagery(x0: number, y0: number, k: number, W: number, H: number): Promise<Sheet | null> {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!; g.imageSmoothingQuality = 'high'; let any = false, sharp = false;
  const lay = async (z: number, get: (z: number, x: number, y: number) => Promise<ImageBitmap | null>) => { const n = 2 ** z, a = Math.floor(x0 * n), b = Math.floor((x0 + W / k) * n - 1e-9), u = Math.max(0, Math.floor(y0 * n)), v = Math.min(n - 1, Math.floor((y0 + H / k) * n - 1e-9)), jobs: Promise<number>[] = []; for (let y = u; y <= v; y++) for (let x = a; x <= b; x++) jobs.push(get(z, ((x % n) + n) % n, y).catch(() => null).then(im => { if (!im) return 0; const s = k / n; g.drawImage(im, (x / n - x0) * k, (y / n - y0) * k, s + .6, s + .6); im.close(); return 1; })); const r = await Promise.all(jobs); return r.length && r.every(Boolean); };
  const zoom = (px: number, max: number) => clamp(Math.ceil(Math.log2(k / px) - .3), 0, max);
  any = !!await lay(zoom(512, 5), (z, x, y) => satTile('satellite', z, x, y));
  for (const r of await loadRegions()) { const [w, s, e, n] = r.bounds, X = (l: number) => (l + 180) / 360, Y = (l: number) => (1 - Math.asinh(Math.tan(l * Math.PI / 180)) / Math.PI) / 2; if (X(e) < x0 || X(w) > x0 + W / k || Y(s) < y0 || Y(n) > y0 + H / k) continue; const z = zoom(512, r.maxzoom); if (z >= r.minzoom) await lay(z, (z, x, y) => satTile('region-' + r.name, z, x, y)); }
  const z = zoom(256, 13); if (z >= 5 && net.hd && navigator.onLine) sharp = !!await lay(z, hdTile); return any ? { c, from: sharp ? 'sharp' : 'built-in' } : null;
}
/** Heights in metres over the same picture, at `w` by `h`. */
export async function heights(x0: number, y0: number, k: number, W: number, H: number, w: number, h: number): Promise<Float32Array | null> {
  const span = W / k, z = clamp(Math.round(Math.log2(w / 256 / span)), 0, 11), n = 2 ** z, a = Math.floor(x0 * n), b = Math.floor((x0 + span) * n - 1e-9), u = Math.max(0, Math.floor(y0 * n)), v = Math.min(n - 1, Math.floor((y0 + H / k) * n - 1e-9)), tiles = new Map<string, ImageData>(); let miss = false;
  await Promise.all(Array.from({ length: (b - a + 1) * (v - u + 1) }, (_, i) => { const x = a + i % (b - a + 1), y = u + Math.floor(i / (b - a + 1)); return demTile(z, ((x % n) + n) % n, y).then(d => { if (d) tiles.set(x + '/' + y, d); else miss = true; }); })); if (miss) return null; const out = new Float32Array(w * h);
  const at = (X: number, Y: number) => { const x = Math.floor(X / 256), y = clamp(Math.floor(Y / 256), u, v), t = tiles.get(clamp(x, a, b) + '/' + y); if (!t) return 0; const i = clamp(Math.floor(X - clamp(x, a, b) * 256), 0, 255), j = clamp(Math.floor(Y - y * 256), 0, 255), q = (j * 256 + i) * 4; return t.data[q] * 256 + t.data[q + 1] + t.data[q + 2] / 256 - 32768; };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = (x0 + (i + .5) / w * span) * n * 256 - .5, Y = (y0 + (j + .5) / h * H / k) * n * 256 - .5, p = Math.floor(X), q = Math.floor(Y), f = X - p, g = Y - q; out[j * w + i] = (at(p, q) * (1 - f) + at(p + 1, q) * f) * (1 - g) + (at(p, q + 1) * (1 - f) + at(p + 1, q + 1) * f) * g; } return out;
}

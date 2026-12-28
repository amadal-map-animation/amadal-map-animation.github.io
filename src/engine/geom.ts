/* Ground knowledge the mechanisms are built on: where an area lies, what its heights are, how it can be cut, which towns it holds and which part of its border is coast. Everything is worked out once for each outline and kept. */
import type { Feature } from 'geojson';
import type { LngLat } from './types';
import { heights } from './texture';
import { places, regionsOf, world, type Place } from './places';

export type Pt2 = [number, number];
export interface Geo { rings: LngLat[][]; /** West, south, east, north of the parts that count. */ box: number[]; /** Height of the box when it is one unit wide, as the map shows it. */ tall: number; at: (x: number, y: number) => LngLat; to: (lng: number, lat: number) => Pt2; has: (lng: number, lat: number) => boolean }
const D = Math.PI / 180, my = (lat: number) => (1 - Math.asinh(Math.tan(lat * D)) / Math.PI) / 2, lat = (y: number) => Math.atan(Math.sinh((1 - 2 * y) * Math.PI)) / D;
export const rand = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const kept = <T>(make: (f: Feature, key: string) => T) => { const m = new WeakMap<Feature, Map<string, T>>(); return (f: Feature, key = '') => { let q = m.get(f); if (!q) m.set(f, q = new Map()); let v = q.get(key); if (v === undefined) q.set(key, v = make(f, key)); return v; }; };

/** The frame of an area. Far islands and slivers are left out, and parts beyond the date line are brought to the same side. */
export const geo = kept((f): Geo => {
  const g = f.geometry as any, all: LngLat[][] = g.type === 'Polygon' ? g.coordinates : g.type === 'MultiPolygon' ? g.coordinates.flat() : [], size = (r: LngLat[]) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]); return Math.abs(a / 2); };
  const s = all.map(r => ({ r, a: size(r) })).sort((a, b) => b.a - a.a), big = s[0], c = big ? big.r.reduce((n, p) => n + p[0], 0) / big.r.length : 0, near = (l: number) => l - c > 180 ? l - 360 : l - c < -180 ? l + 360 : l, rings = s.map(x => x.r.map(p => [near(p[0]), p[1]] as LngLat));
  let b = [180, 90, -180, -90].map((v, i) => i < 2 ? v + 400 : v - 400); s.forEach((x, i) => { const m = rings[i][0]; if (i && (x.a < big.a * .02 || Math.abs(m[0] - c) > 45)) return; for (const p of rings[i]) b = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])]; });
  const W = (b[2] - b[0]) / 360, y0 = my(b[3]), tall = (my(b[1]) - y0) / W; return { rings, box: b, tall, at: (x, y) => [b[0] + x * W * 360, lat(y0 + y * W)], to: (l, a) => [(near(l) - b[0]) / 360 / W, (my(a) - y0) / W], has: (l, a) => { l = near(l); let on = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > a) !== (r[j][1] > a) && l < (r[j][0] - r[i][0]) * (a - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) on = !on; return on; } };
});

/** A piece an area is cut into: corners in the frame of the area, 0 to 1 across. */
export interface Cell { p: Pt2[]; c: Pt2; /** Fixed number for its own direction and moment. */ id: number }
const meets = (f: Feature, p: Pt2[]) => { const G = geo(f), n = p.length; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; for (const k of [0, .33, .66]) if (G.has(...G.at(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k))) return true; } const c = mean(p); if (G.has(...G.at(...c))) return true; const inP = (x: number, y: number) => { let on = false; for (let i = 0, j = n - 1; i < n; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) on = !on; return on; }; return G.rings.some(r => r.length > 8 && r.some((q, i) => i % 3 === 0 && inP(...G.to(...q)))); };
const mean = (p: Pt2[]): Pt2 => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
/** Uneven shards that fit together without gaps. `out` cuts the ground around the area instead of the area. */
export const shards = kept((f, key): Cell[] => {
  const [n, seed, out] = key.split('/').map(Number), T = geo(f).tall, m = out ? 2.4 * Math.max(1, T) : .06, X = 1 + m * 2, Y = T + m * 2, step = out ? Math.sqrt(3.2 * (T + 2.2) / n) : Math.sqrt(X * Y / n), s: Pt2[] = []; for (let y = -m; y < T + m; y += step) for (let x = -m; x < 1 + m; x += step) { const i = s.length + seed * 91; s.push([x + step * rand(i), y + step * rand(i + 5000)]); }
  return s.flatMap((a, i) => { let p: Pt2[] = [[-m, -m], [1 + m, -m], [1 + m, T + m], [-m, T + m]]; for (const b of s) { if (b === a || Math.abs(b[0] - a[0]) > step * 3 || Math.abs(b[1] - a[1]) > step * 3) continue; const mx = (a[0] + b[0]) / 2, mY = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], d = (q: Pt2) => (q[0] - mx) * dx + (q[1] - mY) * dy, r: Pt2[] = []; p.forEach((q, j) => { const z = p[(j + 1) % p.length], u = d(q), v = d(z); if (u <= 0) r.push(q); if (u * v < 0) { const k = u / (u - v); r.push([q[0] + (z[0] - q[0]) * k, q[1] + (z[1] - q[1]) * k]); } }); p = r; if (p.length < 3) return []; } return out || meets(f, p) ? [{ p, c: mean(p), id: i + seed * 91 }] : []; });
});
/** Jigsaw pieces with knobs, in rows. */
export const jigsaw = kept((f, key): Cell[] => {
  const [n, seed] = key.split('/').map(Number), T = geo(f).tall, nx = Math.max(2, Math.round(Math.sqrt(n / T))), ny = Math.max(2, Math.round(nx * T)), w = 1 / nx, h = T / ny, C: Cell[] = [];
  const side = (a: Pt2, b: Pt2, k: number): Pt2[] => { if (!k) return [a]; const dx = b[0] - a[0], dy = b[1] - a[1], q: Pt2[] = [[0, 0], [.36, 0], [.41, .035], [.385, .1], [.37, .155], [.4, .215], [.46, .245], [.54, .245], [.6, .215], [.63, .155], [.615, .1], [.59, .035], [.64, 0]]; return q.map(([u, v]) => [a[0] + dx * u + dy * v * k, a[1] + dy * u - dx * v * k]); }, kn = (i: number, j: number, d: number) => rand(i * 31 + j * 57 + d * 13 + seed) > .5 ? 1 : -1;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = i * w, y = j * h, a: Pt2 = [x, y], b: Pt2 = [x + w, y], c: Pt2 = [x + w, y + h], d: Pt2 = [x, y + h], p = [...side(a, b, j ? kn(i, j, 0) : 0), ...side(b, c, i < nx - 1 ? kn(i + 1, j, 1) : 0), ...side(c, d, j < ny - 1 ? -kn(i, j + 1, 0) : 0), ...side(d, a, i ? -kn(i, j, 1) : 0)]; if (meets(f, p)) C.push({ p, c: [x + w / 2, y + h / 2], id: j * nx + i + seed * 17 }); } return C;
});

/** Even points inside an area. */
export const grains = kept((f, key): Pt2[] => { const n = +key, G = geo(f), out: Pt2[] = []; for (let i = 1, k = 0; out.length < n && k < n * 12; i++, k++) { let a = 0, b = 0, q = 1 / 2, j = i; while (j) { a += (j & 1) * q; j >>= 1; q /= 2; } q = 1 / 3; j = i; while (j) { b += (j % 3) * q; j = Math.floor(j / 3); q /= 3; } const y = b * G.tall; if (G.has(...G.at(a, y))) out.push([a, y]); } return out; });

/** Towns inside an area, the most important first, joined to the nearest one already in the net. The lines are not roads. */
export interface Net { p: Place; from: number; /** Steps from the first town. */ order: number }
export const towns = kept((f, key): Net[] => {
  const G = geo(f), l = places('city').filter(p => { const [x, y] = G.to(p.lng, p.lat); return x > -.01 && x < 1.01 && y > -.01 && y < G.tall + .01 && G.has(p.lng, p.lat); }).sort((a, b) => +!!b.cap - +!!a.cap || b.w - a.w).slice(0, +key), P = l.map(p => G.to(p.lng, p.lat)), out: Net[] = l.map((p, i) => ({ p, from: i ? -1 : 0, order: 0 })), left = new Set(l.map((_, i) => i).slice(1));
  while (left.size) { let best = 1e9, a = 0, b = 0; for (const i of left) out.forEach((n, j) => { if (n.from < 0) return; const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); if (d < best) { best = d; a = i; b = j; } }); out[a].from = b; out[a].order = out[b].order + best; left.delete(a); } const far = Math.max(1e-6, ...out.map(n => n.order)); for (const n of out) n.order /= far; return out;
});

let shore: Set<number> | null = null; const cellOf = (x: number, y: number) => Math.round((x + 180) * 8) * 4096 + Math.round((y + 90) * 8);
/** Stretches of the border that lie on the sea, as first and last point of a ring. Empty for a land without a coast. */
export const coast = kept((f): { r: number; a: number; b: number }[] => {
  if (!shore) { shore = new Set(); const l = world().lines?.features.find(x => x.properties?.kind === 'coast')?.geometry as any; for (const s of l?.coordinates ?? []) for (let i = 1; i < s.length; i++) { const [p, q] = [s[i - 1], s[i]], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 10) || 1; for (let k = 0; k <= n; k++) shore.add(cellOf(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n)); } }
  const on = (p: LngLat) => { const x = ((p[0] + 540) % 360) - 180; for (const dx of [0, .125, -.125]) for (const dy of [0, .125, -.125]) if (shore!.has(cellOf(x + dx, p[1] + dy))) return true; return false; }, out: { r: number; a: number; b: number }[] = []; geo(f).rings.forEach((r, i) => { let a = -1; r.forEach((p, j) => { const s = on(p); if (s && a < 0) a = j; if ((!s || j === r.length - 1) && a >= 0) { const b = s ? j : j - 1; if (b - a > 2) out.push({ r: i, a, b }); a = -1; } }); }); return out;
});

// ---------- things that have to be fetched first
export interface Heights { w: number; h: number; z: Float32Array; /** Highest point inside the area, in metres. */ top: number; in: Uint8Array }
const hs = new WeakMap<Feature, Heights | null>(), rs = new WeakMap<Feature, Feature[]>(), busy = new WeakMap<Feature, Set<string>>();
/** Heights over the frame of the area. Undefined until they are there, null when there are none. */
export const heightsOf = (f: Feature) => hs.get(f);
export const partsOf = (f: Feature) => rs.get(f);
/** Fetches what a mechanism works with. Null when everything is there already. */
export function fetchFor(f: Feature, id: string, what: 'heights' | 'parts'): Promise<unknown> | null {
  const b = busy.get(f) ?? new Set<string>(); busy.set(f, b); if (b.has(what)) return null; b.add(what);
  if (what === 'parts') return regionsOf(id).catch(() => []).then(r => rs.set(f, r));
  const G = geo(f), w = G.tall > 1 ? Math.max(60, Math.round(300 / G.tall)) : 300, h = Math.max(24, Math.round(w * G.tall)), k = w / ((G.box[2] - G.box[0]) / 360); return heights((G.box[0] + 180) / 360, my(G.box[3]), k, w, h, w, h).catch(() => null).then(z => { if (!z) { hs.set(f, null); return; } const inn = new Uint8Array(w * h); let top = 1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (G.has(...G.at((i + .5) / w, (j + .5) / h * G.tall))) { inn[j * w + i] = 1; if (z[j * w + i] > top) top = z[j * w + i]; } hs.set(f, { w, h, z, top, in: inn }); });
}
/** Lines of equal height, closed around the edge of the area. */
export const contours = (f: Feature, n: string) => hs.get(f) ? lines(f, n) : [];
const lines = kept((f, key): { m: number; rings: Pt2[][] }[] => {
  const H = hs.get(f), n = +key; if (!H) return []; const { w, h } = H, W = w + 2, V = new Float32Array(W * (h + 2)).fill(-1); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) V[(j + 1) * W + i + 1] = H.in[j * w + i] ? Math.max(0, H.z[j * w + i]) : -1; const out: { m: number; rings: Pt2[][] }[] = [];
  for (let l = 0; l < n; l++) { const m = H.top * (l / n) ** 1.25, L = l ? m : -.5, next = new Map<number, number>(), pos = new Map<number, Pt2>(), pt = (x: number, y: number, right: boolean) => { const k = (y * W + x) * 2 + +right; if (!pos.has(k)) { const a = V[y * W + x], b = right ? V[y * W + x + 1] : V[(y + 1) * W + x], u = Math.min(.98, Math.max(.02, (L - a) / (b - a))); pos.set(k, [x + (right ? u : 0), y + (right ? 0 : u)]); } return k; };
    for (let y = 0; y < h + 1; y++) for (let x = 0; x < W - 1; x++) { const c = +(V[y * W + x] > L) | +(V[y * W + x + 1] > L) << 1 | +(V[(y + 1) * W + x + 1] > L) << 2 | +(V[(y + 1) * W + x] > L) << 3; if (!c || c === 15) continue; const t = () => pt(x, y, true), r = () => pt(x + 1, y, false), b = () => pt(x, y + 1, true), e = () => pt(x, y, false), go = (p: number, q: number) => next.set(p, q); switch (c) { case 1: go(e(), t()); break; case 2: go(t(), r()); break; case 3: go(e(), r()); break; case 4: go(r(), b()); break; case 5: go(e(), t()); go(r(), b()); break; case 6: go(t(), b()); break; case 7: go(e(), b()); break; case 8: go(b(), e()); break; case 9: go(b(), t()); break; case 10: go(t(), r()); go(b(), e()); break; case 11: go(b(), r()); break; case 12: go(r(), e()); break; case 13: go(r(), t()); break; case 14: go(t(), e()); break; } }
    const rings: Pt2[][] = []; while (next.size) { const s = next.keys().next().value!, r: Pt2[] = []; let k: number | undefined = s; while (k !== undefined && next.has(k)) { const p: Pt2 = pos.get(k)!; r.push([(p[0] - .5) / w, (p[1] - .5) / h * geo(f).tall]); const q: number = next.get(k)!; next.delete(k); k = q; } if (r.length > 7) rings.push(r.map((p, i) => { const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length]; return [(a[0] + p[0] * 2 + b[0]) / 4, (a[1] + p[1] * 2 + b[1]) / 4]; })); } out.push({ m, rings }); }
  return out;
});

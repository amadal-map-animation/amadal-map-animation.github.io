/* Work on outlines a person draws: joining, cutting holes, moving corners, and giving them back as a file. */
import pc from 'polygon-clipping';
import type { Geometry } from 'geojson';
import type { LngLat, Scene } from './types';
import { clamp } from './types';
import { SURE, trust } from './era';
type Multi = number[][][][];
export const multi = (g?: Geometry | null): Multi => !g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
const back = (m: Multi): Geometry => m.length === 1 ? { type: 'Polygon', coordinates: m[0] } : { type: 'MultiPolygon', coordinates: m };
export const join = (...g: Geometry[]): Geometry => { const l = g.map(multi).filter(m => m.length) as any[]; return back(pc.union(l[0], ...l.slice(1)) as Multi); };
export const cut = (a: Geometry, hole: Geometry): Geometry | null => { const r = pc.difference(multi(a) as any, multi(hole) as any) as Multi; return r.length ? back(r) : null; };
export const shared = (a: Geometry, b: Geometry): Geometry | null => { const r = pc.intersection(multi(a) as any, multi(b) as any) as Multi; return r.length ? back(r) : null; };
/** Every corner with its place in the outline. The last point of a ring repeats the first, so it is left out. */
export interface Corner { p: LngLat; part: number; ring: number; i: number }
export function corners(g: Geometry): Corner[] { if (g.type === 'LineString') return g.coordinates.map((p, i) => ({ p: p as LngLat, part: 0, ring: 0, i })); if (g.type === 'MultiLineString') return g.coordinates.flatMap((l, ring) => l.map((p, i) => ({ p: p as LngLat, part: 0, ring, i }))); return multi(g).flatMap((q, part) => q.flatMap((r, ring) => r.slice(0, -1).map((p, i) => ({ p: p as LngLat, part, ring, i })))); }
/** Changes one ring and keeps it closed. */
function ring(g: Geometry, c: Corner, f: (r: number[][]) => void): Geometry { const o = structuredClone(g) as any; if (o.type === 'LineString') { f(o.coordinates); return o; } if (o.type === 'MultiLineString') { f(o.coordinates[c.ring]); return o; } const q = o.type === 'Polygon' ? o.coordinates : o.coordinates[c.part], r = q[c.ring]; r.pop(); f(r); if (r.length < 3) q.splice(c.ring, 1); else r.push([...r[0]]); return o; }
export const moveCorner = (g: Geometry, c: Corner, p: LngLat) => ring(g, c, r => { r[c.i] = p; });
export const addCorner = (g: Geometry, c: Corner, p: LngLat) => ring(g, c, r => { r.splice(c.i + 1, 0, p); });
export const dropCorner = (g: Geometry, c: Corner) => { const line = /Line/.test(g.type), n = line ? (g.type === 'LineString' ? g.coordinates : (g as any).coordinates[c.ring]).length : multi(g)[c.part][c.ring].length - 1; return n <= (line ? 2 : 3) && !(c.ring > 0 && !line) ? g : ring(g, c, r => { r.splice(c.i, 1); }); };
/** Thins a line drawn by hand to the points that carry its shape. */
export function thin(p: LngLat[], tol: number): LngLat[] { if (p.length < 3) return p; const keep = new Uint8Array(p.length), k = Math.cos(p[0][1] * Math.PI / 180); keep[0] = keep[p.length - 1] = 1; const go = (a: number, b: number) => { const [ax, ay] = p[a], dx = (p[b][0] - ax) * k, dy = p[b][1] - ay, L = dx * dx + dy * dy; let far = 0, at = 0; for (let i = a + 1; i < b; i++) { const x = (p[i][0] - ax) * k, y = p[i][1] - ay, u = L ? clamp((x * dx + y * dy) / L, 0, 1) : 0, d = Math.hypot(x - dx * u, y - dy * u); if (d > far) { far = d; at = i; } } if (far > tol) { keep[at] = 1; go(a, at); go(at, b); } }; go(0, p.length - 1); return p.filter((_, i) => keep[i]); }
/** The areas and lines of a scene as GeoJSON, with their dates and how sure they are. */
export function toGeo(s: Scene, pick: (id: string) => Geometry | null, only?: string[]) { return { type: 'FeatureCollection' as const, features: s.layers.flatMap(l => { if (l.type !== 'highlight' || only && !only.includes(l.id)) return []; const g = l.geo ?? pick(l.place); if (!g) return []; const w = s.eras?.filter(e => l.when?.includes(e.id)); const own = l.geo ? { outline: SURE[l.sure ?? 'user'], outlineSource: l.source || undefined } : {}; return [{ type: 'Feature' as const, properties: { name: l.name, color: l.color, ...own, ...(w?.length ? { dates: w.map(e => e.until ? `${e.label} to ${e.until}` : e.label), certainty: [...new Set(w.map(e => trust(e, [l])))].join(', '), uncertainty: [...new Set(w.map(e => e.unsure).filter(Boolean))].join('; ') || undefined, source: [...new Set(w.map(e => e.source).filter(Boolean))].join('; ') || undefined } : {}) }, geometry: g }]; }) }; }

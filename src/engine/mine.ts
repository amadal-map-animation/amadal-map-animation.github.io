/* Your own scene templates. A scene is kept with the place it was built around, and using it again carries the whole composition to another place. */
import { angle, heading } from './camera';
import { go } from './kit';
import { place, type Place } from './places';
import type { LngLat, Scene } from './types';

/** What a scene is about: its first area, else its first named point, else what the camera ends on. */
export function heart(s: Scene): Place {
  for (const l of s.layers) if (l.type === 'highlight' && l.place) { const p = place(l.place); if (p) return structuredClone(p); }
  for (const l of s.layers) if ((l.type === 'label' || l.type === 'marker') && l.text) { const p = l.place && place(l.place); return p ? structuredClone(p) : { type: 'city', id: '', name: l.text, names: [l.text], parent: '', lng: l.lng, lat: l.lat, w: 0 }; }
  const k = s.cam.pos.keys, [lng, lat] = k.length ? k[k.length - 1].v : s.cam.pos.base; return { type: 'city', id: '', name: s.name, names: [s.name], parent: '', lng, lat, w: 0 };
}
const middle = (p: Place): LngLat => p.bbox ? [(p.bbox[0] + p.bbox[2]) / 2, (p.bbox[1] + p.bbox[3]) / 2] : [p.lng, p.lat], wide = (p: Place) => p.bbox ? Math.max((p.bbox[2] - p.bbox[0]) * Math.cos((p.bbox[1] + p.bbox[3]) / 2 * Math.PI / 180), p.bbox[3] - p.bbox[1]) : 0;
const POINT = new Set(['a', 'b', 'to', 'from', 'base', 'v']), LINE = new Set(['via', 'path', 'coordinates']);
/** The same scene somewhere else. Distances and the camera's height follow the size of the new place; words, colours, timing and effects stay. */
export function carryTo(s: Scene, from: Place, to: Place): Scene {
  const A = middle(from), B = middle(to), k = wide(from) && wide(to) ? wide(to) / wide(from) : 1, dz = -Math.log2(k), far = (p: number[]) => { const d = angle(A, p as LngLat); return d < 1e-9 ? [...B] : go(B, d * 6371 * k, heading(A, p as LngLat)); }, two = (v: any) => Array.isArray(v) && v.length === 2 && v.every(x => typeof x === 'number'), deep = (v: any): any => two(v) ? far(v) : v.map(deep), low = from.name.toLowerCase();
  const walk = (o: any, geo: boolean) => { if (Array.isArray(o)) { o.forEach(x => x && typeof x === 'object' && walk(x, geo)); return; } if (typeof o.lng === 'number' && typeof o.lat === 'number') { [o.lng, o.lat] = far([o.lng, o.lat]); if (Array.isArray(o.bbox)) delete o.bbox; } for (const [n, v] of Object.entries(o) as [string, any][]) { if (v == null) continue; if (n === 'km' && typeof v === 'number') o[n] = v * k; else if (typeof v === 'string' && (n === 'text' || n === 'title' || n === 'name' || n === 'caption') && v.toLowerCase().includes(low)) o[n] = v.replace(new RegExp(low.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), to.name); else if (typeof v !== 'object') continue; else if (LINE.has(n) && Array.isArray(v)) o[n] = deep(v); else if (POINT.has(n) && two(v) && (geo || n === 'a' || n === 'b' || n === 'to' || n === 'from')) o[n] = far(v); else if (n !== 'style' && n !== 'look' && n !== 'e') walk(v, geo && n !== 'fx'); } };
  const c = structuredClone(s); for (const [n, t] of Object.entries(c.cam) as [string, any][]) { if (!t || typeof t !== 'object') continue; if (n === 'pos') { t.base = far(t.base); for (const q of t.keys) q.v = far(q.v); } if (n === 'zoom') { t.base += dz; for (const q of t.keys) q.v += dz; } }
  if (c.cam.lng && c.cam.lat) { delete c.cam.lng; delete c.cam.lat; }
  for (const l of c.layers as any[]) { const old = l.place, gone = l.type === 'route'; walk(l, false); if (l.anim?.km) { l.anim.km.base *= k; for (const q of l.anim.km.keys) q.v *= k; } if (old && old === from.id) l.place = to.id || undefined; else if (old && l.type !== 'highlight') delete l.place; if (gone) for (const g of l.legs ?? []) { delete g.path; delete g.meters; delete g.seconds; delete g.sig; delete g.err; } }
  for (const m of c.moves ?? []) { walk(m, false); if (m.v.zoom !== undefined) m.v.zoom += dz; if (m.target) m.target.name = to.name; }
  c.name = c.name.replace(from.name, to.name); delete c.thumb; return c;
}

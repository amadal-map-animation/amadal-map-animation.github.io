/* Pieces the scene templates are put together from: places, camera shots, titles and schematic lands. */
import { DEFAULT_FOV, RE, angle, fitZoom, heading } from './camera';
import { highlight, label, look, marker, panel, scene, eraOf } from './defaults';
import { join, multi, shared } from './draw';
import { PRESETS as FX, applyPreset, makeFx } from './fx';
import { applyMove, MOVES } from './moves';
import { search, world, type Place, type PlaceType } from './places';
import { withPreset } from './style';
import type { Geometry } from 'geojson';
import type { Cam, Ease, Era, GeoShape, HighlightLayer, Layer, LngLat, Look, PanelLayer, Scene, TextStyle } from './types';
import { clamp } from './types';
export type Collection = 'earth' | 'travel' | 'country' | 'history' | 'docu' | 'data' | 'geo' | 'free';
export interface Ask { label: string; def: string; types?: PlaceType[]; at?: Place }
/** A scene template. It only puts ordinary, editable elements together. */
export interface Template { id: string; name: string; note: string; /** What its own look is called, when its name says what it is for. */ look?: string; col: Collection; /** Other words people look for it with. */ words: string; ask: Ask[]; /** Takes a list instead of fixed questions. */ many?: string[]; types?: PlaceType[]; /** What the template cannot know and says so. */ honest?: string; make: (p: Place[], aspect: number) => Scene | Promise<Scene> }
export const AREA: PlaceType[] = ['country', 'region', 'province', 'continent', 'land'], LAND: PlaceType[] = ['country', 'region', 'province'], CITY: PlaceType[] = ['city', 'peak'], ANY: PlaceType[] = ['city', 'peak', 'country', 'region', 'province', 'land', 'range'];
export const mv = (id: string) => MOVES.find(m => m.id === id)!;
export const cam = (p: { lng: number; lat: number }, zoom: number, pitch = 0, bearing = 0, x: Partial<Cam> = {}): Cam => ({ lng: p.lng, lat: p.lat, zoom, pitch, bearing, roll: 0, fov: DEFAULT_FOV, ...x });
export const spot = (name: string, lat: number, lng: number): Place => ({ type: 'city', id: '', name, names: [name], parent: '', lng, lat, w: 0 });
/** The place a template starts with. `Name@lat,lng` is a spot that no map index knows, such as a ruin. */
export const byDefault = (q: string, types?: PlaceType[]): Place | null => { const [n, at] = q.split('@'); if (at) { const [la, lo] = at.split(',').map(Number); return spot(n, la, lo); } return search(n, types)[0] ?? null; };
export const box = (p: Place, pad = 2.6): number[] => p.bbox ?? [p.lng - pad / Math.cos(p.lat * Math.PI / 180), p.lat - pad * .7, p.lng + pad / Math.cos(p.lat * Math.PI / 180), p.lat + pad * .7];
export const mid = (p: Place | number[]) => { const b = Array.isArray(p) ? p : p.bbox; return b ? { lng: (b[0] + b[2]) / 2, lat: (b[1] + b[3]) / 2 } : { lng: (p as Place).lng, lat: (p as Place).lat }; };
export const around = (...b: number[][]) => [Math.min(...b.map(x => x[0])), Math.min(...b.map(x => x[1])), Math.max(...b.map(x => x[2])), Math.max(...b.map(x => x[3]))];
export const ll = (p: { lng: number; lat: number }): LngLat => [p.lng, p.lat];
export const E = { io: { k: 'bezier', p: [.42, 0, .58, 1] } as Ease, cine: { k: 'bezier', p: [.65, 0, .2, 1] } as Ease, out: { k: 'bezier', p: [.15, .6, .3, 1] } as Ease, lin: { k: 'bezier', p: [.333, .333, .667, .667] } as Ease, thru: { k: 'smooth' } as Ease, hold: { k: 'hold' } as Ease };
/** Writes the camera as ordinary keyframes: moments in seconds, what the camera sees, and how it leaves. */
export function shots(s: Scene, a: number, l: [number, Cam, Ease?][]) { applyMove(s, { ...mv('push'), keys: () => l.map(([t, c, e]) => ({ t: t / s.dur, c, e: e ?? E.io })) }, { from: l[0][1], target: { name: s.name, lng: l[0][1].lng, lat: l[0][1].lat }, aspect: a, start: 0, dur: s.dur, power: 1, dir: 1 }); for (const c of ['pos', 'zoom', 'pitch', 'bearing', 'roll', 'fov'] as const) for (const k of (s.cam[c]?.keys ?? []) as any[]) { const h = l.find(x => Math.abs(x[0] - k.t) < 1e-3); if (h?.[2]) k.e = structuredClone(h[2]); } }
export function S(name: string, dur: number, style: string, x: { look?: Partial<Look>; layers?: Layer[]; eras?: Era[]; cam?: Cam } = {}): Scene { const s = scene(name, x.cam ?? cam({ lng: 0, lat: 20 }, 2), dur, { look: { ...withPreset(look({ clouds: 0 }), style), ...x.look } }); s.layers = x.layers ?? []; if (x.eras) s.eras = x.eras; return s; }
export const type = (font: TextStyle['font'], size: number, weight = 700, x: Partial<TextStyle> = {}): TextStyle => ({ font, size, weight, tracking: 0, caps: false, look: 'plain', ...x });
export const serif = (size: number) => type('caslon', size, 400, { tracking: .02 });
/** A title set in the frame. */
export const title = (text: string, sub: string, at: number, end: number, x: Partial<PanelLayer> = {}) => panel('card', at, end - at, { name: 'Title', tone: 'clear', font: 'wide', size: 64, w: 1100, x: -.94, y: .84, title: text, text: sub, ...x });
export const note = (text: string, at: number, end: number, x: Partial<PanelLayer> = {}) => panel('card', at, end - at, { name: 'Note', size: 30, w: 460, title: '', text, x: .94, y: .86, ...x });
export const card = (head: string, text: string, foot: string, at: number, end: number, x: Partial<PanelLayer> = {}) => panel('card', at, end - at, { size: 36, w: 500, title: head, text, foot, ...x });
export const name = (p: { lng: number; lat: number; name: string; id?: string }, at: number, end: number, x: Partial<Extract<Layer, { type: 'label' }>> = {}) => label(p.lng, p.lat, p.name, at, end - at, { place: p.id || undefined, style: type('archivo', 46, 700), inDur: .8, ...x });
export const dot = (p: { lng: number; lat: number; name: string; id?: string }, at: number, end: number, x: Partial<Extract<Layer, { type: 'marker' }>> = {}) => marker(p.lng, p.lat, p.name, at, end - at, { place: p.id || undefined, shape: 'dot', size: 28, style: type('archivo', 32, 650), inDur: .6, ...x });
export const area = (p: Place, at: number, end: number, x: Partial<HighlightLayer> = {}, ...fx: string[]) => { const h = highlight(p.id, p.name, at, end - at, { dim: 0, ...x }); for (const id of fx) applyPreset(h, FX.find(f => f.id === id)!); return h; };
/** Runs one library effect on an element with its own timing. */
export const run = <T extends Layer>(l: T, id: string, at = 0, dur?: number) => { applyPreset(l, FX.find(f => f.id === id)!, { at, dur }); return l; };
export { makeFx };

// ---------- schematic lands
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** The point a distance away in a direction. */
export function go(p: LngLat, km: number, deg: number): LngLat { const d = km * 1000 / RE, b = deg * Math.PI / 180, la = p[1] * Math.PI / 180, lo = p[0] * Math.PI / 180, y = Math.asin(Math.sin(la) * Math.cos(d) + Math.cos(la) * Math.sin(d) * Math.cos(b)); return [(lo + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la), Math.cos(d) - Math.sin(la) * Math.sin(y))) * 180 / Math.PI, y * 180 / Math.PI]; }
/** A made-up land around a place: an uneven outline that is always the same for the same number, and larger ones contain smaller ones. It never stands for a real border. */
export function blob(c: LngLat, km: number, seed = 1, lean = 0, long = 1): Geometry { const n = 72, r = Array.from({ length: n }, (_, i) => { const u = i / n * Math.PI * 2, k = [2, 3, 5, 8, 13].reduce((a, f, j) => a + Math.sin(u * f + rnd(seed * 9 + j) * 6.28) * [.13, .11, .07, .04, .025][j], 0), t = (i / n * 360 - lean) * Math.PI / 180; return go(c, km * (1 + k) * (1 + (long - 1) * Math.max(0, Math.cos(t))), i / n * 360); }); return { type: 'Polygon', coordinates: [[...r, r[0]]] }; }
/** The part of an outline that lies on land. */
export function onLand(g: Geometry): Geometry { const land = world().land; if (!land) return g; const all = multi(g).flat(2), b = [Math.min(...all.map(p => p[0])), Math.min(...all.map(p => p[1])), Math.max(...all.map(p => p[0])), Math.max(...all.map(p => p[1]))], out: Geometry[] = []; for (const f of land.features) { const m = multi(f.geometry).filter(q => { let x0 = 999, y0 = 999, x1 = -999, y1 = -999; for (const p of q[0]) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } return x0 < b[2] && x1 > b[0] && y0 < b[3] && y1 > b[1]; }); if (!m.length) continue; const r = shared({ type: 'MultiPolygon', coordinates: m }, g); if (r) out.push(r); } return out.length ? drop(join(...out)) : g; }
const size = (r: number[][]) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]); return Math.abs(a / 2); };
/** Leaves out crumbs along coasts and between countries. */
function drop(g: Geometry): Geometry { const m = multi(g), big = Math.max(...m.map(p => size(p[0]))); const k = m.filter(p => size(p[0]) > big * .004).map(p => p.filter((r, i) => !i || size(r) > big * .002)); return k.length === 1 ? { type: 'Polygon', coordinates: k[0] } : { type: 'MultiPolygon', coordinates: k }; }
export const realm = (c: LngLat, km: number, seed = 1, lean = 0, long = 1) => onLand(blob(c, km, seed, lean, long)) as GeoShape;
export const land = (label: string, geo: Geometry, at: number, end: number, x: Partial<HighlightLayer> = {}, ...fx: string[]) => { const h = highlight('', label, at, end - at, { geo: geo as GeoShape, dim: 0, inAnim: 'none', ...x }); for (const id of fx) applyPreset(h, FX.find(f => f.id === id)!); return h; };
/** Brings an outline to another place without changing its size, for a true comparison. Turning it over the globe keeps every distance. */
export function carry(g: Geometry, from: LngLat, to: LngLat): Geometry { const f = (p: number[]) => go(to, angle(from, p as LngLat) * RE / 1000, heading(from, p as LngLat)) as number[]; return { type: 'MultiPolygon', coordinates: multi(g).map(p => p.map(r => r.map(f))) }; }
export const eras = (l: [string, number, string?, Era['blend']?, number?][]) => l.map(([t, at, head, blend, bdur], i) => eraOf(t, at, { title: head, blend: blend ?? 'cross', bdur: i ? bdur ?? 1.2 : 0, sure: 'example' }));
export const fit = (b: number[], a: number, fill = .7) => fitZoom(b, a, fill);
export const PAPER = 'Schematic states, not historical evidence';
export { clamp };

/* Scene templates for one land. Each is directed on its own: its mechanism, its camera, its rhythm, where the type stands and how it leaves. None of them shares a timeline with another. */
import { bezier } from './anim';
import { label } from './defaults';
import { E, S, area, box, cam, clamp, dot, fit, makeFx, mid, run, serif, shots, type, AREA, type Template } from './kit';
import { T, one } from './cat-places';
import { places, regionsOf, shape, type Place } from './places';
import type { Cam, Ease, Fx, HighlightLayer, LabelLayer, Look, LngLat, Scene, TextStyle } from './types';

type P2 = { lng: number; lat: number };
interface Set { p: Place; a: number; b: number[]; c: P2; w: number; h: number; /** Tall frames set their type above or below the land instead of beside it. */ tall: boolean; s: Scene; d: number }
type Make = (o: Set) => void | Promise<void>;
const K = (id: string, nm: string, nt: string, words: string, def: string, d: number, style: string, make: Make, look?: Partial<Look>, x: Partial<Template> = {}): Template => T('country', id, nm, nt, 'country region highlight ' + words, one('Which country or region?', def, AREA), async ([p], a) => { const b = box(p), s = S(p.name, d, style, { look }); await make({ p, a, b, c: mid(b), w: b[2] - b[0], h: b[3] - b[1], tall: a < 1.2, s, d }); return s; }, x);
/** The camera that shows a place somewhere else than in the middle: across and down, -1 to 1. */
const seen = (c: P2, a: number, z: number, x: number, y: number, pitch = 0, bearing = 0, o: Partial<Cam> = {}) => { const W = 512 * 2 ** z * Math.cos(c.lat * Math.PI / 180), dx = x * 540 * a, dy = y * 540, r = bearing * Math.PI / 180, X = dx * Math.cos(r) - dy * Math.sin(r), Y = dx * Math.sin(r) + dy * Math.cos(r); return cam({ lng: c.lng - X * 360 / W, lat: clamp(c.lat + Y * 360 / W * Math.cos(c.lat * Math.PI / 180), -78, 78) }, z, pitch, bearing, o); };
/** How much further back the camera stands when a wide land is set to one side, so that it does not leave the frame there. */
const crowd = (b: number[], a: number, fill: number, x: number) => Math.max(0, Math.log2(fill * Math.min(1, (b[2] - b[0]) * Math.cos((b[1] + b[3]) / 2 * Math.PI / 180) / (b[3] - b[1]) / a) / (1.04 - Math.abs(x))));
/** Zoom and place for a land with its name under it. Where the land fills the height it moves up and back, so that the name does not lie on its tip. */
const above = (b: number[], a: number, fill: number): [number, number] => (b[2] - b[0]) * Math.cos((b[1] + b[3]) / 2 * Math.PI / 180) / (b[3] - b[1]) < a ? [fit(b, a, Math.min(fill, .6)), -.16] : [fit(b, a, fill), 0];
/** A line of type that stands in the frame. */
const say = (o: Set, text: string, at: number, x: number, y: number, style: TextStyle, how: string, dur: number, q: Partial<LabelLayer> = {}, end = o.d) => { const l = label(o.p.lng, o.p.lat, text, at, end - at, { name: text.split('\n')[0] || 'Text', place: text === o.p.name ? o.p.id : undefined, style, inAnim: 'none', outAnim: 'none', fix: [x, y], ...q } as any) as LabelLayer; return how ? run(l, how, 0, dur) : l; };
/** Sets moment and length of one animation on an element. */
const when = (l: { fx?: Fx[] }, k: string, at: number, dur: number, v?: Record<string, number>, x: Partial<Fx> = {}) => { for (const f of l.fx ?? []) if (f.k === k) Object.assign(f, { at, dur }, v ? { v: { ...f.v, ...v } } : {}, x); return l; };
const leave = (l: { fx?: Fx[] }, k: string, dur: number, x: Partial<Fx> = {}, at = 0) => { (l as any).outAnim = 'none'; (l.fx ??= []).push(makeFx(k, { side: 'out', at, dur, ...x })); };
const deg = (p: P2) => `${Math.abs(p.lat).toFixed(1)}° ${p.lat < 0 ? 'S' : 'N'}   ${Math.abs(p.lng).toFixed(1)}° ${p.lng < 0 ? 'W' : 'E'}`, capital = (p: Place) => places('city').filter(q => q.cap && (q.parent === p.name || q.parent === p.id)).sort((a, b) => b.w - a.w)[0];
const wide = (n: number, x: Partial<TextStyle> = {}) => type('wide', n, 800, x), sans = (n: number, w = 600, x: Partial<TextStyle> = {}) => type('archivo', n, w, x), B = (...p: [number, number, number, number]): Ease => ({ k: 'bezier', p });
/** Long names get smaller type, so that they stay inside the frame. */
const sized = (t: string, n: number, room = 13) => Math.round(n * Math.min(1, room / Math.max(1, ...t.split('\n').map(l => l.length))));

/** Points along the main border, from its northernmost one, the way a drawn border runs. */
async function walk(p: Place): Promise<((f: number) => LngLat) | null> {
  const f = await shape(p.id, 'mar').catch(() => null), g = f?.geometry as any, rs: LngLat[][] = g?.type === 'Polygon' ? g.coordinates : g?.type === 'MultiPolygon' ? g.coordinates.flat() : []; if (!rs.length) return null; const d = rs.map(r => { const s = [0]; for (let i = 1; i < r.length; i++) s.push(s[i - 1] + Math.hypot((r[i][0] - r[i - 1][0]) * Math.cos(r[i][1] * Math.PI / 180), r[i][1] - r[i - 1][1])); return { r, s, L: s[s.length - 1] }; }).sort((x, y) => y.L - x.L)[0]; let n = 0; d.r.forEach((q, i) => { if (q[1] > d.r[n][1]) n = i; });
  return u => { const t = (((d.s[n] + u * d.L) % d.L) + d.L) % d.L; let i = 1; while (i < d.s.length - 1 && d.s[i] < t) i++; const k = (t - d.s[i - 1]) / (d.s[i] - d.s[i - 1] || 1), q = d.r[i - 1], z = d.r[i]; return [q[0] + (z[0] - q[0]) * k, q[1] + (z[1] - q[1]) * k]; };
}
/** The middle of several border points, so that a camera glides instead of shaking along every bay. */
const eased = (f: (u: number) => LngLat, u: number, w = .05): P2 => { let x = 0, y = 0; for (let i = -3; i <= 3; i++) { const p = f(u + i / 3 * w); x += p[0] / 7; y += p[1] / 7; } return { lng: x, lat: y }; };

export const COUNTRY: Template[] = [
  K('country', 'Border, colour, name', 'A wide map, a calm approach, the border from one corner, then its colour and its name. The last second and a half is still', 'border outline reveal highlight حدود إبراز', 'Morocco', 8, 'cinema', o => {
    const { p, a, b, c, s, d } = o, z = fit(b, a, .66); shots(s, a, [[0, cam({ lng: c.lng - 4, lat: c.lat - 2 }, Math.max(1.9, z - 2.3)), B(.8, 0, .22, 1)], [3.5, cam(c, z - .07), E.io], [6.5, cam(c, z)]]);
    const h = when(area(p, 0, d, { inAnim: 'none', fill: 0, line: 5, glow: .5, color: '#F5C542' }, 'b-trace'), 'trace', 3, 2, undefined, { ease: B(.45, .05, .35, 1) }) as HighlightLayer; h.anim = { fill: { base: 0, keys: [{ id: 'a', t: 4.5, v: 0, e: E.io }, { id: 'b', t: 5.5, v: .2, e: E.io }] } } as any;
    s.layers = [when(say(o, p.name, 5.5, o.tall ? 0 : .5, o.tall ? .8 : .62, wide(sized(p.name, 84), { caps: true }), 't-track', 1), 'track', 0, 1, { from: .6 }) as LabelLayer, h]; }),
  K('c-ride', 'Cinematic border discovery', 'Starts close to the ground, rides along the border as it is drawn, then pulls back to the whole land', 'border outline trace follow حدود رسم', 'Morocco', 8, 'cinema', async o => {
    const { p, a, b, c, s, d } = o, z = fit(b, a, .66), ride = B(.45, .05, .5, 1), T0 = 1, TD = 4.2, f = await walk(p), near = z + 2.1, at = (t: number) => bezier(ride.k === 'bezier' ? ride.p : [0, 0, 1, 1], clamp((t - T0) / TD, 0, 1));
    const go = f ? [1.3, 2, 2.7, 3.3, 3.8].map((t, i): [number, Cam, Ease] => [t, cam(eased(f, at(t)), near - i * .12, 48 - i * 3, -18 + i * 7), i === 4 ? B(.45, 0, .2, 1) : E.thru]) : [];
    shots(s, a, f ? [[0, cam(eased(f, 0), near + .8, 58, -30), E.out], ...go, [5.4, cam(c, z, 0, 0), E.out], [d, cam(c, z + .05)]] : [[0, cam(c, z + 1.6, 50, -20), E.cine], [5.4, cam(c, z), E.out], [d, cam(c, z + .05)]]);
    const h = when(area(p, 0, d, { inAnim: 'none', fill: 0, line: 5, glow: .5, color: '#F5C542' }, 'b-trace'), 'trace', T0, TD, undefined, { ease: ride }) as HighlightLayer; h.anim = { fill: { base: 0, keys: [{ id: 'a', t: 5, v: 0, e: E.io }, { id: 'b', t: 6.2, v: .16, e: E.io }] } } as any; leave(h, 'fade', .7);
    s.layers = [when(say(o, p.name, 5.4, o.tall ? 0 : .5, o.tall ? .8 : .62, wide(sized(p.name, 84), { caps: true }), 't-track', 1.1, { outAnim: 'fade', outDur: .6 }), 'track', 0, 1.1, { from: 1.1 }) as LabelLayer, h]; }),

  K('c-ink', 'Historical ink', 'Ink soaks into bare paper, a pen draws the border by hand, old type is written last', 'ink bleed parchment old حبر تاريخي', 'Turkey', 9, 'historical', o => {
    const { p, a, b, c, w, s, d, tall } = o, z = fit(b, a, .6); shots(s, a, [[0, cam({ lng: c.lng - w * .05, lat: c.lat }, z - .1, 0, -2.2), E.lin], [d, cam({ lng: c.lng + w * .05, lat: c.lat }, z + .14, 0, 1.8)]]);
    const h = area(p, 0, d, { inAnim: 'none', color: '#7a2e1a', lineColor: '#3a2010', fill: .5, line: 4, glow: 0 }, 'f-ink', 'b-ink'); when(h, 'ink', 1, 2.4); when(h, 'inkline', 2.4, 2.1); leave(h, 'fade', 1.4);
    s.layers = [say(o, p.name, 4.5, 0, tall ? -.5 : -.66, serif(sized(p.name, 118)), 't-write', 1.5, { color: '#3a2010', outAnim: 'fade', outDur: 1.2 }), h]; }),

  K('c-sat', 'Satellite discovery', 'A slow orbit, a sudden dive, clouds that part, and only then a thin border', 'space orbit clouds imagery قمر صناعي', 'Japan', 10, 'satellite', o => {
    const { p, a, b, c, s, d } = o, z = fit(b, a, .74), k = capital(p); shots(s, a, [[0, cam({ lng: c.lng - 58, lat: c.lat * .35 }, 1.5, 0, 0), E.lin], [2, cam({ lng: c.lng - 34, lat: c.lat * .5 }, 1.62, 0, 0), B(.72, 0, .28, 1)], [4.8, cam(c, z - .18, 24, -14), E.out], [d, cam(c, z + .06, 30, 6)]]);
    const veil = area(p, 3.4, 6.6, { name: 'Clouds', inAnim: 'fade', inDur: 1.1, outAnim: 'fade', outDur: .5, fill: 0, line: 0, glow: 0 }, 'x-cloudbreak'); when(veil, 'cloudbreak', 1.1, 2, { keep: 0 }); const h = when(area(p, 5.8, d, { inAnim: 'none', color: '#ffffff', fill: .03, line: 2.2, glow: .15 }, 'b-dual'), 'dual', .2, 1.5) as HighlightLayer;
    s.layers = [say(o, p.name, 7.5, -.88, .68, sans(sized(p.name, 74), 700), 't-mask', .8, { ax: -1 }), say(o, k ? `${k.name}   ${deg(c)}` : deg(c), 8.1, -.88, .82, sans(36, 500, { tracking: .06 }), 't-fade', .7, { ax: -1, opacity: .85 }), h, veil]; }, { clouds: .3 }),

  K('docu', 'Editorial minimal', 'The land steps out of a clean page, moves aside, and the type takes the free half', 'editorial magazine clean minimal page تحريري', 'Iceland', 5, 'minimal', o => {
    const { p, a, b, c, s, d, tall } = o, z = fit(b, a, tall ? .8 : .52); shots(s, a, [[0, cam(c, z), E.hold], [1.4, cam(c, z), B(.6, 0, .1, 1)], [2.6, seen(c, a, z - .05, tall ? 0 : .46, tall ? .3 : 0), E.hold], [d, seen(c, a, z - .05, tall ? 0 : .46, tall ? .3 : 0)]]);
    const h = when(area(p, 0, d, { inAnim: 'none', outAnim: 'none', color: '#1b2430', fill: 0, line: 0, glow: 0 }, 'o-negative'), 'negative', .4, 1.1, { soft: .9 }) as HighlightLayer, L = tall ? -.84 : -.86, nm = p.name.split(' ').length > 1 && p.name.length > 12 ? p.name.replace(' ', '\n') : p.name;
    s.layers = [say(o, nm, 2.4, L, tall ? -.62 : -.1, sans(sized(nm, 128, 9), 800, { tracking: -.02 }), 't-lines', .9, { ax: -1, color: '#141a22' }), say(o, deg(c), 3.1, L, tall ? -.42 : .14, sans(36, 500), 't-fade', .5, { ax: -1, color: '#5a6675' }), h]; }),

  K('c-peel', 'Paper peel', 'A blank sheet lies on the land and is pulled off by its corner, the photograph shows below', 'sheet curl sticker unwrap تقشير', 'Egypt', 6.5, 'satellite', o => {
    const { p, a, b, c, s, d, tall } = o, z = fit(b, a, .72); shots(s, a, [[0, seen(c, a, z - .06, tall ? 0 : .2, 0, 0, 5), E.hold], [.9, seen(c, a, z - .06, tall ? 0 : .2, 0, 0, 5), B(.3, 0, .2, 1)], [3.9, seen(c, a, z, tall ? 0 : .2, 0, 0, -2), E.hold], [d - .7, seen(c, a, z, tall ? 0 : .2, 0, 0, -2), B(.7, 0, .9, .5)], [d, seen(c, a, z + 1.5, 0, 0, 0, -9)]]);
    const h = when(area(p, 0, d, { inAnim: 'none', outAnim: 'none', color: '#ffffff', fill: 0, line: 3, glow: .1 }, 'x-peel'), 'peel', .7, 3) as HighlightLayer; h.fx![0].dir = 45;
    s.layers = [say(o, p.name, 3.1, tall ? 0 : -.86, tall ? .74 : .02, wide(sized(p.name, 104, 8), { caps: true }), 't-unfold', .7, { ax: tall ? 0 : -1, outAnim: 'fade', outDur: .3 }), h]; }, { borders: .2 }),

  K('c-magnet', 'Magnetic assembly', 'Shards hang in the air until something pulls them together, the hit shakes the frame', 'pieces shards assemble magnet impact تجميع مغناطيسي', 'Vietnam', 7, 'dark', o => {
    const { p, a, b, c, s, d, tall } = o, z = fit(b, a, .74), at = (k: number, y = 0, r = 0) => seen(c, a, z + k, tall ? 0 : -.32, y, 0, r); shots(s, a, [[0, at(.22, 0, -7), E.lin], [3.5, at(.05, 0, -1), B(.9, 0, 1, .6)], [3.72, at(-.1, .012, .7), E.out], [3.84, at(.04, -.01, -.4), E.out], [4.05, at(0), E.lin], [d, at(-.04)]]);
    const h = when(area(p, 0, d, { inAnim: 'none', color: '#4fd1b5', fill: .55, line: 3, glow: .6 }, 'x-assemble'), 'assemble', .1, 3.6, { from: 0 }) as HighlightLayer; leave(h, 'assemble', .9, { ease: B(.6, 0, 1, .5), v: { far: 900, n: 54, from: 0 } });
    s.layers = [say(o, p.name, 3.7, tall ? 0 : .34, tall ? .78 : -.06, wide(sized(p.name, 100, 8), { caps: true }), 't-slam', .55, { outAnim: 'fade', outDur: .35 }), h]; }),

  K('c-grid', 'Blueprint construction', 'Reference lines, corner points and straight edges first, then the exact border and its measures', 'plan technical drawing measure مخطط هندسي', 'Madagascar', 8.5, 'blueprint', o => {
    const { p, a, b, c, s, d, tall } = o, z = fit(b, a, .62); shots(s, a, [[0, seen(c, a, z, tall ? 0 : .22, 0)]]); const h = when(area(p, 0, d, { inAnim: 'none', color: '#8be0ff', lineColor: '#ffffff', fill: .08, line: 3, glow: 0 }, 'x-construct'), 'construct', .3, 5.4) as HighlightLayer; leave(h, 'construct', 1.1);
    s.layers = [say(o, p.name, 5.2, -.88, -.74, sans(54, 600, { tracking: .22, caps: true }), 't-type', 1.1, { ax: -1, outAnim: 'fade', outDur: .4 }), say(o, deg(c), 6.1, -.88, -.58, sans(34, 500, { tracking: .1 }), 't-type', .9, { ax: -1, outAnim: 'fade', outDur: .4, opacity: .8 }), h]; }),

  K('c-contour', 'Contour model', 'Lines of real height become a stepped model while the camera leans over it', 'topographic elevation layers model كنتور', 'Switzerland', 9, 'topographic', o => {
    const { p, a, b, c, s, d } = o, z = fit(b, a, a < .7 ? .56 : .72); shots(s, a, [[0, cam(c, z - .1, 0, 0), E.io], [1.6, cam(c, z - .1, 0, 0), B(.5, 0, .3, 1)], [6.2, cam(c, z + .12, 46, 28), E.lin], [d, cam(c, z + .14, 48, 38)]]); const h = when(area(p, 0, d, { inAnim: 'none', color: '#5a3d22', fill: 0, line: 3, glow: 0 }, 'x-contour'), 'contour', .3, 5.2, { far: 130, n: 10 }) as HighlightLayer; leave(h, 'contour', 1);
    s.layers = [say(o, p.name, 5.6, .88, .8, sans(sized(p.name, 72), 750), 't-right', .7, { ax: 1, color: '#26313c', outAnim: 'fade', outDur: .5 }), h]; }, { relief: 0, borders: .2 }),

  K('c-solid', 'Border to solid', 'The line grows walls, the walls get a top, and the block turns in the light', '3d raise extrude model block مجسم', 'Italy', 7.5, 'pastel', o => {
    const { p, a, b, c, s, d, tall } = o, z = fit(b, a, .72), x = tall ? 0 : .3; shots(s, a, [[0, seen(c, a, z + .3, x, 0, 0, 14), E.io], [2, seen(c, a, z + .08, x, 0, 22, 6), E.cine], [5, seen(c, a, z, x, 0, 38, -16), E.lin], [d, seen(c, a, z, x, 0, 38, -22)]]); const h = when(area(p, 0, d, { inAnim: 'none', color: '#E5794E', fill: .9, line: 3, lineColor: '#ffffff', glow: 0 }, 'x-solid'), 'solid', .2, 3.9, { far: 74 }) as HighlightLayer; leave(h, 'solid', .8);
    s.layers = [say(o, p.name, 3.6, tall ? 0 : -.84, tall ? -.78 : .1, wide(sized(p.name, 110, 8)), 't-up', .6, { ax: tall ? 0 : -1, color: '#ffffff', outAnim: 'fade', outDur: .4 }), h]; }),

  K('c-fold', 'Unfolding map', 'A folded sheet opens crease by crease on the table, then the camera leans over it', 'folded paper travel map crease خريطة مطوية', 'Indonesia', 8.5, 'vintage', o => {
    const { p, a, b, c, w, s, d } = o, z = fit(b, a, .84); shots(s, a, [[0, cam(c, z), E.hold], [4.7, cam(c, z), E.io], [d, cam({ lng: c.lng + w * .06, lat: c.lat }, z + .26, 0, 2.5)]]); const sheet = when(area(p, 0, 4.9, { name: 'Folded sheet', inAnim: 'none', outAnim: 'none', fill: 0, line: 0, glow: 0 }, 'x-mapfold'), 'mapfold', .2, 4.5) as HighlightLayer, h = when(area(p, 4.6, d, { inAnim: 'none', color: '#a8432d', fill: .42, line: 2.5, glow: 0 }, 'f-hatch'), 'hatch', 0, 1.8) as HighlightLayer;
    s.layers = [say(o, p.name, 5.7, 0, -.64, serif(sized(p.name, 108)), 't-curve', 1.2, { color: '#4a2d14' }), h, sheet]; }, { flat: true }),

  K('c-coast', 'Coastline discovery', 'Seen from the sea: the shore first, water lines around it, the land from the coast inwards, island by island', 'coast sea islands shore water ساحل جزر', 'Philippines', 8.5, 'nautical', o => {
    const { p, a, b, c, h: H, s, d, tall } = o, z = fit(b, a, .8), x = tall ? 0 : -.24; shots(s, a, [[0, seen({ lng: c.lng, lat: c.lat + H * .24 }, a, z + 1, x, 0), B(.35, 0, .5, 1)], [4.4, seen({ lng: c.lng, lat: c.lat - H * .1 }, a, z + .55, x, 0), E.cine], [6.4, seen(c, a, z, x, 0), E.lin], [d, seen(c, a, z - .03, x, 0)]]); const h = when(area(p, 0, d, { inAnim: 'none', color: '#1f6f8b', fill: .1, line: 2.6, glow: 0 }, 'x-coastal'), 'coastal', .3, 5.4) as HighlightLayer; h.fx![0].color = '#1a5f82';
    s.layers = [say(o, p.name, 6, tall ? 0 : .8, tall ? .82 : -.72, serif(sized(p.name, 80)), 't-wave', 1.2, { ax: tall ? 0 : 1, color: '#12405e' }), h]; }),

  K('c-net', 'Urban network', 'From the capital outwards, towns light up and join while the camera backs away', 'cities lights night connections مدن شبكة', 'India', 9, 'night', o => {
    const { p, a, b, c, s, d } = o, z = fit(b, a, .72), k = capital(p) ?? { ...c, name: '' }; shots(s, a, [[0, cam(k, z + 2.6, 30, 0), E.lin], [.9, cam(k, z + 2.45, 28, 0), B(.3, 0, .35, 1)], [6, cam(c, z, 0, 0), E.lin], [d, cam(c, z - .06)]]); const h = when(area(p, 0, d, { inAnim: 'none', color: '#ffd27a', fill: 0, line: 1.6, glow: .2 }, 'x-network'), 'network', .5, 5.6, { n: 34 }) as HighlightLayer; leave(h, 'network', 1.4);
    s.layers = [say(o, p.name, 5.8, 0, .8, sans(sized(p.name, 60), 500, { tracking: .5, caps: true }), 't-blur', 1.4, { outAnim: 'fade', outDur: .8 }), ...(k.name ? [dot(k, .3, 3.4, { size: 22, color: '#ffd27a' })] : []), h]; }, {}, { honest: 'The lines join the nearest towns. They are not roads.' }),

  K('c-sun', 'Terrain light', 'Before dawn the land is dark. A low sun climbs and long mountain shadows shorten', 'sunrise shadow relief mountains light شروق تضاريس', 'Iran', 10, 'satellite', o => {
    const { p, a, b, c, s, d } = o, z = fit(b, a, .84); shots(s, a, [[0, cam(c, z + .2, 34, -24), E.lin], [d, cam(c, z, 24, 14)]]); const h = when(area(p, 0, d, { inAnim: 'none', color: '#ffd9a0', fill: 0, line: 1.8, glow: .15 }, 'x-raking'), 'raking', 0, 7.6, { stay: .8, rest: .62 }) as HighlightLayer; leave(h, 'fade', 1.6);
    s.layers = [say(o, p.name, 5, 0, -.8, serif(sized(p.name, 66)), 't-fade', 2.4, { outAnim: 'fade', outDur: 1.2 }), h]; }, { relief: 0, borders: 0 }),

  K('c-flag', 'Flag in the wind', 'Begins inside the moving cloth and jumps back until the shape of the land appears', 'flag banner cloth علم', 'Brazil', 5.5, 'cinema', o => {
    const { p, a, b, c, s, d } = o, [z, y] = above(b, a, .76); shots(s, a, [[0, cam(c, z + 2.3, 0, -10), E.lin], [1.5, cam(c, z + 2.1, 0, -7), B(.8, 0, .12, 1)], [2.7, seen(c, a, z - .05, 0, y), E.out], [d - .55, seen(c, a, z, 0, y), B(.8, 0, .95, .6)], [d, cam(c, z + 2.6, 0, 8)]]); const h = area(p, 0, d, { inAnim: 'none', color: '#ffffff', fill: 1, line: 3.5, glow: .2 }, 'f-flag'); when(h, 'flag', 0, .3, { fold: 1, whole: 1 }); h.outAnim = 'none';
    s.layers = [say(o, p.name, 2.6, 0, .8, wide(sized(p.name, 90), { caps: true }), 't-pop', .8, { outAnim: 'fade', outDur: .5 }), h]; }),

  K('c-sew', 'Stitched border', 'A needle sews the land onto the cloth, loop after loop, each pulled tight', 'thread needle embroidery craft fabric خياطة تطريز', 'Portugal', 8.5, 'pastel', async o => {
    const { p, a, b, c, s, d, tall } = o, z = fit(b, a, .74), f = await walk(p), x = tall ? 0 : -.26, q = (t: number): Cam => { if (!f) return seen(c, a, z, x, 0); const m = eased(f, clamp(t / 5.3, 0, 1), .08); return seen({ lng: c.lng + (m.lng - c.lng) * .45, lat: c.lat + (m.lat - c.lat) * .45 }, a, z + .7, x, 0, 0, Math.sin(t) * 4); }; shots(s, a, [[0, q(.3), E.thru], [1.5, q(1.5), E.thru], [2.9, q(2.9), E.thru], [4.2, q(4.2), E.cine], [6, seen(c, a, z, x, 0), E.hold], [d, seen(c, a, z, x, 0)]]);
    const h = when(area(p, 0, d, { inAnim: 'none', color: '#c2453a', fill: .16, line: 5, glow: 0 }, 'x-sew'), 'sew', .2, 5.4, { fabric: .4 }) as HighlightLayer; s.layers = [say(o, p.name, 5.7, tall ? 0 : .42, tall ? .8 : .1, serif(sized(p.name, 96, 9)), 't-underline', 1, { color: '#7a2b25' }), h]; }, { labels: undefined }),

  K('c-water', 'Watercolour', 'Pigment runs over wet paper, pools at the edges and dries. The camera never moves', 'paint aquarelle ألوان مائية', 'France', 8, 'wash', o => {
    const { p, a, b, c, s, d, tall } = o; shots(s, a, [[0, seen(c, a, fit(b, a, .74), tall ? 0 : .26, tall ? .14 : 0)]]); const h = when(area(p, 0, d, { inAnim: 'none', color: '#2f7a78', fill: .82, line: 1.2, glow: 0 }, 'f-water'), 'water', .3, 4.6, { n: 6 }) as HighlightLayer; leave(h, 'water', 1.6);
    s.layers = [say(o, p.name, 3.4, tall ? 0 : -.56, tall ? -.72 : 0, serif(sized(p.name, 104, 9)), 't-liquid', 1.8, { color: '#24605e', outAnim: 'fade', outDur: 1 }), h]; }),

  K('c-negative', 'Standing title', 'The world drains away, the land stays as a photograph with its name standing upright beside it', 'isolate silhouette vertical poster فراغ ملصق', 'Chile', 6, 'satellite', o => {
    const { p, a, b, c, s, d, tall } = o, z = fit(b, a, .86) - crowd(b, a, .86, .28), x = tall ? .2 : .28; shots(s, a, [[0, seen(c, a, z + .5, x, 0), B(.2, 0, .1, 1)], [2.2, seen(c, a, z, x, 0), E.lin], [d, seen(c, a, z - .05, x + .02, 0)]]); const h = when(area(p, 0, d, { inAnim: 'none', outAnim: 'none', fill: 0, line: 0, glow: 0 }, 'o-negative'), 'negative', 0, 1.7) as HighlightLayer; h.fx![0].color = '#e8dfd0'; leave(h, 'negative', .8, { color: '#e8dfd0' });
    s.layers = [say(o, p.name, 1.8, tall ? -.62 : -.34, 0, wide(sized(p.name, 190, 5.6), { caps: true }), 't-mask', .8, { rot: -90, color: '#1b2430', outAnim: 'fade', outDur: .4 }), h]; }),

  K('c-print', 'Cartographic printing', 'Paper goes through the press: one ink after another, out of place until the last plate', 'press ink registration cmyk طباعة', 'Spain', 7.5, 'atlas', o => {
    const { p, a, b, c, s, d } = o, z = fit(b, a, .66); shots(s, a, [[0, cam(c, z - .04), E.hold], [5, cam(c, z - .04), B(.5, 0, .3, 1)], [d, cam(c, z + .2, 0, -3)]]); const h = when(area(p, 0, d, { inAnim: 'none', color: '#b23a2a', fill: .55, line: 3, glow: 0 }, 'x-print'), 'print', .1, 4.9, { miss: 18 }) as HighlightLayer;
    s.layers = [say(o, p.name, 4.7, clamp(1 - 340 / (540 * a), 0, .62), .66, wide(sized(p.name, 84, 9), { caps: true }), 't-stamp', .5, { rot: -7, color: '#8a2a1c' }), h]; }),

  K('c-neon', 'Neon switch-on', 'Snaps in, flickers on, a light keeps racing round. Fast and loud', 'neon light running news short نيون', 'South Korea', 4, 'dark', o => {
    const { p, a, b, c, s, d } = o, [z, y] = above(b, a, .64); shots(s, a, [[0, cam(c, z - 3.2, 0, 24), B(.6, 0, .25, 1)], [.7, seen(c, a, z, 0, y), E.lin], [d - .3, seen(c, a, z + .1, 0, y, 0, -3), B(.9, 0, 1, .7)], [d, seen(c, a, z + .1, -2.2, 0, 0, -3)]]); const h = area(p, .5, d, { inAnim: 'none', outAnim: 'none', color: '#ff3d8b', fill: .1, line: 3, glow: .9 }, 'h-neon', 'b-runner'); h.fx!.filter(f => f.k === 'runner').forEach(f => { f.color = '#4df0e0'; f.every = 1.3; });
    s.layers = [say(o, p.name, .9, 0, .72, wide(sized(p.name, 100, 11), { caps: true }), 't-glitch', .5, { color: '#ffffff', outAnim: 'none' }), h]; }),

  K('c-quake', 'Seismic fracture', 'A tremor, cracks along the border, then the map around it breaks into drifting plates', 'earthquake crack break tectonic زلزال', 'Greece', 7, 'satellite', o => {
    const { p, a, b, c, s, d } = o, [z, y] = above(b, a, .6); shots(s, a, [[0, seen(c, a, z - .12, 0, y), E.lin], [1.6, seen(c, a, z - .08, 0, y), B(.7, 0, .15, 1)], [2.9, seen(c, a, z + (y ? .06 : .2), 0, y, 0, 3), E.lin], [d, seen(c, a, z + (y ? .1 : .26), 0, y, 0, 5)]]); const h = when(area(p, 0, d, { inAnim: 'none', color: '#ff9a4d', fill: .06, line: 3, glow: .6 }, 'x-fracture'), 'fracture', .3, 4.4, { gap: 130 }) as HighlightLayer;
    s.layers = [say(o, p.name, 3.4, 0, .78, wide(sized(p.name, 104, 10), { caps: true, tracking: .04 }), 't-scatter', .9), h]; }, { labels: undefined }),

  K('c-provinces', 'Region by region', 'Every real region is set down from above, from the capital to the edges, while they are counted', 'provinces states administrative regions جهات أقاليم', 'Malaysia', 8, 'minimal', async o => {
    const { p, a, b, c, s, d, tall } = o, z = fit(b, a, .74), n = (await regionsOf(p.id).catch(() => [])).length; shots(s, a, [[0, cam(c, z + .1, 40, 16), B(.4, 0, .4, 1)], [5.4, cam(c, z, 0, 0), E.hold], [d, cam(c, z)]]); const h = when(area(p, 0, d, { inAnim: 'none', color: '#4389B9', lineColor: '#1c4a69', fill: .2, line: 2.4, glow: 0 }, 'x-provinces'), 'provinces', .3, 5, { far: 340 }) as HighlightLayer; leave(h, 'provinces', 1.2);
    const l = [say(o, p.name, .5, -.88, tall ? -.84 : -.78, sans(sized(p.name, 60), 750), 't-down', .6, { ax: -1, color: '#1c2a38', outAnim: 'fade', outDur: .5 })]; if (n > 1) { const q = say(o, String(n), .3, tall ? -.88 : .88, tall ? -.68 : .74, wide(150), 't-count', 5, { ax: tall ? -1 : 1, color: '#1c4a69', outAnim: 'fade', outDur: .5, sub: 'regions' }); when(q, 'count', 0, 5, { from: 0, to: n }); l.push(q); } s.layers = [...l, h]; }),

  K('c-swarm', 'Particle formation', 'Sand in the wind finds its place, grain by grain, until the land lies still', 'sand dust particles grains رمال جسيمات', 'Algeria', 8, 'satellite', o => {
    const { p, a, b, c, s, d } = o, [z, y] = above(b, a, .72); shots(s, a, [[0, cam(c, z - .3, 48, 40), B(.3, 0, .3, 1)], [5.6, seen(c, a, z, 0, y, 20, 4), E.lin], [d, seen(c, a, z + .04, 0, y, 18, 0)]]); const h = when(area(p, 0, d, { inAnim: 'none', color: '#e6b877', fill: .12, line: 2, glow: .2 }, 'x-swarm'), 'swarm', 0, 5.4, { n: 3200 }) as HighlightLayer; h.fx![0].color = '#e0b070'; leave(h, 'swarm', 1.5, { color: '#e0b070', v: { n: 3200, drift: 60 } });
    s.layers = [say(o, p.name, 4.6, 0, .78, sans(sized(p.name, 110, 10), 500, { tracking: .16, caps: true }), 't-chars', 1.4, { outAnim: 'fade', outDur: .9 }), h]; }, { labels: undefined }),

  K('c-puzzle', 'Geographic puzzle', 'Jigsaw pieces are picked up, turned and pressed into place, the last one in the middle', 'jigsaw game education children أحجية', 'Germany', 8, 'apple', o => {
    const { p, a, b, c, s, d, tall } = o, z = fit(b, a, .7), x = tall ? 0 : .24; shots(s, a, [[0, seen(c, a, z, x, 0), E.hold], [5.6, seen(c, a, z, x, 0), B(.3, 0, .2, 1)], [6.2, seen(c, a, z + .12, x, 0), E.out], [d, seen(c, a, z + .1, x, 0)]]); const h = when(area(p, 0, d, { inAnim: 'none', color: '#2f9e6e', fill: .85, line: 3.5, lineColor: '#ffffff', glow: 0 }, 'x-puzzle'), 'puzzle', .1, 5.6, { n: 20 }) as HighlightLayer;
    s.layers = [say(o, p.name, 5.5, tall ? 0 : -.56, tall ? -.78 : 0, wide(sized(p.name, 92, 9)), 't-flip', .9, { color: '#1f6b4b' }), h]; }),

  K('c-section', 'Terrain cross section', 'The land opens like a drawer and shows the real height profile along the cut', 'profile elevation cut geology مقطع تضاريس', 'Ethiopia', 8, 'physical', o => {
    const { p, a, b, c, s, d, tall } = o, z = fit(b, a, .5), x = tall ? 0 : .2; shots(s, a, [[0, seen(c, a, z + .5, x, 0, 0, 0), E.io], [2, seen(c, a, z + .16, x, 0, 0), E.lin], [d, seen(c, a, z + .1, x, 0)]]); const h = when(area(p, 0, d, { inAnim: 'none', color: '#ffe2a8', fill: 0, line: 2.5, glow: 0 }, 'x-section'), 'section', 1.4, 2.8, { height: 130, far: 260, dim: .8 }) as HighlightLayer; leave(h, 'section', 1.1, { v: { height: 130, far: 260, dim: .8 } });
    s.layers = [say(o, p.name, .4, -.88, -.76, sans(sized(p.name, 78), 800), 't-left', .5, { ax: -1, outAnim: 'fade', outDur: .5 }), say(o, 'Height profile along the cut', 3.6, -.88, -.62, sans(34, 500), 't-fade', .6, { ax: -1, opacity: .85, outAnim: 'fade', outDur: .5 }), h]; }),

  K('c-depth', 'Depth isolation', 'The picture separates into planes: far map out of focus, land in front, the camera slides past', 'parallax focus blur layers planes عمق', 'Sri Lanka', 6, 'satellite', o => {
    const { p, a, b, c, w, s, d, tall } = o, x = tall ? 0 : -.3, z = fit(b, a, .6) - crowd(b, a, .6, .56); shots(s, a, [[0, seen({ lng: c.lng - w * .3, lat: c.lat }, a, z - .12, x, 0), E.lin], [d, seen({ lng: c.lng + w * .3, lat: c.lat }, a, z + .06, x, 0)]]); const h = when(area(p, 0, d, { inAnim: 'none', color: '#ffffff', fill: 0, line: 2, glow: .2 }, 'x-depth'), 'depth', .5, 1.6, { near: .26, blur: 34, dim: .55 }) as HighlightLayer; leave(h, 'depth', 1, { v: { near: .26, blur: 34, dim: .55 } });
    s.layers = [say(o, p.name, 1.7, tall ? 0 : .38, tall ? .8 : 0, sans(sized(p.name, 110, 9), 800, { tracking: -.01 }), 't-words', .7, { outAnim: 'fade', outDur: .5 }), h]; }),
];

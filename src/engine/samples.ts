/* Finished example films, open to change like any project. What is known names its source on screen, what is not is marked as schematic, and pictures the maker does not have stay labelled places. */
import EXAMPLE from './example-table.csv?raw';
import { data, highlight, links, panel, project } from './defaults';
import { template } from './catalog';
import { drawnLand, empty, grow, legend, mark, on, pen } from './cat-story';
import { guess, read, table } from './csv';
import { cut, join } from './draw';
import { E, S, area, cam, card, eras, fit, ll, name, onLand, blob, realm, run, serif, shots, spot, type } from './kit';
import { key, shape, wrap } from './cat-places';
import { search } from './places';
import { RAMPS } from './defaults';
import type { LngLat, Project, Scene } from './types';

export interface Sample { id: string; name: string; note: string; make: (aspect: number) => Promise<Project> }
const film = (n: string, ...s: Scene[]) => project(n, s), city = (n: string) => search(n, ['city'])[0]!;
const say = (text: string, lng: number, lat: number, at: number, end: number, x: any = {}) => name({ lng, lat, name: text }, at, end, { color: '#4a5f6b', style: { ...serif(46), italic: true, tracking: .12 } as any, inAnim: 'fade', ...x });

/** Twenty-six seconds: the ground, Tinmel, a first land, Marrakesh, the reach to the north and the east, and the title. */
function almohads(a: number): Scene {
  const D = 26, tin = spot('Tinmel', 30.9848, -8.2284), mar = city('Marrakech'), sev = city('Seville'), tun = city('Tunis'), bej = spot('Béjaïa', 36.7509, 5.0567), W = 'Wikipedia, Almohad Caliphate';
  const e = eras([['12th century', 0, 'The western Maghreb', 'cut'], ['c. 1124', 3, 'A base in the High Atlas', 'cross', .8], ['Before 1147', 6.2, 'A mountain land, schematic', 'ink', 1.6], ['1147', 10, 'Marrakesh is taken', 'cross', 1], ['1160', 14.4, 'East to Tunis and Mahdia', 'ink', 1.8], ['1172', 16.9, 'Al-Andalus is under their rule', 'ink', 1.6]]);
  for (const x of e) delete x.year; for (const i of [1, 3, 4, 5]) { e[i].sure = 'sourced'; e[i].source = W; }
  const s = S('The Almohads', D, 'historical', { eras: e, look: { flat: true } }), wide = [-16, 25.5, 15.5, 42.5], c = (b: number[]) => ({ lng: (b[0] + b[2]) / 2, lat: (b[1] + b[3]) / 2 }), z = fit(wide, a, .96), full = cam({ lng: -.9, lat: 34 }, z);
  shots(s, a, [[0, cam({ lng: -2.2, lat: 33.8 }, z - .06), E.io], [2.6, cam({ lng: -3.4, lat: 33.5 }, z + .05), E.cine], [4.6, cam({ lng: -7.4, lat: 31.3 }, z + 2.35), E.lin], [6.4, cam({ lng: -7.5, lat: 31.4 }, z + 2.3), E.cine], [9.4, cam({ lng: -6.9, lat: 31.6 }, z + 1.75), E.io], [11, cam({ lng: -7.2, lat: 31.75 }, z + 2.25), E.lin], [14, cam({ lng: -7, lat: 31.9 }, z + 2.12), E.cine], [17.6, cam({ lng: -1.6, lat: 33.9 }, z + .2), E.io], [19, cam({ lng: -1.3, lat: 33.9 }, z + .18), E.io], [23, cam(full, z - .06), E.out], [D, cam(full, z - .12)]]);
  const P = (n: string, la: number, lo: number, km: number, k: number, lean = 0, long = 1) => realm([lo, la], km, k, lean, long), first = P('a', 30.95, -8.1, 115, 4, 70, 1.35), second = join(first, P('b', 32.2, -7.4, 330, 6, 20, 1.2)) as any, iberia = { type: 'Polygon', coordinates: [[[-10, 35.98], [-1, 36.3], [.6, 38.4], [4, 40], [4, 46], [-10, 46], [-10, 35.98]]] } as any, east = cut(join(second, P('c', 34.6, -2, 330, 9, 90, 1.3), P('d', 35.2, 4.4, 290, 5, 90, 1.3), P('e', 35.2, 9.4, 215, 7)), iberia) as any, north = join(east, P('f', 37.7, -5.2, 235, 8, 80, 1.25), P('g', 38.3, -1.4, 130, 3)) as any;
  const red = '#8c2f1b', land = (n: string, g: any, i: number[], from: LngLat, x: any = {}) => { const h = drawnLand(n, g, 23.4, on(e, ...i), red, { fill: .46, line: 3.5, outDur: 1.2, ...x }); (h as any).from = from; h.sure = 'approx'; return h; }, ink = (q: any, at: number, end: number, px: number, x: any = {}) => pen(q, at, end, px, x);
  s.layers = [
    panel('card', 23, 3, { name: 'Title', x: 0, y: a > 1 ? -.05 : -.1, w: 900, size: 118, font: 'caslon', tone: 'paper', title: 'The Almohads', text: 'الموحدون', foot: 'From about 1124 to 1269', inDur: 1.1 }),
    panel('date', .5, 22.4, { x: -.93, y: .85, w: 470, size: 42, font: 'caslon' }), { ...legend([{ color: red, label: 'Almohad land, schematic', mark: 'fill', when: on(e, 2, 3, 4, 5) }, { color: '#3a2413', label: 'Place named in the sources', mark: 'dot' }], 23, { foot: 'Extents are drawn by hand to explain, not surveyed borders', w: 420 }), start: 3.4, dur: 19.4 },
    ink(tin, 3.6, 9.8, 76, { dy: 92 }), { ...mark(tin, 3.1, 23, 'ink', 74), outDur: .8 }, ink(mar, 10.7, 23, 74, { dy: 84 }), { ...mark(mar, 10, 23.2, 'minaret', 128, '#b9783e'), outDur: .8 },
    ink(sev, 17.6, 23, 44, { dy: 44, dx: -62 }), mark(sev, 17.2, 23.2, 'minaret', 62, '#b9783e'), ink(tun, 15.9, 23, 46, { dy: -46 }), mark(tun, 15.6, 23.2, 'ink', 48), ink(bej, 15.2, 23, 40, { dy: -44 }), mark(bej, 15, 23.2, 'ink', 40),
    links([{ a: ll(tin), b: ll(mar) }], 'From the mountains to the city', 9.6, 4.6, { form: 'ink', color: '#3a2413', width: 7, bend: .22, inDur: 1.3 }), links([{ a: ll(mar), b: ll(tun), bend: .13 }], 'Toward the east', 14.5, 8.7, { form: 'arrow', color: red, width: 13, inDur: 2.4 }), links([{ a: ll(mar), b: ll(sev), bend: -.16 }], 'Toward al-Andalus', 16.7, 6.5, { form: 'arrow', color: red, width: 13, inDur: 1.7 }),
    say('Atlantic Ocean', -12.6, 34.4, .8, 23), say('Mediterranean Sea', 5.6, 38.7, 1.3, 23), say('High Atlas', -5.6, 31.35, 4.4, 13.6, { color: '#6a4a2a' }), say('Sahara', 1.5, 28.9, 1.6, 23, { color: '#8a6a3c' }), say('al-Andalus', -3.1, 38.9, 17.4, 23, { color: '#6a4a2a' }), say('Ifriqiya', 9.2, 33.6, 16, 23, { color: '#6a4a2a' }),
    land('First land, schematic', first, [2], ll(tin)), land('After Marrakesh, schematic', second, [3], ll(mar)), land('To the east, schematic', east, [4], ll(mar)), land('With al-Andalus, schematic', north, [5], ll(sev))]; return s;
}
/** Fourteen seconds: the country, a search area in the south, one village, and the maker's own picture. */
function vietnam(a: number): Scene {
  const D = 14, vn = search('Vietnam', ['country'])[0]!, p = spot('Châu Phong', 10.7403, 105.1658), s = S('Châu Phong, Vietnam', D, 'satellite', { look: { relief: 1.4, borders: .25, grade: { brightness: .96, contrast: 1.06, saturation: .86, sepia: .06 } } }), z = fit(vn.bbox!, a, .58), delta = { lng: 105.75, lat: 10.15 };
  shots(s, a, [[0, cam({ lng: 107.6, lat: 15.2 }, z - .15, 0, 0), E.io], [3.4, cam({ lng: 107.2, lat: 14.6 }, z, 6, 2), E.cine], [6.2, cam(delta, 7.2, 24, -8), E.lin], [7.2, cam(delta, 7.3, 26, -6), E.cine], [9.3, cam(p, 9.5, 34, 6), E.out], [D, cam(p, 9.75, 34, 10)]]);
  const im = grow(empty(p, 'Your photo or video of Châu Phong', 10.5, D, { size: 400, frame: 'archive', inAnim: 'scale' }), 11.7, 1.3); im.name = 'Your picture, replace it';
  const ring = shape(delta, 'circle', 5, 9.2, { km: 150, fill: .1, stroke: 4, color: '#f5d9a0', name: 'Search ring', outDur: .6 }) as any; ring.anim = { km: { base: 150, keys: [key(5.2, 150), key(6.9, 118), key(8.7, 34)] } };
  s.layers = [panel('card', 12.7, 1.3, { name: 'Picture caption', x: -.93, y: .88, w: 640, size: 40, tone: 'dark', title: 'Châu Phong', text: 'Replace this place with your own photo or footage', inAnim: 'fade', inDur: .5 }), im, panel('card', 5.3, 3.4, { name: 'Search note', x: -.93, y: .85, w: 460, size: 36, tone: 'dark', title: 'Somewhere in the south', text: 'The Mekong delta', foot: 'Illustrative search area' }), run(name(vn, .9, 4.4, { dx: a > 1 ? -470 : 0, dy: a > 1 ? 0 : -300, style: type('wide', 92, 800, { caps: true, tracking: .06 }) }), 't-track'), run(name(p, 8.2, 10.9, { sub: 'An Giang province', style: type('archivo', 56, 750) }), 't-callout'), { ...area(vn, .5, 5.6, { fill: .22, line: 4, color: '#f5c542', outDur: 1 }, 'b-trace') }, run(highlight('', 'Southern search area', 4.7, 4.2, { geo: onLand(blob([105.75, 10.1], 118, 5)) as any, color: '#f5d9a0', fill: .5, line: 2, glow: 0, dim: 0, dash: 'dashed', outDur: .9 }), 'f-hatch'), ring, ...[8].map(t => ({ ...mark(p, t, 11.6, 'ink', 30, '#ffffff'), shape: 'target' as const, color: '#f5c542', fx: undefined, inAnim: 'scale' as const }))]; return s;
}
/** Ten seconds: two shores, a width between two named points, and trade through it. */
async function gibraltar(a: number): Promise<Scene> {
  const s = await template('g-chokepoint')!.make([spot('Tarifa Point', 36.0002, -5.6093), spot('Point Cires', 35.9103, -5.4817)], a) as Scene, D = s.dur, big = { style: type('wide', 58, 800, { caps: true, tracking: .08 }), inAnim: 'fade' as const }; s.name = 'The Strait of Gibraltar';
  const c = s.layers.find(l => l.type === 'panel') as any; c.title = 'The Strait of Gibraltar'; c.text = 'One narrow way between the Atlantic and the Mediterranean.'; const lanes = s.layers.find(l => l.type === 'links' && l.links.length > 1) as any, way = [[-6.3, 35.915], [-5.55, 35.954], [-4.95, 36.06]]; lanes.links = [0, 1].flatMap(k => { const o = k ? -.03 : .03, w = way.map(([x, y]) => [x, y + o]); if (k) w.reverse(); return [{ a: w[0], b: w[1] }, { a: w[1], b: w[2] }]; }); c.foot = 'Width measured on the globe between the two marked points. Trade lines are illustrative.';
  s.layers.splice(1, 0, name({ name: 'Spain', lng: -5.72, lat: 36.23 }, .5, 3.6, big), name({ name: 'Morocco', lng: -5.62, lat: 35.76 }, .9, 3.6, big), name({ name: 'Atlantic', lng: -5.9, lat: 35.87 }, 4.4, D, { color: '#bfe0ee', style: type('caslon', 44, 400, { tracking: .1 }), inAnim: 'fade' }), name({ name: 'Mediterranean', lng: -5.2, lat: 35.93 }, 4.8, D, { color: '#bfe0ee', style: type('caslon', 44, 400, { tracking: .1 }), inAnim: 'fade' })); return s;
}
/** Ten seconds from a table file, read the way any table of yours is read. The empty cell stays without a colour. */
function fromTable(a: number): Scene {
  const t = table(EXAMPLE), r = read(t, guess(t)), D = 10, step = 2.6, e = eras(r.times.map((y, i) => [y, i * step, '', 'cross', 1.3])), d = data('areas', r.rows, 0, D, { name: 'Your table', times: r.times, measure: 'Example access', unit: r.unit, source: r.source, ramp: RAMPS.forest, from: 0, to: 100, example: true }), s = S('From a table to a map', D, 'minimal', { eras: e }), b = wrap(r.rows.map(x => search(x.name, ['country'])[0]!), 1), w = b[2] - b[0], view = a > 1 ? [b[0] - w * .62, b[1], b[2], b[3]] : [b[0], b[1] - (b[3] - b[1]) * .9, b[2], b[3]], m = { lng: (view[0] + view[2]) / 2, lat: (view[1] + view[3]) / 2 }, z = fit(view, a, .92);
  shots(s, a, [[0, cam(m, z - .12), E.io], [D, cam(m, z + .05)]]); s.layers = [panel('date', 0, D, { x: -.94, y: -.86, w: 400, size: 58, font: 'wide', foot: 'none', tone: 'light', title: '{date}' }), panel('rank', .2, D - .2, { x: a > 1 ? -.94 : 0, y: a > 1 ? .12 : .86, w: 640, size: 36, data: d.id }), panel('legend', .5, D - .5, { x: .94, y: .88, w: 420, size: 27, data: d.id }), d]; return s;
}
export const SAMPLES: Sample[] = [
  { id: 'almohads', name: 'The Almohads', note: 'History on paper, 26 seconds', make: async a => film('The Almohads', almohads(a)) },
  { id: 'vietnam', name: 'Châu Phong, Vietnam', note: 'Search and reveal, 14 seconds', make: async a => film('Châu Phong, Vietnam', vietnam(a)) },
  { id: 'gibraltar', name: 'The Strait of Gibraltar', note: 'A width and its trade, 10 seconds', make: async a => film('The Strait of Gibraltar', await gibraltar(a)) },
  { id: 'table', name: 'From a table to a map', note: 'Made-up numbers from a CSV file', make: async a => film('From a table to a map', fromTable(a)) },
  { id: 'states', name: 'An empire from state to state', note: '1100 to 1250, illustrative', make: async a => film('An empire from state to state', await template('h-expand')!.make([city('Marrakech')], a)) },
  { id: 'caravan', name: 'The caravan', note: 'Camels on a flat old map', make: async a => { const t = template('history')!; return film('The caravan', await t.make(t.many ? t.many.map(city) : t.ask.map(q => q.at ?? search(q.def, q.types)[0]), a)); } },
];

/* Every country template on countries of very different shapes and in four frames: the picture before the exit holds the country, and the camera never jumps on the way there. Two templates leave with a whip or a crash zoom, so the last moments are not looked at. */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { angle, projector, sampleScene, wrap } from '../src/engine/camera';
import { loadPlaces, search } from '../src/engine/places';
import { CATALOG } from '../src/engine/catalog';
import { COUNTRY } from '../src/engine/cat-lands';

beforeAll(async () => { vi.stubGlobal('fetch', async (u: string) => { const f = 'public/' + u.replace(/^.*?(pack\/)/, '$1').split('?')[0]; return { ok: true, json: async () => JSON.parse(readFileSync(f, 'utf8')), text: async () => readFileSync(f, 'utf8'), arrayBuffer: async () => new Uint8Array(readFileSync(f)).buffer }; }); await loadPlaces(); });
const SHAPES = ['Morocco', 'Indonesia', 'Japan', 'Chile', 'Iceland', 'Singapore', 'Madagascar', 'Vietnam', 'Fiji', 'New Zealand', 'Russia', 'United States of America', 'Maldives'], FRAMES = [16 / 9, 9 / 16, 1, 4 / 5];
const country = (n: string) => search(n, ['country'])[0]!;

describe('countries of every shape', () => {
  it('knows them all', () => { for (const n of SHAPES) expect(country(n)?.bbox, n).toBeTruthy(); });
  for (const a of FRAMES) it(`fits them in a frame of ${a.toFixed(2)} and gets there smoothly`, async () => {
    const wrong: string[] = [];
    for (const t of CATALOG.filter(t => COUNTRY.some(c => c.id === t.id))) for (const n of SHAPES) {
      const c = country(n), s = await t.make([c, ...t.ask.slice(1).map(q => q.at ?? search(q.def, q.types)[0]!)], a), at = (u: number) => sampleScene(s, u), b = c.bbox!, held = at(s.dur - .8), P = projector(held, 0), tag = `${t.id} ${n}`;
      const corner = [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]], [b[0] + (b[2] - b[0]) / 2, b[1]], [b[0] + (b[2] - b[0]) / 2, b[3]]].map(p => P(p[0], p[1])), big = b[2] - b[0] > 60;
      if (!big) { const out = corner.filter(q => !q || Math.abs(q.x) > 540 * a * 1.12 || Math.abs(q.y) > 540 * 1.12).length; if (out > 1) wrong.push(`${tag}: ${out} corners outside`); const X = corner.map(q => q?.x ?? 0), Y = corner.map(q => q?.y ?? 0), size = Math.max((Math.max(...X) - Math.min(...X)) / (1080 * a), (Math.max(...Y) - Math.min(...Y)) / 1080); if (size < .18) wrong.push(`${tag}: only ${(size * 100).toFixed(0)}% of the frame`); }
      let last = at(0); for (let u = 1 / 30; u < s.dur - .6; u += 1 / 30) { const q = at(u), px = angle([last.lng, last.lat], [q.lng, q.lat]) * 512 * 2 ** Math.min(q.zoom, last.zoom) / (2 * Math.PI); if (![q.lng, q.lat, q.zoom, q.pitch, q.bearing].every(Number.isFinite)) { wrong.push(`${tag}: not a number`); break; } if (px > 260 || Math.abs(q.zoom - last.zoom) > .6 || Math.abs(wrap(q.bearing - last.bearing)) > 14) { wrong.push(`${tag}: jump at ${u.toFixed(2)} s, ${px.toFixed(0)} px, zoom ${(q.zoom - last.zoom).toFixed(2)}`); break; } last = q; }
    }
    expect(wrong).toEqual([]);
  }, 60000);
});

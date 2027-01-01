import { expect, test } from 'vitest';
import { produce, setAutoFreeze } from 'immer';
import * as D from '../src/engine/defaults';
import { contentTime, relink, rootOf } from '../src/engine/carry';
import { ease, sampleScene, setKey } from '../src/engine/camera';
import { phase } from '../src/engine/overlay';
import type { Layer, Project } from '../src/engine/types';
setAutoFreeze(true);
const C = { ...D.EARTH, lng: -7, lat: 31, zoom: 5 };
const film = () => { const a = D.scene('a', C, 8), b = D.scene('b', D.EARTH, 6), c = D.scene('c', D.EARTH, 5); setKey(a.cam.zoom, 0, 3, ease('inout')); setKey(a.cam.zoom, 4, 6.5, ease('inout')); setKey(a.cam.bearing, 4, 370, ease('inout')); a.layers = [D.label(-8, 31, 'Gone', 1, 3), D.marker(-8, 31, 'City', 2, 6), D.highlight('mar', 'Land', 1, 7)]; return D.project('f', [a, b, c]); };
const link = (p: Project, i: number, k: any) => relink(produce(p, d => { d.scenes[i].link = k; }), p), names = (p: Project, i: number) => p.scenes[i].layers.map(l => l.name);
const ed = (p: Project, f: (d: Project) => void) => relink(produce(p, f), p);

test('new elements have no end of their own and older ones keep theirs', () => { const l = D.highlight('mar', 'x', 0, 8); expect(l.outAnim).toBe('none'); expect(phase(l, 7.999).a).toBe(1); const old = { ...l, outAnim: 'fade' as const }; expect(phase(old, 7.9).a).toBeLessThan(.3); });
test('without a link nothing is touched', () => { const p = film(); expect(relink(p)).toBe(p); });
test('a scene goes on from the one before', () => {
  const p = link(film(), 1, { cam: true, look: true, keep: 'all' }), a = p.scenes[0], b = p.scenes[1]; expect(names(p, 1)).toEqual(['City', 'Land']); const x = sampleScene(a, 8), y = sampleScene(b, 0); for (const k of ['lng', 'lat', 'zoom', 'pitch', 'bearing'] as const) expect(y[k]).toBeCloseTo(x[k], 6);
  const l = b.layers[1]; expect(l.start).toBe(0); expect(l.dur).toBe(6); expect(l.cutIn).toBe(7); expect(phase(l, 0).i).toBe(1); expect(phase(l, 5.99).a).toBe(1); expect(b.look).toBe(a.look);
});
test('the same film always gives the same elements, in any order of work', () => { const k = { cam: true, look: true, keep: 'all' }, a = film(), x = link(link(a, 1, k), 2, k), y = link(link(a, 2, k), 1, k); expect(x.scenes.map(s => s.layers)).toEqual(y.scenes.map(s => s.layers)); const z = relink(JSON.parse(JSON.stringify(x))); expect(z.scenes).toEqual(x.scenes); expect(relink(x)).toBe(x); });
test('a change in the first scene goes through to the last', () => { const k = { keep: 'all' }; let p = link(link(film(), 1, k), 2, k); p = ed(p, d => { d.scenes[0].layers[2].color = '#ff0000'; }); expect(p.scenes[2].layers.find(l => l.name === 'Land')!.color).toBe('#ff0000'); p = ed(p, d => { d.scenes[0].layers.splice(2, 1); }); expect(names(p, 2)).toEqual(['City']); });
test('what is changed or deleted later belongs to that scene', () => {
  let p = link(film(), 1, { keep: 'all' }); const id = p.scenes[1].layers[1].id; p = ed(p, d => { (d.scenes[1].layers[1] as any).fill = .9; }); expect(p.scenes[1].layers.find(l => l.id === id)).toMatchObject({ fill: .9 }); expect(p.scenes[1].layers.find(l => l.id === id)!.carried).toBeUndefined();
  p = ed(p, d => { d.scenes[0].layers[2].color = '#00ff00'; }); expect(p.scenes[1].layers.filter(l => l.name === 'Land')).toHaveLength(1); expect(p.scenes[1].layers.find(l => l.id === id)!.color).not.toBe('#00ff00');
  p = ed(p, d => { d.scenes[1].layers = d.scenes[1].layers.filter(l => l.name !== 'City'); }); expect(names(p, 1)).toEqual(['Land']); expect(names(ed(p, d => { d.scenes[0].name = 'again'; }), 1)).toEqual(['Land']);
});
test('only finished drawings, or only the ones that were picked', () => { const p = film(); expect(names(link(p, 1, { keep: 'drawn' }), 1)).toEqual(['Land']); expect(names(link(p, 1, { keep: 'some', pick: [p.scenes[0].layers[1].id] }), 1)).toEqual(['City']); });
test('holding an element', () => {
  const hold = (h: any) => ed(film(), d => { d.scenes[0].layers[0].hold = h; }); let p = hold('scene'); expect(p.scenes[0].layers[0].dur).toBe(7); expect(names(p, 1)).toEqual([]); p = hold('next'); expect(names(p, 1)).toEqual(['Gone']); expect(names(p, 2)).toEqual([]); p = hold('always'); expect(names(p, 2)).toEqual(['Gone']); expect(rootOf(p.scenes[2].layers[0].id)).toBe(p.scenes[0].layers[0].id);
  p = ed(p, d => { d.scenes[0].dur = 10; }); expect(p.scenes[0].layers[0].dur).toBe(9); p = ed(p, d => { d.scenes[0].layers[0].dur = 2; }); expect(p.scenes[0].layers[0].hold).toBeUndefined(); expect(names(p, 2)).toEqual([]);
});
test('a longer scene keeps what was taken over attached', () => { let p = link(film(), 1, { keep: 'all' }); p = ed(p, d => { const s = d.scenes[1]; for (const l of s.layers) l.dur = 9; s.dur = 9; }); expect(p.scenes[1].layers.every(l => l.carried && l.dur === 9)).toBe(true); });
test('moving the first picture lets go of the camera', () => { let p = link(film(), 1, { cam: true }); p = ed(p, d => { d.scenes[1].cam.zoom.base = 9; }); expect(p.scenes[1].link!.cam).toBeUndefined(); expect(sampleScene(p.scenes[1], 0).zoom).toBe(9); });
test('a held last picture', () => { const s = { ...film().scenes[0], dur: 10, freeze: 2 }; expect(contentTime(s, 3)).toBe(3); expect(contentTime(s, 9.5)).toBeCloseTo(8, 2); let p = ed(film(), d => { d.scenes[0].dur = 10; d.scenes[0].freeze = 2; d.scenes[1].link = { keep: 'all' }; }); expect(names(p, 1)).toEqual(['City', 'Land']); expect((p.scenes[1].layers[1] as Layer).cutIn).toBe(7); });

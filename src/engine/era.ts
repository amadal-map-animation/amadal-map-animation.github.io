/* The date track: which date a moment belongs to, and how one date gives way to the next. Regions of two dates are never bent into each other, because the shapes in between would be borders nobody recorded. */
import type { Era, Fx, Layer, Scene, Sure } from './types';
import { clamp } from './types';
/** The date of the moment being drawn. */
export const era: { year: number | null; list: Era[]; now: number; u: number } = { year: null, list: [], now: -1, u: 1 };
const smooth = (u: number) => u * u * (3 - 2 * u);
/** The date that runs at `t`, and how far the change to it has come. */
export function eraAt(s: Pick<Scene, 'eras'>, t: number): { i: number; u: number } { const l = s.eras ?? []; let i = 0; while (i + 1 < l.length && t >= l[i + 1].at - 1e-6) i++; const e = l[i]; return { i, u: !e || i === 0 || e.blend === 'cut' || e.bdur <= 0 ? 1 : smooth(clamp((t - e.at) / e.bdur, 0, 1)) }; }
/** A year between two dates: it rests on a date and runs on shortly before the next. */
export function yearAt(s: Pick<Scene, 'eras' | 'year' | 'dur'>, t: number): number | null {
  if (s.eras?.length) { const { i, u } = eraAt(s, t), a = s.eras[i], p = s.eras[i - 1]; if (a.year === undefined) return p?.year ?? null; return p?.year === undefined ? a.year : Math.round(p.year + (a.year - p.year) * u); }
  return s.year ? Math.round(s.year.from + (s.year.to - s.year.from) * clamp(t / Math.max(.01, s.dur - .6), 0, 1)) : null;
}
export function setEra(s: Scene, t: number) { era.year = yearAt(s, t); era.list = s.eras ?? []; const { i, u } = eraAt(s, t); era.now = era.list.length ? i : -1; era.u = u; }
/** How much of something that belongs to certain dates is there right now, and whether a mask uncovers it. */
export function eraMix(when: string[] | undefined): { a: number; mask?: { u: number; how: 'wipe' | 'ink'; out: boolean } } {
  if (!when?.length || era.now < 0) return { a: 1 }; const e = era.list[era.now], p = era.list[era.now - 1], on = when.includes(e.id), was = !!p && when.includes(p.id); if (on && (was || !p || era.u >= 1)) return { a: 1 }; if (!on && (!was || era.u >= 1)) return { a: 0 };
  if (e.blend === 'cross') return { a: on ? era.u : 1 - era.u };
  if (e.blend === 'ink' && !on) return { a: 1 - smooth(clamp((era.u - .1) / .75, 0, 1)) };   // ink runs over the land before it, which pales as it is covered, so that the two never add up to a dark patch
  return { a: on ? 1 : era.u > .999 ? 0 : 1, mask: { u: on ? era.u : 1 - era.u, how: e.blend as 'wipe' | 'ink', out: !on } };
}
/** The reveal a date change puts on an area, on top of its own animations. */
export function eraFx(l: Layer): { f: Fx; u: number } | null { const m = eraMix(l.when).mask; return m ? { f: { id: 'era-' + l.id + (m.out ? 'o' : ''), k: m.how === 'ink' ? 'ink' : 'wipe', name: 'Date', side: 'in', at: 0, dur: 1, power: 1, dir: m.out ? 180 : 0, v: (l as any).from ? { lng: (l as any).from[0], lat: (l as any).from[1] } : undefined }, u: m.u } : null; }

export const SURE: Record<Sure, string> = { sourced: 'Verified historical data', approx: 'Approximate historical reconstruction', user: 'User-created geography', example: 'Illustrative example' }, ORDER: Sure[] = ['sourced', 'approx', 'user', 'example'];
/** What a date may claim: never more than its weakest part. A border drawn by hand holds a sourced date back, and "verified" needs a source. */
export function trust(e: Era, layers: Layer[]): Sure { let n = ORDER.indexOf(e.sure ?? 'example'); if (!n && !e.source?.trim()) n = 1; for (const l of layers) if (l.type === 'highlight' && l.geo && (!l.when?.length || l.when.includes(e.id))) n = Math.max(n, ORDER.indexOf(l.sure === 'sourced' && !l.source?.trim() ? 'approx' : l.sure ?? 'user')); return ORDER[n]; }
/** The small line under a date: its class, its range, how far off it may be, and its source. */
export const footing = (e: Era, layers: Layer[]) => [SURE[trust(e, layers)], [e.until && `${e.label} to ${e.until}`, e.unsure].filter(Boolean).join(', '), e.source].filter(Boolean).join('. ');

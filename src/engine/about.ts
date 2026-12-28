/* What is known about each template, for filtering and comparing. The figures come from about.json, which tests/about.cjs writes from the scenes themselves. */
import ABOUT from './about.json';
export interface About { dur: number; map: string; cam: string[]; d3: boolean; geo: string; tags: string[]; w: 'light' | 'medium' | 'heavy'; n: number; fx: string[]; /** Its nearest relatives and how alike the pictures are, in per cent. */ near?: [string, number][] }
const ALL = ABOUT as unknown as Record<string, About>;
export const about = (id: string): About | undefined => ALL[id];
export interface Filter { tag: string; cam: string; map: string; len: string; geo: string; w: string; dim: string; lean: boolean }
export const BLANK: Filter = { tag: '', cam: '', map: '', len: '', geo: '', w: '', dim: '', lean: false };
export const WEIGHT = { light: 'Light on the computer', medium: 'Medium load', heavy: 'Heavy, slower to export' };
export const FILTERS: [Exclude<keyof Filter, 'lean'>, string, [string, string][]][] = [
  ['tag', 'Character', [['cinematic', 'Cinematic'], ['historical', 'Historical'], ['documentary', 'Documentary'], ['minimal', 'Minimal'], ['data', 'Data'], ['travel', 'Travel']]],
  ['cam', 'Camera', [['still', 'Stands still'], ['closer', 'Moves closer'], ['away', 'Moves away'], ['travelling', 'Travels'], ['turning', 'Turns'], ['tilted', 'Looks from the side']]],
  ['geo', 'Works on', [['place', 'One place'], ['land', 'A country or region'], ['two', 'Two places'], ['many', 'A list of places']]],
  ['map', 'Map', [['photo', 'Satellite'], ['paper', 'Paper and ink'], ['plain', 'Plain colours'], ['dark', 'Dark']]],
  ['len', 'Length', [['s', 'Up to 7 s'], ['m', '7 to 10 s'], ['l', 'Over 10 s']]], ['dim', 'Space', [['2', 'Flat, 2D'], ['3', 'In depth, 3D']]], ['w', 'Load', [['light', 'Light'], ['medium', 'Medium'], ['heavy', 'Heavy']]],
];
const MAPS: Record<string, string> = Object.fromEntries([['photo', 'satellite cinema relief physical vintage borders investigation mono'], ['paper', 'historical medieval ink explorer ottoman nautical wash atlas manuscript zellige newspaper'], ['plain', 'apple minimal pastel political topographic bw blueprint street brand military'], ['dark', 'dark night glass']].flatMap(([k, l]) => l.split(' ').map(x => [x, k])));
export const matches = (id: string, f: Filter): boolean => { const a = ALL[id]; if (!a) return !Object.entries(f).some(([k, v]) => v && k !== 'lean'); return (!f.tag || a.tags.includes(f.tag)) && (!f.cam || a.cam.includes(f.cam)) && (!f.geo || a.geo === f.geo) && (!f.map || MAPS[a.map] === f.map) && (!f.w || a.w === f.w) && (!f.dim || a.d3 === (f.dim === '3')) && (!f.len || (f.len === 's' ? a.dur <= 7 : f.len === 'l' ? a.dur > 10 : a.dur > 7 && a.dur <= 10)); };
/** Leaves out templates that look much like one that is already in the list. */
export function lean<T extends { id: string }>(l: T[], on: boolean): T[] { if (!on) return l; const seen = new Set<string>(); return l.filter(t => { if (ALL[t.id]?.near?.some(([n]) => seen.has(n))) return false; seen.add(t.id); return true; }); }
export const clock = (s: number) => `${Math.round(s)} s`;

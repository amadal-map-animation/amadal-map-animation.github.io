/* Every scene template in one place, on its shelf. A template is a composition of ordinary elements, an animation is a preset in fx.ts, a map style is a profile in style.ts, and none of them knows the others' insides. */
import { COUNTRY } from './cat-lands';
import { EARTH, TRAVEL } from './cat-places';
import { DATA, DOCU, GEO, HISTORY } from './cat-story';
import { TEMPLATES as OLD } from './templates';
import type { Collection, Template } from './kit';
export type { Collection, Template } from './kit';
export const COLLECTIONS: { id: Collection; name: string; note: string }[] = [
  { id: 'country', name: 'Countries and regions', note: 'Twenty-five directed scenes for one land' }, { id: 'history', name: 'History and empires', note: 'Dates, borders and realms on flat paper maps' }, { id: 'docu', name: 'Documentary', note: 'Mystery, archive, evidence, footage' }, { id: 'geo', name: 'Geopolitics', note: 'Neutral maps for explaining' }, { id: 'data', name: 'Data', note: 'Your table on the map' }, { id: 'earth', name: 'Earth and camera', note: 'Reveals, scales and shots' }, { id: 'travel', name: 'Travel and routes', note: 'Roads, rails, flights and seas' }, { id: 'free', name: 'Free composition', note: 'Start from nothing' }];
export const FREE: Template = { ...OLD.find(t => t.id === 'free')!, name: 'Free composition', note: 'An open map and your own idea', col: 'free', words: 'blank empty custom own فارغ' };
export const CATALOG: Template[] = [...COUNTRY, ...HISTORY, ...DOCU, ...GEO, ...DATA, ...EARTH, ...TRAVEL, FREE];
/** Templates of earlier versions that now live inside another one. Saved favourites keep working through this list. */
export const MOVED: Record<string, string> = { region: 'e-scales', compare: 'g-size', follow: 'road', 'c-dual': 'country', 'c-radial': 'c-coast', 'c-wipe': 'c-peel', 'c-lift': 'c-solid', 'c-paper': 'c-depth', 'c-pulse': 'c-net', 'c-scan': 'c-sun', 'c-glow': 'c-neon', 'c-glass': 'c-depth', 'c-hand': 'c-sew' };
export const template = (id: string) => CATALOG.find(t => t.id === (MOVED[id] ?? id));
/** Text without accents or vowel marks, so that typing is forgiving in every script. */
export const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').toLowerCase();
export function find(q: string, list = CATALOG): Template[] { const w = plain(q).split(/\s+/).filter(Boolean); if (!w.length) return list; return list.map(t => { const n = plain(t.name), all = plain(`${t.name} ${t.note} ${t.words} ${COLLECTIONS.find(c => c.id === t.col)!.name}`); return { t, r: w.every(x => all.includes(x)) ? w.reduce((a, x) => a + (n.startsWith(x) ? 4 : n.includes(x) ? 3 : 1), 0) : 0 }; }).filter(x => x.r).sort((a, b) => b.r - a.r).map(x => x.t); }
export { byDefault } from './kit';

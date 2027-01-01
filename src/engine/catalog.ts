/* Every scene template in one place, on its shelf. A template is a composition of ordinary elements, an animation is a preset in fx.ts, a map style is a profile in style.ts, and none of them knows the others' insides. */
import { COUNTRY } from './cat-lands';
import { EARTH, TRAVEL } from './cat-places';
import { DATA, DOCU, GEO, HISTORY } from './cat-story';
import { CORE, coreOf, isCore } from './family';
export { coreOf, kindOf } from './family';
import { finish } from './finish';
import { TEMPLATES as OLD } from './templates';
import type { Collection, Template } from './kit';
export type { Collection, Template } from './kit';
export const COLLECTIONS: { id: Collection; name: string; note: string }[] = [
  { id: 'country', name: 'Countries and Geography', note: 'One land, a landscape, from space to a place' }, { id: 'history', name: 'History and Empires', note: 'Dates, borders and realms on flat paper maps' }, { id: 'geo', name: 'Geopolitics', note: 'Neutral maps for explaining' }, { id: 'docu', name: 'Documentary', note: 'Mystery, archive, evidence, footage' }, { id: 'travel', name: 'Travel and Routes', note: 'Real roads, flights, sea routes' }, { id: 'data', name: 'Data Visualization', note: 'Your table on the map' }, { id: 'free', name: 'Free Composition', note: 'An open map and your own idea' }];
export const FREE: Template = { ...OLD.find(t => t.id === 'free')!, name: 'Free composition', note: 'An open map and your own idea', col: 'free', words: 'blank empty custom own فارغ' };
/** The places a template starts with, and that its preview shows. They lie all over the world, so that no two cards show the same land from the same side. */
const PLACES: Record<string, string[]> = {
  'h-expand': ['Samarkand'], 'h-collapse': ['Isfahan'], 'h-borders': ['Lyon', 'Milan'], 'h-conquest': ['Turkey'], 'h-migration': ['Tashkent', 'Kyiv', 'Budapest'], 'h-division': ['Vienna'], 'h-cities': ['Athens', 'Troy@39.957,26.239', 'Ephesus@37.939,27.341', 'Knossos@35.298,25.163', 'Corinth@37.906,22.88'], 'h-before': ['Egypt', 'Cairo'], 'h-siege': ['Granada'], 'h-people': ['Cordoba@37.888,-4.779', 'Granada', 'Seville'], 'h-tongue': ['Bamako'], 'h-parting': ['Tunis', 'Marrakech'],
  'd-search': ['Alice Springs'], 'd-photo': ['Reykjavik'], 'd-archive': ['Lisbon'], 'd-callout': ['Cape Town'], 'd-news': ['Argentina'], 'd-satellite': ['Dubai'], 'd-mountain': ['Kilimanjaro'], 'd-footage': ['Marrakech'],
  'g-strategic': ['Singapore'], 'g-maritime': ['Colombo', 'Chennai'], 'g-alliance': ['Argentina', 'Brazil', 'Uruguay', 'Paraguay', 'Bolivia'], 'g-influence': ['Nairobi', 'Kinshasa'], 'g-network': ['Tokyo', 'Singapore', 'Sydney', 'Seoul', 'Mumbai', 'Hanoi', 'Manila'], 'g-size': ['Morocco', 'Japan'], 'g-distance': ['Nairobi', 'Cairo', 'Lagos', 'Johannesburg', 'Mumbai', 'Dubai'],
  'n-heat': ['Tokyo', 'Osaka', 'Nagoya', 'Sapporo', 'Fukuoka', 'Hiroshima', 'Sendai', 'Seoul', 'Busan', 'Niigata', 'Kyoto', 'Kagoshima'], 'n-gdp': ['Germany', 'France', 'Italy', 'Spain', 'Poland', 'Netherlands', 'Belgium', 'Switzerland', 'Austria', 'Portugal', 'Greece', 'Romania'], 'n-ranking': ['Brazil', 'Argentina', 'Colombia', 'Peru', 'Chile', 'Venezuela', 'Ecuador', 'Bolivia', 'Paraguay'], 'n-columns': ['Mumbai', 'Delhi', 'Kolkata', 'Chennai', 'Bengaluru', 'Hyderabad', 'Ahmedabad', 'Pune', 'Jaipur', 'Dhaka', 'Karachi'], 'n-bubbles': ['Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Denver', 'Seattle', 'Miami', 'Atlanta', 'Boston', 'New York', 'Dallas', 'San Francisco'], 'n-percent': ['Kenya', 'Ethiopia', 'Uganda', 'Rwanda', 'Somalia'], 'n-evolution': ['Vietnam', 'Thailand', 'Laos', 'Cambodia', 'Malaysia', 'Indonesia', 'Philippines', 'Myanmar'], 'n-flow': ['Rotterdam', 'New York', 'Dakar', 'Santos', 'Cape Town', 'Istanbul'], 'n-counters': ['Mexico'],
  earth: ['Rio de Janeiro'], 'e-overhead': ['Norway'], 'e-atlas': ['Thailand'], 'e-pan': ['Lisbon', 'Istanbul'], 'e-orbit': ['Mount Fuji'], 'e-reverse': ['Australia'], 'e-altitude': ['Kathmandu'], 'e-horizon': ['Andes'], 'e-match': ['Paris', 'Kyoto'], 'e-iso': ['Mont Blanc'], 'e-dual': ['Agadir', 'Hanoi'], 'e-coast': ['Split', 'Dubrovnik'], route: ['London', 'New York'], 't-sea': ['Athens', 'Heraklion'], 't-timeline': ['Casablanca', 'Istanbul', 'Delhi', 'Bangkok'],
};
const RAW = [...COUNTRY, ...HISTORY, ...DOCU, ...GEO, ...DATA, ...EARTH, ...TRAVEL, FREE], CATALOG_COL = (id: string): Collection => { const c = RAW.find(t => t.id === id)!.col; return c === 'earth' ? 'country' : c; };
const placed = (t: Template): Template => { const l = PLACES[t.id]; return !l ? t : t.many ? { ...t, many: l } : { ...t, ask: t.ask.map((q, i) => l[i] ? { ...q, def: l[i], at: undefined } : q) }; };
/** A core template gets the name that says what it is for, and stays on the shelf of its story with its variations. The old name is still found. */
const shelf = (t: Template): Partial<Template> => { const c = CORE[t.id], col = CATALOG_COL(coreOf(t.id)); return { col, ...(c ? { name: c.name, note: c.note, look: t.name, words: `${t.words} ${t.name} ${t.note}` } : {}) }; };
export const CATALOG: Template[] = RAW.map(placed).map(t => t.id === 'free' ? t : { ...t, ...shelf(t), make: async (p, a) => finish(t.id, await t.make(p, a)) });
/** The stories themselves, without their variations and the free one. */
export const CORES = CATALOG.filter(t => t.id !== 'free' && isCore(t.id));
/** Templates of earlier versions that now live inside another one. Saved favourites keep working through this list. */
export const MOVED: Record<string, string> = { region: 'e-scales', compare: 'g-size', follow: 'road', 'c-dual': 'country', 'c-radial': 'c-coast', 'c-wipe': 'c-peel', 'c-lift': 'c-solid', 'c-paper': 'c-depth', 'c-pulse': 'c-net', 'c-scan': 'c-sun', 'c-glow': 'c-neon', 'c-glass': 'c-depth', 'c-hand': 'c-sew' };
export const template = (id: string) => CATALOG.find(t => t.id === (MOVED[id] ?? id));
/** Text without accents or vowel marks, so that typing is forgiving in every script. */
export const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').toLowerCase();
export function find(q: string, list = CATALOG): Template[] { const w = plain(q).split(/\s+/).filter(Boolean); if (!w.length) return list; return list.map(t => { const n = plain(t.name), all = plain(`${t.name} ${t.note} ${t.words} ${COLLECTIONS.find(c => c.id === t.col)!.name}`); return { t, r: w.every(x => all.includes(x)) ? w.reduce((a, x) => a + (n.startsWith(x) ? 4 : n.includes(x) ? 3 : 1), 0) : 0 }; }).filter(x => x.r).sort((a, b) => b.r - a.r).map(x => x.t); }
export { byDefault } from './kit';

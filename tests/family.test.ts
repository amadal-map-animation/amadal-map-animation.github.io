import { expect, test } from 'vitest';
import { CATALOG, COLLECTIONS, CORES, MOVED, template } from '../src/engine/catalog';
import { CORE, VARY, coreOf, familyOf, isCore, lean } from '../src/engine/family';
const ids = new Set(CATALOG.map(t => t.id));
test('between 35 and 45 core templates, and every other one is a variation of one of them', () => { expect(CORES.length).toBeGreaterThanOrEqual(35); expect(CORES.length).toBeLessThanOrEqual(45); for (const [v, [c]] of Object.entries(VARY)) { expect(ids.has(v), v).toBe(true); expect(ids.has(c), c).toBe(true); expect(isCore(c), c).toBe(true); } for (const c of Object.keys(CORE)) expect(ids.has(c) && isCore(c), c).toBe(true); });
test('nothing was taken out', () => { expect(CATALOG.length).toBeGreaterThanOrEqual(114); expect(CORES.flatMap(t => familyOf(t.id)).length).toBe(CATALOG.length - 1); for (const m of Object.values(MOVED)) expect(ids.has(m), m).toBe(true); });
test('a variation stands on the shelf of its template', () => { for (const t of CATALOG) expect(t.col, t.id).toBe(template(coreOf(t.id))!.col); for (const c of COLLECTIONS) expect(CATALOG.some(t => t.col === c.id), c.id).toBe(true); });
test('hiding variations never hides the last one of its family', () => { expect(lean(CATALOG, true).length).toBe(CORES.length + 1); expect(lean(CATALOG, false)).toBe(CATALOG); const only = CATALOG.filter(t => t.id === 'c-neon' || t.id === 'c-sew'); expect(lean(only, true).map(t => t.id)).toHaveLength(1); expect(lean(CATALOG.filter(t => t.id === 't-bike'), true)).toHaveLength(1); });
test('no two core templates share a name', () => expect(new Set(CATALOG.map(t => t.name)).size).toBe(CATALOG.length));

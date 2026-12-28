import { describe, expect, it } from 'vitest';
import { FACTS, ROWS } from '../src/engine/families';
describe('families', () => {
  it('describes every animation, camera movement and transition', () => expect(FACTS.filter(f => f.family === 'Other').map(f => f.key)).toEqual([]));
  it('lists nothing twice and nothing that does not exist', () => { const l = ROWS.flatMap(r => r.ids), have = new Set(FACTS.map(f => f.key)); expect(l.filter((x, i) => l.indexOf(x) !== i)).toEqual([]); expect(l.filter(x => !have.has(x))).toEqual([]); });
  it('keeps one leader for each mechanism of a family', () => { const k = ROWS.map(r => r.family + '|' + r.mechanism); expect(new Set(k).size).toBe(k.length); });
});

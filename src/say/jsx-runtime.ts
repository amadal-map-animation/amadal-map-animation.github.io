/* Puts the interface into the chosen language: the texts and spoken names of ordinary elements pass through the word list. An element marked translate="no" keeps what it holds. */
import { Fragment, jsx as one, jsxs as more } from 'react/jsx-runtime';
import { current, say } from './words';
const SPOKEN = ['title', 'aria-label', 'placeholder', 'alt'];
function put(p: any) {
  if (p.translate === 'no') return p; let q = p; const c = p.children;
  if (typeof c === 'string') q = { ...q, children: say(c) }; else if (Array.isArray(c) && c.some(x => typeof x === 'string')) q = { ...q, children: c.map(x => typeof x === 'string' ? say(x) : x) };
  for (const k of SPOKEN) if (typeof p[k] === 'string' && p[k]) { const v = say(p[k]); if (v !== p[k]) q = q === p ? { ...p, [k]: v } : Object.assign(q, { [k]: v }); } return q;
}
const via = (f: any) => (t: any, p: any, ...r: any[]) => f(t, current() !== 'en' && (typeof t === 'string' || t === Fragment) ? put(p) : p, ...r);
export { Fragment }; export const jsx = via(one), jsxs = via(more);

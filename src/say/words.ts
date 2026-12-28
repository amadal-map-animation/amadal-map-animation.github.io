/* The languages of the interface. Every text is written in English in the code; when another language is on, the text of each element is looked up here on its way to the screen. A text that has no translation stays in English, and nothing the person wrote is touched. */
export type Lang = 'en' | 'ar' | 'fr';
export const LANGS: [Lang, string][] = [['en', 'English'], ['ar', 'العربية'], ['fr', 'Français']];
const KEY = 'amadal.lang'; let lang: Lang = 'en', words: Record<string, string> = {}, forms: [RegExp, string][] = [], known = new Map<string, string>(), missing: Set<string> | null = null; const on = new Set<() => void>();
export const current = () => lang; export const watch = (f: () => void) => { on.add(f); return () => { on.delete(f); }; };
const saved = (): Lang => { try { const l = localStorage.getItem(KEY); if (l === 'ar' || l === 'fr' || l === 'en') return l; } catch { /* private window */ } return 'en'; };
/** Sentences with a changing part are kept once, with {} in its place. */
const form = (k: string) => new RegExp('^' + k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\}/g, '(.+?)') + '$', 's');
export async function speak(l: Lang = saved()) {
  if (l !== 'en') { const d = (await (l === 'ar' ? import('./ar.json') : import('./fr.json'))).default as Record<string, string>; words = d; forms = Object.entries(d).filter(([k]) => k.includes('{}')).sort((a, b) => b[0].length - a[0].length).map(([k, v]) => [form(k), v]); }
  lang = l; known = new Map(); try { localStorage.setItem(KEY, l); } catch { /* private window */ } document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; on.forEach(f => f());
}
/** One text in the language that is on. Spaces around it stay. */
export function say(s: string): string {
  if (lang === 'en' || !/[A-Za-z]{2}/.test(s)) return s; const hit = known.get(s); if (hit !== undefined) return hit; const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s)!, k = m[2]; let r = words[k];
  if (r === undefined) for (const [re, v] of forms) { const g = k.endsWith('.') && !re.source.endsWith('.$') ? null : re.exec(k); if (g) { let i = 0; r = v.replace(/\{(\d?)\}/g, (_, n) => say(g[n ? +n : ++i])); break; } }
  if (r === undefined) missing?.add(k); const out = r === undefined ? s : m[1] + r + m[3]; if (known.size > 4000) known.clear(); known.set(s, out); return out;
}
/** For the check that lists what is not translated yet. */
export const listen = () => { missing = new Set(); known = new Map(); return missing; };

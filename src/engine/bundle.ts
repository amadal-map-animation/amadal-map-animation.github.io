/* Every project of this browser in one file, to carry them to another computer or another address of the site. */
import { isStored, listPresets, listProjects, parseProject, readProject, savePreset, saveProject, type Preset } from './storage';
import { fromFile, toFile } from './sound';
import { uid, type Project } from './types';

/** Favourites and recent lists. */
const LISTS = ['amadal.templates', 'amadal.library'];
export const isBundle = (text: string) => /^\s*\{\s*"amadal"\s*:\s*"all"/.test(text.slice(0, 80));
/** A project whose sound or video is missing here goes in without it, and is named. */
export async function packAll(): Promise<{ blob: Blob; count: number; short: string[] }> {
  const l = await listProjects(), parts: string[] = [], short: string[] = []; for (const p of l) { try { parts.push(await toFile(p)); } catch { parts.push(JSON.stringify(p)); short.push(p.name); } }
  const lists: Record<string, string> = {}; for (const k of LISTS) { try { const v = localStorage.getItem(k); if (v) lists[k] = v; } catch { /* private window */ } }
  return { blob: new Blob([`{"amadal":"all","v":1,"presets":${JSON.stringify(await listPresets())},"lists":${JSON.stringify(lists)},"projects":[`, ...parts.flatMap((s, i) => i ? [',', s] : [s]), ']}'], { type: 'application/json' }), count: l.length, short };
}
const same = (a: Project, b: Project) => { const f = (p: Project) => { const c = structuredClone(p) as any; delete c.updated; delete c.files; c.scenes.forEach((s: any) => { delete s.thumb; }); return JSON.stringify(c); }; return f(a) === f(b); };
/** Adds what the file holds. Nothing already in this browser is replaced: a project that is here in another state comes in beside it. */
export async function unpackAll(text: string): Promise<{ added: number; here: number; failed: string[] }> {
  const d = JSON.parse(text) as { projects?: unknown[]; presets?: Preset[]; lists?: Record<string, string> }; if (!Array.isArray(d.projects)) throw new Error('not a bundle'); let added = 0, here = 0; const failed: string[] = [];
  for (const raw of [...d.projects].reverse()) { let name = '?'; try { const p = await fromFile(JSON.stringify(raw)); name = p.name; let q = p; if (await isStored(p.id)) { const old = await readProject(p.id); if (old && same(old, parseProject(JSON.stringify(p)))) { here++; continue; } q = { ...p, id: uid() + uid(), name: `${p.name} (from file)` }; } const r = await saveProject(q); if (!r.ok) throw new Error(r.text); added++; } catch { failed.push(name === '?' ? String((raw as any)?.name ?? '?') : name); } }
  const mine = new Set((await listPresets()).map(p => p.id)); for (const p of Array.isArray(d.presets) ? d.presets : []) if (p?.id && !mine.has(p.id)) await savePreset(p);
  for (const k of LISTS) try { const v = d.lists?.[k]; if (v && !localStorage.getItem(k)) { JSON.parse(v); localStorage.setItem(k, v); } } catch { /* the lists start empty */ }
  return { added, here, failed };
}

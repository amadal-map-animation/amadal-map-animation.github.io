/* Imported video on the map. Every moment of a scene asks for one exact picture of the file, so the preview and the exported film show the same frame. */
import { ALL_FORMATS, BlobSource, CanvasSink, Input } from 'mediabunny';
import { getSound, print, putFile } from './sound';
import type { ImageLayer, Layer } from './types';
import { clamp } from './types';
interface Open { sink: CanvasSink; len: number; fps: number }
const files = new Map<string, Promise<Open | null>>(), last = new Map<string, { t: number; c: HTMLCanvasElement }>(), busy = new Map<string, number>();
const open = (id: string) => { let p = files.get(id); if (!p) { p = (async () => { const f = await getSound(id); if (!f) return null; const input = new Input({ source: new BlobSource(new Blob([f.data], { type: f.type })), formats: ALL_FORMATS }), v = await input.getPrimaryVideoTrack(); if (!v || !await v.canDecode()) return null; const w = await v.getDisplayWidth(), st = await v.computePacketStats(60); return { sink: new CanvasSink(v, { width: Math.min(1920, w), poolSize: 0 }), len: await v.computeDuration(), fps: st.averagePacketRate || 30 }; })().catch(() => { files.delete(id); return null; }); files.set(id, p); } return p; };
const want = (l: ImageLayer, t: number) => clamp(l.clip!.src + t - l.start, 0, Math.max(0, l.clip!.len - .04));
export const footage = {
  heard: new Set<() => void>(),
  /** The picture for this moment, or the nearest one while it is being read. */
  frame(l: ImageLayer, t: number): HTMLCanvasElement | null { const at = want(l, t), h = last.get(l.id); if ((!h || Math.abs(h.t - at) > .001) && !busy.has(l.id)) { busy.set(l.id, at); void this.read(l, at).finally(() => { busy.delete(l.id); this.heard.forEach(f => f()); }); } return h?.c ?? null; },
  async read(l: ImageLayer, at: number) { const o = await open(l.clip!.file); if (!o) { last.set(l.id, { t: at, c: lost() }); return; } const c = await o.sink.getCanvas(at + .0005); if (c) last.set(l.id, { t: at, c: c.canvas as HTMLCanvasElement }); else if (last.has(l.id)) last.get(l.id)!.t = at; else last.set(l.id, { t: at, c: lost() }); },
  async load(ls: Layer[], t: number) { await Promise.all(ls.map(l => { if (l.type !== 'image' || !l.clip || l.hidden || t < l.start - 1e-6 || t >= l.start + l.dur) return; const at = want(l, t), h = last.get(l.id); return h && Math.abs(h.t - at) <= .001 ? undefined : this.read(l, at); })); },
};
let none: HTMLCanvasElement | null = null;
function lost() { if (none) return none; const c = none = document.createElement('canvas'); c.width = 640; c.height = 360; const g = c.getContext('2d')!; g.fillStyle = '#1c2a3a'; g.fillRect(0, 0, 640, 360); g.fillStyle = '#fff'; g.font = '600 26px sans-serif'; g.textAlign = 'center'; g.fillText('This video is not in this browser', 320, 176); g.font = '20px sans-serif'; g.fillText('Add the file again', 320, 212); return c; }
/** Reads a video file, keeps it, and says how long and how wide it is. */
export async function addFootage(f: File): Promise<{ clip: NonNullable<ImageLayer['clip']>; ratio: number }> { const data = await f.arrayBuffer(), id = await print(data); const input = new Input({ source: new BlobSource(new Blob([data], { type: f.type })), formats: ALL_FORMATS }); try { const v = await input.getPrimaryVideoTrack().catch(() => null); if (!v) throw new Error(`${f.name} is not a video this browser can read. MP4, MOV and WebM usually work.`); if (!await v.canDecode()) throw new Error(`This browser cannot decode ${f.name}. Save it as H.264 MP4 and try again.`); const [w, h, len] = [await v.getDisplayWidth(), await v.getDisplayHeight(), await v.computeDuration()]; await putFile({ id, name: f.name, type: f.type, data, len }); return { clip: { file: id, len, src: 0, name: f.name.replace(/\.[^.]+$/, '') }, ratio: w / h }; } finally { input.dispose(); } }

/* A closer look at a template on a place of your choice, drawn by the same engine that makes the film, and several templates side by side. */
import { useEffect, useRef, useState } from 'react';
import { Star, X } from 'lucide-react';
import { WEIGHT, about, clock, FILTERS } from '../engine/about';
import { byDefault, template, type Template } from '../engine/catalog';
import { KINDS, coreOf, familyOf, kindOf } from '../engine/family';
import { SLOTS, choices, compose, nameOf, usable, type Recipe, type Slot } from '../engine/compose';
import type { Scene } from '../engine/types';
import type { Place } from '../engine/places';
import { PRESETS as MAPS } from '../engine/style';
import * as D from '../engine/defaults';
import { Once, ReplayButton, useAsset } from './bits';
import { lastTime } from '../engine/frames';
import { PlaceSearch } from './Sidebar';

const word = (k: string, v: string) => FILTERS.find(f => f[0] === k)?.[2].find(o => o[0] === v)?.[1] ?? v;
/** What a template is, in a few lines. */
function Facts({ t }: { t: Template }) { const a = about(t.id); return !a ? null : <dl className="facts"><dt>Length</dt><dd>{clock(a.dur)}</dd><dt>Camera</dt><dd>{a.cam.map((c, i) => <span key={c}>{i ? ', ' : ''}<span>{word('cam', c)}</span></span>)}</dd><dt>Map</dt><dd>{MAPS.find(m => m.id === a.map)?.name}</dd><dt>Space</dt><dd>{a.d3 ? 'In depth, 3D' : 'Flat, 2D'}</dd><dt>Load</dt><dd><i className={'w ' + a.w} /> {WEIGHT[a.w]}</dd></dl>; }
function Dialog({ label, close, children, wide }: { label: string; close: () => void; children: React.ReactNode; wide?: boolean }) { const r = useRef<HTMLDialogElement>(null); useEffect(() => { r.current?.showModal(); }, []); return <dialog ref={r} className={'dlg look' + (wide ? ' wide' : '')} aria-label={label} onClose={close} onKeyDown={e => e.stopPropagation()} onClick={e => { if (e.target === r.current) close(); }}>{children}</dialog>; }
/** Whether anything was chosen differently from the template itself. */
export const mixed = (r: Recipe) => Object.keys(r).length > 0;
/** Plays the template itself on the places given, in a small picture, with the parts chosen for it. */
function Live({ s0, mix, fail }: { s0: Scene; mix: Recipe; fail: () => void }) {
  const box = useRef<HTMLCanvasElement>(null), [wait, setWait] = useState(true), [done, setDone] = useState(false), again = useRef(() => {}), key = JSON.stringify(mix);
  useEffect(() => {
    let off = false, raf = 0; setWait(true); setDone(false); const host = document.createElement('div'); host.className = 'render-host'; document.body.append(host); let st: any;
    (async () => { const { Stage } = await import('../engine/stage'), s = structuredClone(s0); if (mixed(mix)) compose(s, mix, { aspect: 16 / 9 }); if (off) return; st = new Stage(host); await st.init(640, 360); if (off) return; await st.prepare(s); const pr = D.project('Preview', [s]), g = box.current!.getContext('2d')!; st.show(pr, s, undefined, 0); await st.settle(400, 2500); if (off) return; setWait(false); const still = matchMedia('(prefers-reduced-motion: reduce)').matches, end = lastTime(s.dur, pr.fps); let t0 = performance.now(); const draw = (x: number) => { st.show(pr, s, undefined, x); st.compose(g); }; /* once through, and then the last picture stays */ const go = () => { if (off) return; const x = Math.min(still ? end : (performance.now() - t0) / 1000, end); draw(x); if (x < end) { raf = requestAnimationFrame(go); return; } setDone(true); void st.settle(400, 2500).then(() => { if (!off) draw(end); }); }; again.current = () => { cancelAnimationFrame(raf); setDone(false); t0 = performance.now(); go(); }; go(); })().catch(e => { console.error(e); if (!off) fail(); });
    return () => { off = true; cancelAnimationFrame(raf); st?.destroy(); host.remove(); };
  }, [s0, key]);
  return <><canvas ref={box} width={640} height={360} />{wait && <span className="busy">Drawing it on this place</span>}{done && <ReplayButton on={() => again.current()} />}</>;
}
function Clip({ t }: { t: Template }) { const src = useAsset(`previews/${t.id}.mp4`); return src ? <Once key={src} src={src} /> : null; }
export function Large({ t, close, use, fav, star, near, open, busy }: { t: Template; close: () => void; use: (p: Place[] | undefined, r: Recipe) => void; fav: boolean; star: () => void; near: Template[]; open: (t: Template) => void; busy: boolean }) {
  const start = () => (t.many ? t.many.map(n => byDefault(n, t.types ?? ['city'])) : t.ask.map(a => a.at ?? byDefault(a.def, a.types))).filter((p): p is Place => !!p), [at, setAt] = useState<Place[]>(start), [own, setOwn] = useState(false), [bad, setBad] = useState(false), [mix, setMix] = useState<Recipe>({}), [s0, setS0] = useState<Scene | null>(null); useEffect(() => { setAt(start()); setOwn(false); setBad(false); }, [t.id]);
  /* the chosen parts stay while you try the variations of one template */ const core = coreOf(t.id); useEffect(() => setMix({}), [core]);
  const where = at.map(p => `${p.name}${p.lng}`).join(); useEffect(() => { let off = false; setS0(null); Promise.resolve(t.make(at, 16 / 9)).then(s => { if (!off) setS0(s); }, e => { console.error(e); if (!off && own) setBad(true); }); return () => { off = true; }; }, [t.id, where]);
  const kin = familyOf(t.id).map(i => template(i)).filter((x): x is Template => !!x), can = s0 ? usable(s0, true) : null, effect: Slot = can?.has('material') ? 'material' : can?.has('route') ? 'route' : can?.has('marker') ? 'marker' : 'text', main: [Slot, string][] = [['style', 'Map style'], ['camera', 'Camera movement'], [effect, 'Animation effect'], ['dur', 'Timing']], more = SLOTS.filter(([k]) => can?.has(k) && !main.some(m => m[0] === k)), put = (k: Slot, v: string) => { setBad(false); setMix(({ [k]: _, ...r }) => v ? { ...r, [k]: v } : r); }, Part = ([k, n]: [Slot, string]) => can?.has(k) && <label key={k}><span>{n}</span><select value={mix[k] ?? ''} onChange={e => put(k, e.target.value)}><option value="">As in the template</option>{choices(k, s0!).map(v => <option key={v} value={v}>{nameOf(k, v, i => MAPS.find(m => m.id === i)?.name ?? i)}</option>)}</select></label>;
  return <Dialog label={t.name} close={close}><header><div><h2>{t.name}</h2><p>{t.note}</p></div><button className="ico" aria-label="Close" onClick={close}><X size={16} /></button></header>
    <div className="screen">{(own || mixed(mix)) && !bad && s0 ? <Live s0={s0} mix={mix} fail={() => setBad(true)} /> : <Clip t={t} />}{bad && <span className="busy">This one could not be drawn there. Try another place.</span>}</div>
    {kin.length > 1 && <div className="kin" role="group" aria-label="Ways to show it">{[['', 'The template itself', ''] as const, ...KINDS].map(([k, n, d]) => { const l = kin.filter(x => (kindOf(x.id) ?? '') === k); return !!l.length && <div key={k}><span title={d || undefined}>{n}</span><p>{l.map(x => <button key={x.id} className={'quiet' + (x.id === t.id ? ' on' : '')} aria-pressed={x.id === t.id} title={x.note} onClick={() => open(x)}>{x.look ?? x.name}</button>)}</p></div>; })}</div>}
    <div className="parts">{main.map(Part)}{mixed(mix) && <button className="quiet" onClick={() => setMix({})}>As in the template</button>}{more.length > 0 && <details><summary>More parts to choose</summary><div>{more.map(Part)}</div></details>}</div>
    <div className="lookrow"><div className="lookask">{!t.many && t.ask.map((a, i) => <label key={t.id + i}><span>{a.label}</span><PlaceSearch id={`look-${i}`} big types={a.types} value={at[i]?.name ?? ''} onPick={p => { setBad(false); setAt(l => l.map((x, j) => j === i ? p : x)); setOwn(true); }} /></label>)}{(t.many || !t.ask.length) && <p className="note">You choose the places in the next step.</p>}{!t.many && !!t.ask.length && !own && <p className="note">Type a place to see it there before you decide.</p>}{t.honest && <p className="note">{t.honest}</p>}{!!near.length && <p className="note alike"><span>Looks a little like</span> {near.map(n => <button key={n.id} className="quiet" onClick={() => open(n)}>{n.name}</button>)}</p>}</div><Facts t={t} /></div>
    <footer><button className={'quiet' + (fav ? ' on' : '')} aria-pressed={fav} onClick={star}><Star size={14} fill={fav ? 'currentColor' : 'none'} /> Favourite</button><button className="gold" disabled={busy} onClick={() => use(own ? at : undefined, mix)}>{own ? 'Use it here' : 'Use this template'}</button></footer></Dialog>;
}
export function Compare({ list, close, use }: { list: Template[]; close: () => void; use: (t: Template) => void }) {
  const box = useRef<HTMLDivElement>(null), again = () => box.current?.querySelectorAll('video').forEach(v => { v.currentTime = 0; v.play().catch(() => {}); }); useEffect(() => { const t = setTimeout(again, 900); return () => clearTimeout(t); }, []);
  return <Dialog label="Side by side" wide close={close}><header><h2>Side by side</h2><button className="quiet" onClick={again}>Start together</button><button className="ico" aria-label="Close" onClick={close}><X size={16} /></button></header><div className="sides" ref={box} style={{ '--n': list.length } as any}>{list.map(t => { const n = about(t.id)?.near?.find(x => list.some(o => o.id === x[0])); return <article key={t.id}><div className="screen"><Clip t={t} /></div><h3>{t.name}</h3><p>{t.note}</p><Facts t={t} />{n && <p className="note"><span>Likeness of the pictures</span> {n[1]}%</p>}<button className="gold" onClick={() => use(t)}>Use this template</button></article>; })}</div></Dialog>;
}

/* Small pictures and films that ship with the app. A host that limits the number of files gets each folder as one text file instead, see data-build/text_pack.py. */
const TEXT = import.meta.env.VITE_PACK === 'text', packs = new Map<string, Promise<Record<string, string>>>(), urls = new Map<string, string>();
const TYPE: Record<string, string> = { webp: 'image/webp', mp4: 'video/mp4', svg: 'image/svg+xml', json: 'application/json' };
/** Where a file such as previews/road.webp can be read from. */
export async function asset(path: string): Promise<string> {
  if (!TEXT) return new URL('./' + path, document.baseURI).href; const known = urls.get(path); if (known) return known;
  const cut = path.lastIndexOf('/'), end = path.slice(path.lastIndexOf('.') + 1), pack = path.slice(0, cut) + (end === 'mp4' ? '-films' : '') + '.json', name = path.slice(cut + 1);
  let p = packs.get(pack); if (!p) packs.set(pack, p = fetch('./' + pack).then(r => { if (!r.ok) throw new Error(pack); return r.json(); })); const s = await p.catch(e => { packs.delete(pack); throw e; });
  if (!s[name]) throw new Error(path); const again = urls.get(path); if (again) return again; const u = URL.createObjectURL(new Blob([Uint8Array.from(atob(s[name]), c => c.charCodeAt(0))], { type: TYPE[end] })); urls.set(path, u); return u;
}
/** The address straight away where it is known, else undefined until `asset` has found it. */
export const assetNow = (path: string) => TEXT ? urls.get(path) : './' + path;

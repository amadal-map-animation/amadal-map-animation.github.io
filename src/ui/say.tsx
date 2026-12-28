import { Languages } from 'lucide-react';
import { LANGS, current, speak, type Lang } from '../say/words';
/** The language of the interface. Films keep the words they have. */
export function Language() { return <label className="lang" title="Language of the interface"><Languages size={15} aria-hidden="true" /><select aria-label="Language" value={current()} onChange={e => speak(e.target.value as Lang)} translate="no">{LANGS.map(([l, n]) => <option key={l} value={l} lang={l} translate="no">{n}</option>)}</select></label>; }

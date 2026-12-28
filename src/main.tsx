import { useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import 'maplibre-gl/dist/maplibre-gl.css';
import './ui/fonts';
import './ui/styles.css';
import { App } from './ui/App';
import { current, listen, speak, watch } from './say/words';
Object.assign((window as any).amadal, { speak, untold: listen });
function Root() { return <App key={useSyncExternalStore(watch, current)} />; }
speak().catch(e => console.error(e)).then(() => createRoot(document.getElementById('root')!).render(<Root />));

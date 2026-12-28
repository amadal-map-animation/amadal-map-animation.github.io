import { jsxDEV as dev } from 'react/jsx-dev-runtime';
import { jsx as ours, Fragment } from './jsx-runtime';
import { current } from './words';
export { Fragment }; export const jsxDEV = (t: any, p: any, k: any, ...r: any[]) => current() === 'en' ? (dev as any)(t, p, k, ...r) : (ours as any)(t, p, k);

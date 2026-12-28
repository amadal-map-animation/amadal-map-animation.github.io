import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
// base './' lets the same build run on GitHub Pages, any subfolder, or a local server
export default defineConfig({ base: './', plugins: [react({ jsxImportSource: '@say' })], resolve: { alias: { '@say': fileURLToPath(new URL('./src/say', import.meta.url)) } }, build: { target: 'es2022', chunkSizeWarningLimit: 2500, assetsInlineLimit: 0 } });

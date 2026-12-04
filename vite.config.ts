import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  worker: { format: 'es' },
  build: {
    target: 'es2022',
    // sql.js wasm + fonts are local assets; no CDN at runtime (NFR-03/§9.1).
    assetsInlineLimit: 0,
  },
});

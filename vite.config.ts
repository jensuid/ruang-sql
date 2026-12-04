import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Production-only CSP. The app is fully same-origin; wasm needs 'wasm-unsafe-eval'.
 * In dev the meta tag is skipped because Vite injects inline HMR scripts.
 */
const CSP =
  "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self'; " +
  "manifest-src 'self'; base-uri 'self'; form-action 'self'";

function cspPlugin(): Plugin {
  return {
    name: 'ruang-sql-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<head>',
        `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`,
      );
    },
  };
}

export default defineConfig({
  // GitHub project pages live under /<repo>/; local dev and preview stay at root.
  base: process.env.VITE_BASE ?? '/',
  plugins: [react(), tailwindcss(), cspPlugin()],
  worker: { format: 'es' },
  build: {
    target: 'es2022',
    // sql.js wasm + fonts are local assets; no CDN at runtime (NFR-03/§9.1).
    assetsInlineLimit: 0,
  },
});

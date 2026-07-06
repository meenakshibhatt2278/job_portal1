import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      // ── Vite dev proxy ──────────────────────────────────────────────────────
      // Forwards every /api/* request from the browser to Django.
      // This eliminates CORS entirely — the browser only ever talks to the
      // Vite dev server (same origin), and Vite proxies the request server-side.
      proxy: {
        '/api': {
          target:       'http://127.0.0.1:8000',
          changeOrigin: true,
          secure:       false,
        },
        '/media': {
          target:       'http://127.0.0.1:8000',
          changeOrigin: true,
          secure:       false,
        },
      },
    },
  };
});

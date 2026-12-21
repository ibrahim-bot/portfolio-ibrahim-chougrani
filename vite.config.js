import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 2048, chunkSizeWarningLimit: 900 },
  // Le dossier contient aussi un ancien projet : on ne regarde que ce site-ci.
  optimizeDeps: { entries: ['index.html'] },
  server: { open: true, watch: { ignored: ['**/bloodrey-v0.2/**'] } },
})

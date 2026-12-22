import { defineConfig } from 'vite'
import { BLOCS } from './src/templates/index.js'

// Remplace <!-- @projets --> et les autres repères de index.html par leur contenu (src/data).
const contenu = {
  name: 'contenu',
  transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/<!-- @(\w+) -->/g, (_, nom) => BLOCS[nom]()) },
}

export default defineConfig({
  base: './',
  plugins: [contenu],
  build: { target: 'es2022', assetsInlineLimit: 2048, chunkSizeWarningLimit: 900 },
  // Le dossier contient aussi un ancien projet : on ne regarde que ce site-ci.
  optimizeDeps: { entries: ['index.html'] },
  server: { open: true, watch: { ignored: ['**/bloodrey-v0.2/**'] } },
})

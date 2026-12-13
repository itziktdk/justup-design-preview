import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { rmSync } from 'node:fs'

function cleanPagesOutput(): Plugin {
  return {
    name: 'clean-pages-output',
    apply: 'build',
    buildStart() {
      const pages = resolve(__dirname, '..')
      for (const name of ['assets', 'index.html', 'manifest.webmanifest', 'favicon.svg', 'OFL-Heebo.txt']) {
        rmSync(resolve(pages, name), { recursive: true, force: true })
      }
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [cleanPagesOutput(), react()],
  build: {
    outDir: resolve(__dirname, '..'),
    emptyOutDir: false,
    assetsDir: 'assets',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
  },
})

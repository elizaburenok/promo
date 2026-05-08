import { copyFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages project URL; root-absolute base so assets load when users open
// /promo without a trailing slash (relative `./assets/` would resolve to /assets/).
// https://vite.dev/config/shared-options.html#base
const pagesBase = '/promo/'

export default defineConfig(({ command }) => ({
  base: command === 'build' ? pagesBase : '/',
  plugins: [
    react(),
    {
      name: 'github-pages-spa-fallback',
      closeBundle() {
        if (command !== 'build') return
        const index = path.resolve(__dirname, 'dist/index.html')
        const notFound = path.resolve(__dirname, 'dist/404.html')
        copyFileSync(index, notFound)
        writeFileSync(path.resolve(__dirname, 'dist/.nojekyll'), '')
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@tokens': path.resolve(__dirname, './tokens'),
    },
  },
}))

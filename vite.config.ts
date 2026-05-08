import { copyFileSync } from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Production builds use repo subpath for GitHub Pages; local dev keeps "/" root.
// https://vite.dev/config/shared-options.html#base
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/promo-page/' : '/',
  plugins: [
    react(),
    {
      name: 'github-pages-spa-fallback',
      closeBundle() {
        if (command !== 'build') return
        const index = path.resolve(__dirname, 'dist/index.html')
        const notFound = path.resolve(__dirname, 'dist/404.html')
        copyFileSync(index, notFound)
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

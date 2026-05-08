import { copyFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Production uses relative asset URLs (`./`) so JS/CSS load under any host/path
// (GitHub project page, preview, or future custom domain). Router basename is set in main.tsx.
// https://vite.dev/config/shared-options.html#base
export default defineConfig(({ command }) => ({
  base: command === 'build' ? './' : '/',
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

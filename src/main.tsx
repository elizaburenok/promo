import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@tokens/theme.module.css'
import App from './App.tsx'

/**
 * With Vite `base: './'`, `import.meta.env.BASE_URL` is not a real path for GitHub project pages.
 * Use the first URL segment as basename (e.g. /promo-page for …/github.io/promo-page/).
 */
function routerBasename(): string | undefined {
  if (import.meta.env.DEV) {
    const base = import.meta.env.BASE_URL.replace(/\/$/, '')
    return base || undefined
  }
  const head = window.location.pathname.replace(/\/$/, '')
  const segments = head.split('/').filter(Boolean)
  if (segments.length === 0) return undefined
  return `/${segments[0]}`
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={routerBasename()}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './apps/rekindle/App'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-8">
      <App />
    </main>
  </StrictMode>,
)

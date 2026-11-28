import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './apps/rekindle/App'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main className="min-h-screen w-full">
      <App />
    </main>
  </StrictMode>,
)

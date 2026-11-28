import { useEffect, useState } from 'react'

const VISITED = 'rekindle-album-visited-v1'
type View = 'welcome' | 'album' | 'globe' | 'list'
export type Destination = { view: View; memory?: string; capture?: 'new' | 'edit' | 'voice' }
function readDestination(): Destination {
  const params = new URLSearchParams(window.location.search)
  const requested = params.get('view')
  let visited = false
  try { visited = localStorage.getItem(VISITED) === 'yes' } catch { /* Entry still works without storage. */ }
  const view = requested === 'welcome' || requested === 'album' || requested === 'globe' || requested === 'list' ? requested : visited ? 'album' : 'welcome'
  const capture = params.get('capture')
  const memory = params.get('memory') ?? undefined
  return { view: memory || capture ? (view === 'welcome' ? 'album' : view) : view, memory,
    capture: capture === 'new' || capture === 'edit' || capture === 'voice' ? capture : undefined }
}
export function useDestination() {
  const [destination, setDestination] = useState(readDestination)
  useEffect(() => {
    const url = new URL(window.location.href)
    if (!url.searchParams.has('view')) {
      url.searchParams.set('view', readDestination().view)
      window.history.replaceState(window.history.state, '', url)
    }
    const pop = () => setDestination(readDestination())
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [])
  useEffect(() => {
    if (destination.view === 'album') {
      try { localStorage.setItem(VISITED, 'yes') } catch { /* The next visit may show the welcome again. */ }
    }
  }, [destination.view])
  function navigate(next: Destination, replace = false) {
    const url = new URL(window.location.href)
    url.searchParams.set('view', next.view)
    for (const key of ['memory', 'capture'] as const) {
      if (next[key]) url.searchParams.set(key, next[key])
      else url.searchParams.delete(key)
    }
    url.hash = ''
    if (replace) window.history.replaceState(window.history.state, '', url)
    else window.history.pushState({ ...window.history.state, rekindle: true }, '', url)
    setDestination(next)
  }
  function close() {
    navigate({ view: destination.view, ...(destination.capture === 'edit' ? { memory: destination.memory } : {}) }, true)
  }
  return { destination, navigate, close }
}

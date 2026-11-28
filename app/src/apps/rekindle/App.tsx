import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Globe, MapPin, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Album } from './Album'
import { Explore } from './Explore'
import { Draft } from './Draft'
import { emptyCapture, editCapture, type Capture } from './capture'
import { useDestination, type Destination } from './navigation'
import { FoodImage } from './FoodImage'
import { emptyFilters, readDrafts, samples, type Memory, type Filters } from './memories'

function captureState(destination: Destination, selected: Memory | null, editing: Capture | null, capture: Capture) {
  const adding = destination.capture === 'new' || (destination.capture === 'edit' && !!(editing || selected?.local))
  const activeCapture = destination.capture === 'edit' ? editing ?? (selected?.local ? editCapture(selected) : emptyCapture) : capture
  return { adding, activeCapture }
}

export function App() {
  const opener = useRef<HTMLButtonElement | null>(null)
  const { destination, navigate, close } = useDestination()
  const album = destination.view === 'album'
  const [capture, setCapture] = useState<Capture>(emptyCapture)
  const [success, setSuccess] = useState('')
  const [exploreSearch, setExploreSearch] = useState('')
  const scroll = useRef(0)
  const addButton = useRef<HTMLButtonElement | null>(null)
  const [stored] = useState(readDrafts)
  const [drafts, setDrafts] = useState(stored.memories)
  const [edits, setEdits] = useState<Record<string, Capture>>(() => Object.fromEntries(
    stored.memories.filter(memory => memory.local && memory.id === destination.memory).map(memory => [memory.id, editCapture(memory)]),
  ))
  const editing = edits[destination.memory ?? ''] ?? null
  function setEditing(value: Capture) {
    setEdits(previous => ({ ...previous, [destination.memory!]: value }))
  }
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const selected = [...samples, ...drafts].find(memory => memory.id === destination.memory) ?? null
  const { adding, activeCapture } = captureState(destination, selected, editing, capture)
  function openMemory(memory: Memory, button: HTMLButtonElement) {
    opener.current = button; scroll.current = window.scrollY; setSuccess('')
    navigate({ view: destination.view, memory: memory.id })
  }
  function restoreFocus(event: Event) {
    event.preventDefault()
    if (!new URLSearchParams(window.location.search).has('capture') && !new URLSearchParams(window.location.search).has('memory')) {
      window.scrollTo(0, scroll.current)
      const target = opener.current?.isConnected ? opener.current : addButton.current
      target?.focus({ preventScroll: true })
    }
  }
  function startCapture(button: HTMLButtonElement) {
    opener.current = button; scroll.current = window.scrollY
    navigate({ view: 'album', capture: 'new' })
  }
  useEffect(() => {
    function refresh(event: StorageEvent) {
      if (event.key === 'rekindle-memory-drafts-v1' || event.key === null) {
        const latest = readDrafts()
        if (!latest.error) setDrafts(latest.memories)
      }
    }
    window.addEventListener('storage', refresh)
    return () => window.removeEventListener('storage', refresh)
  }, [])
  const memories = [...samples, ...drafts]
  return <div className="ember-app space-y-6 md:space-y-10">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
      <button onClick={() => navigate({ view: 'album' })} aria-label="Ember home" className="ember-display flex min-h-11 items-center gap-2 text-3xl text-primary"><img src="/rekindle/plate.png" alt="" className="size-9 object-contain" />Ember</button>
      <nav aria-label="Ember navigation" className="flex items-center gap-2">
        <Button variant="ghost" className="min-h-11" onClick={() => navigate({ view: 'album' })} aria-current={album ? 'page' : undefined}><Users />Album</Button>
        <Button variant="ghost" className="min-h-11" onClick={() => navigate({ view: 'explore' })} aria-current={destination.view === 'explore' ? 'page' : undefined}><Globe />Explore</Button>
      </nav>
    </header>
    {destination.view === 'welcome' ? <section className="grid items-center gap-10 py-4 md:grid-cols-2 md:py-12">
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground">Recipes are only the beginning</p>
        <h1 className="ember-display text-5xl text-primary md:text-6xl">Keep a little of where you come from.</h1>
        <p className="text-lg text-muted-foreground">The food. The people. The stories you want to keep.</p>
        <Button size="lg" className="rounded-full px-8" onClick={() => navigate({ view: 'album' })}>Open the family album<ArrowRight /></Button>
        <p className="text-xs text-muted-foreground">Explore a sample family. Your own drafts stay on this device.</p>
      </div>
      <div className="relative flex flex-col items-center gap-2">
        <img src="/rekindle/sun.png" alt="" className="absolute right-0 top-0 w-20" />
        <img src="/rekindle/plate.png" alt="A red hand-drawn plate with a village scene" className="w-full object-contain" />
        <p className="ember-hand text-2xl text-primary">There’s always room at our table.</p>
      </div>
    </section> : album ? <>
      <Album memories={memories} filters={filters} setFilters={setFilters} error={stored.error} addButton={addButton} startCapture={startCapture} openMemory={openMemory} />
    </> : <Explore search={exploreSearch} onSearch={setExploreSearch} onOpen={openMemory} />}
    <footer className="flex flex-wrap justify-between gap-3 border-t py-6 text-xs text-muted-foreground"><span>Ember — made of memories.</span><span>Sample stories · No audio recordings included</span></footer>
    <Dialog open={selected !== null && !adding} onOpenChange={close}>
      {selected && <DialogContent showCloseButton={false} className="max-h-[90dvh] overflow-y-auto" onCloseAutoFocus={restoreFocus}><div className="flex justify-end"><Button variant="ghost" className="min-h-11" onClick={close}>Close</Button></div><DialogHeader>
        <DialogTitle className="ember-display pr-6 text-3xl text-primary">{selected.title}</DialogTitle>
        <DialogDescription>{selected.person && `${selected.person} · `}{selected.date || 'Date not added'} · {selected.local ? 'Local memory' : 'Sample memory'}</DialogDescription></DialogHeader>
        <div className="overflow-hidden rounded-lg"><FoodImage memory={selected} /></div>
        {success === selected.id && <p role="status">Saved on this device</p>}
        {selected.place && <p className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4" />{selected.place}</p>}
        <blockquote className="ember-hand text-2xl text-primary">“{selected.story}”</blockquote>
        {!!selected.recipe.length && <><h3 className="font-semibold">At the table · {selected.dish}</h3><ol className="list-decimal space-y-3 pl-5 text-sm">{selected.recipe.map((step, index) => <li key={index}>{step}</li>)}</ol></>}
        {selected.local && <Button className="min-h-11 rounded-full" onClick={() => { if (editing?.original?.id !== selected.id) setEditing(editCapture(selected)); navigate({ ...destination, capture: 'edit' }) }}>Edit memory</Button>}
        <Button variant="outline" className="min-h-11 rounded-full" onClick={close}>{destination.view === 'explore' ? 'Back to Explore' : 'Back to album'}</Button>
      </DialogContent>}
    </Dialog>
    <Dialog open={adding} onOpenChange={close}>{adding && <Draft key={destination.memory ?? 'new'} value={activeCapture} onChange={destination.capture === 'edit' ? setEditing : setCapture} memories={memories} onClose={close} onCloseAutoFocus={restoreFocus} onSave={(saved, memory) => {
      setDrafts(saved); setSuccess(memory.id)
      if (destination.capture === 'edit') { setEdits(previous => { const next = { ...previous }; delete next[memory.id]; return next }); close() }
      else { setCapture(emptyCapture); navigate({ view: destination.view, memory: memory.id }, true) }
    }} />}</Dialog>
  </div>
}

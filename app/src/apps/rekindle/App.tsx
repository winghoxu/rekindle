import { useRef, useState, type MouseEvent } from 'react'
import { ArrowLeft, ArrowRight, Globe2, Plus, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Draft } from './Draft'
import { FoodImage } from './FoodImage'
import { AlbumFilters } from './AlbumFilters'
import { DiscoveryView } from './DiscoveryView'
import { MemoryRow } from './MemoryRow'
import { initialDiscovery } from './discovery'
import { emptyFilters, filterMemories, readDrafts, samples, type Memory } from './memories'

type View = 'welcome' | 'globe' | 'list' | 'album'
export function App() {
  const opener = useRef<HTMLButtonElement | null>(null)
  const [history, setHistory] = useState<View[]>(['welcome'])
  const view = history[history.length - 1]!
  const navigate = (next: View) => setHistory(previous => previous[previous.length - 1] === next ? previous : [...previous, next])
  const [stored] = useState(readDrafts)
  const [drafts, setDrafts] = useState(stored.memories)
  const [filters, setFilters] = useState(emptyFilters)
  const [discovery, setDiscovery] = useState(initialDiscovery)
  const [longitude, setLongitude] = useState(100)
  const [selected, setSelected] = useState<Memory | null>(null)
  const [adding, setAdding] = useState(false)
  const [filtering, setFiltering] = useState(false)
  const memories = [...samples, ...drafts]
  const visible = filterMemories(memories, filters)
  const years = [...new Set(visible.map(memory => memory.date.slice(0, 4)))]
  const restoreFocus = (event: Event) => { event.preventDefault(); opener.current?.focus() }
  const openMemory = (memory: Memory, event: MouseEvent<HTMLButtonElement>) => { opener.current = event.currentTarget; setSelected(memory) }
  return <div className="ember-app ember-frame space-y-8">
    <header className="flex flex-wrap items-center justify-between gap-2">
      <button onClick={() => navigate('welcome')} aria-label="Ember home" className="min-h-12 text-2xl font-bold text-primary">Ember</button>
      <span className="text-xs text-muted-foreground">Sample collection</span>
    </header>
    {view === 'welcome' ? <section className="ember-welcome space-y-6">
      <p className="text-xs text-muted-foreground">Memories that don’t go cold</p>
      <h1>Keep their <br />stories close.</h1>
      <p>Recipes, people and the places we call home.</p>
      <img src="/rekindle/dumplings-plated.png" alt="Dumplings on the red illustrated plate" width="1254" height="1254" className="mx-auto aspect-square w-full max-w-96 object-contain" />
      <Button className="w-full" onClick={() => navigate('globe')}>Explore the globe<ArrowRight /></Button>
      <Button variant="link" className="px-0" onClick={() => navigate('album')}>Open the family album</Button>
      <p className="text-xs text-muted-foreground">Sample stories. Your drafts stay on this device.</p>
    </section> : <>
      <Button variant="link" className="px-0" onClick={() => setHistory(previous => previous.slice(0, -1))}><ArrowLeft />Back</Button>
      {view === 'album' ? <section className="space-y-6">
        <h1>Our table, <br />through time.</h1>
        <Input aria-label="Search memories" placeholder="Find a place, dish or person" value={filters.search} onChange={event => setFilters({ ...filters, search: event.target.value })} />
        <Button variant="outline" onClick={event => { opener.current = event.currentTarget; setFiltering(true) }}>Filters</Button>
        <p role="status" className="text-xs text-muted-foreground">{visible.length} {visible.length === 1 ? 'memory' : 'memories'} · Newest first</p>
        <nav aria-label="Jump to year" className="flex flex-wrap items-center gap-4 text-sm"><span>Jump to year</span>{years.map(year => <a key={year} href={`#year-${year}`}>{year}</a>)}</nav>
        {years.map(year => <section id={`year-${year}`} key={year} className="scroll-mt-8"><h2 className="py-4">{year}</h2>{visible.filter(memory => memory.date.startsWith(year)).map(memory => <MemoryRow key={memory.id} memory={memory} onOpen={openMemory} />)}</section>)}
        {!visible.length && <section className="space-y-4"><h2>No memories found</h2><p>Try another name or clear your filters.</p><Button onClick={() => setFilters(emptyFilters)}>Show all memories</Button></section>}
      </section> : <DiscoveryView memories={memories} state={discovery} onChange={setDiscovery} list={view === 'list'} onSwitch={() => navigate(view === 'globe' ? 'list' : 'globe')} onOpen={openMemory} longitude={longitude} onRotate={setLongitude} />}
      <nav aria-label="Ember navigation" className="ember-tabs">
        <Button variant="ghost" aria-current={view === 'globe' || view === 'list' ? 'page' : undefined} onClick={() => navigate('globe')}><Globe2 />Globe</Button>
        <Button variant="ghost" aria-current={view === 'album' ? 'page' : undefined} onClick={() => navigate('album')}><Users />Family</Button>
        <Button variant="ghost" onClick={event => { opener.current = event.currentTarget; setAdding(true) }}><Plus />Add draft</Button>
      </nav>
    </>}
    {stored.error && <p role="alert" className="text-sm text-destructive">{stored.error}</p>}
    <Dialog open={selected !== null} onOpenChange={() => setSelected(null)}>
      {selected && <DialogContent className="ember-app ember-dialog" onCloseAutoFocus={restoreFocus}>
        <DialogHeader><DialogTitle className="pr-6">{selected.title}</DialogTitle><DialogDescription>{selected.person} · {selected.place} · {selected.date} · {selected.local ? 'Local draft' : 'Sample memory'}</DialogDescription></DialogHeader>
        <FoodImage memory={selected} />
        <blockquote>“{selected.story}”</blockquote>
        {!!selected.recipe.length && <><h2>At the table · {selected.dish}</h2><ol className="list-decimal space-y-3 pl-5">{selected.recipe.map((step, index) => <li key={index}>{step}</li>)}</ol></>}
        <p className="text-xs text-muted-foreground">No audio recording is included.</p>
        <Button variant="outline" onClick={() => setSelected(null)}>{view === 'album' ? 'Back to album' : 'Back to memories'}</Button>
      </DialogContent>}
    </Dialog>
    <Dialog open={filtering} onOpenChange={setFiltering}>{filtering && <AlbumFilters filters={filters} memories={memories} onApply={value => { setFilters(value); setFiltering(false) }} onCloseAutoFocus={restoreFocus} />}</Dialog>
    <Dialog open={adding} onOpenChange={setAdding}>{adding && <Draft onCloseAutoFocus={restoreFocus} onSave={saved => { setDrafts(saved); setFilters(emptyFilters); setAdding(false); navigate('album') }} />}</Dialog>
  </div>
}

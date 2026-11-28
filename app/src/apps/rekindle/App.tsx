import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Home, MapPin, Plus, Search, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { voiceStore, type VoiceMemory } from './voice-store'
import { AudioPlayback } from './AudioPlayback'
import { Draft } from './Draft'
import { FoodImage } from './FoodImage'
import { emptyFilters, filterMemories, readDrafts, samples, type Memory, type Filters } from './memories'

export function App() {
  const opener = useRef<HTMLButtonElement | null>(null)
  const [album, setAlbum] = useState(false)
  const [stored] = useState(readDrafts)
  const [drafts, setDrafts] = useState(stored.memories)
  const [voices, setVoices] = useState<VoiceMemory[]>([])
  const [voiceError, setVoiceError] = useState('')
  useEffect(() => {
    let live = true
    if (typeof indexedDB !== 'undefined') void voiceStore().then(items => { if (live) setVoices(items) }).catch(() => { if (live) setVoiceError('Voice memories could not be read. Try opening this browser again.') })
    return () => { live = false }
  }, [])
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [selected, setSelected] = useState<Memory | VoiceMemory | null>(null)
  const [adding, setAdding] = useState(false)
  const memories = [...samples, ...drafts, ...voices]
  const visible = filterMemories(memories, filters)
  const years = [...new Set(visible.map(memory => memory.date.slice(0, 4)))]
  const filterOptions = {
    person: [...new Set(memories.map(memory => memory.person))].sort(),
    year: [...new Set(memories.map(memory => memory.date.slice(0, 4)))].sort().reverse(),
    dish: [...new Set(memories.map(memory => memory.dish))].sort(),
  }
  const hasFilters = Object.values(filters).some(Boolean)
  return <div className="ember-app space-y-6 md:space-y-10">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-5">
      <button onClick={() => setAlbum(false)} aria-label="Ember home" className="ember-display flex min-h-11 items-center gap-2 text-3xl text-primary"><img src="/rekindle/plate.png" alt="" className="size-9 object-contain" />Ember</button>
      <nav aria-label="Ember navigation" className="flex items-center gap-2">
        <Button variant="ghost" onClick={() => setAlbum(false)} aria-current={!album ? 'page' : undefined}><Home />Home</Button>
        <Button variant="ghost" onClick={() => setAlbum(true)} aria-current={album ? 'page' : undefined}><Users />Family album</Button>
      </nav>
    </header>
    {!album ? <section className="grid items-center gap-10 py-4 md:grid-cols-2 md:py-12">
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground">Recipes are only the beginning</p>
        <h1 className="ember-display text-5xl text-primary md:text-6xl">A little taste<br />of where<br />we come from.</h1>
        <p className="text-lg text-muted-foreground">The dishes we love. The hands that taught us.<br />Keep them together, for the next generation.</p>
        <Button size="lg" className="rounded-full px-8" onClick={() => setAlbum(true)}>Open the family album<ArrowRight /></Button>
        <p className="text-xs text-muted-foreground">Explore a sample family. Your own drafts stay on this device.</p>
      </div>
      <div className="relative flex flex-col items-center gap-2">
        <img src="/rekindle/sun.png" alt="" className="absolute right-0 top-0 w-20" />
        <img src="/rekindle/plate.png" alt="A red hand-drawn plate with a village scene" className="w-full object-contain" />
        <p className="ember-hand text-2xl text-primary">There’s always room at our table.</p>
      </div>
    </section> : <>
      <section className="flex flex-wrap items-end justify-between gap-5">
        <div className="space-y-3"><p className="text-sm text-muted-foreground">Family album · Sample collection</p>
          <h1 className="ember-display text-3xl text-primary md:text-4xl">Our table, through time.</h1>
          <p className="text-sm text-muted-foreground">A recipe remembers who we are.</p></div>
        <Button className="rounded-full px-6" onClick={event => { opener.current = event.currentTarget; setAdding(true) }}><Plus />Add a memory</Button>
      </section>
      <section aria-label="Filter memories" className="space-y-4">
        <div className="grid grid-cols-3 items-end gap-3 lg:grid-cols-4">
          <div className="relative col-span-3 lg:col-span-1"><Label className="sr-only" htmlFor="memory-search">Search memories</Label><Search aria-hidden="true" className="absolute left-3 top-3.5 size-4 text-muted-foreground" /><Input id="memory-search" value={filters.search} onChange={event => setFilters({ ...filters, search: event.target.value })} placeholder="Search a dish, place or memory" className="h-11 bg-background pl-10 shadow-none" /></div>
          {(['person', 'year', 'dish'] as const).map(key => <div key={key} className="grid gap-1.5">
            <Label htmlFor={`filter-${key}`} className="text-xs capitalize">{key}</Label>
            <NativeSelect id={`filter-${key}`} className="h-11 rounded-lg bg-background pl-3 pr-7 text-xs text-foreground shadow-none sm:text-sm" value={filters[key]} onChange={event => setFilters({ ...filters, [key]: event.target.value })}>
              <option value="">{{ person: 'Everyone', year: 'All years', dish: 'All dishes' }[key]}</option>
              {filterOptions[key].map(value => <option key={value}>{value}</option>)}
            </NativeSelect>
          </div>)}
        </div>
        <div className="flex min-h-9 items-center justify-between gap-3 text-sm text-muted-foreground"><p role="status">{visible.length} {visible.length === 1 ? 'memory' : 'memories'} · Newest first</p>{hasFilters && <Button variant="ghost" size="sm" onClick={() => setFilters(emptyFilters)}>Clear filters</Button>}</div>
      </section>
      {voiceError && <p role="alert" className="text-sm text-destructive">{voiceError}</p>}
      {stored.error && <p role="alert" className="text-sm text-destructive">{stored.error}</p>}
      <div className="grid gap-8 md:grid-cols-[6rem_1fr] lg:gap-12">
        <nav aria-label="Jump to year" className="flex flex-wrap content-start gap-2 md:sticky md:top-20 md:self-start">
          <p className="w-full text-xs text-muted-foreground">Jump to year</p>
          {years.map(year => <Button key={year} variant="outline" asChild className="rounded-lg border-transparent bg-transparent text-muted-foreground shadow-none hover:border-border hover:text-primary md:w-full"><a href={`#year-${year}`}>{year}</a></Button>)}
        </nav>
        <div className="min-w-0 space-y-12">
          {years.map(year => <section id={`year-${year}`} key={year} className="scroll-mt-24 space-y-4" aria-label={`${year} memories`}>
            <h2 className="ember-display text-3xl text-primary md:text-4xl">{year}</h2>
            <div className="grid gap-6 border-l border-border pl-5 sm:grid-cols-2 lg:gap-8 lg:pl-8">
              {visible.filter(memory => memory.date.startsWith(year)).map(memory => <Card key={memory.id} className="relative gap-0 rounded-lg border-0 bg-transparent p-0 shadow-none">
                <span aria-hidden="true" className="absolute -left-7 top-6 size-3 rounded-full bg-primary ring-4 ring-background lg:-left-10" />
                <button className="group flex h-full w-full flex-col overflow-hidden rounded-lg border border-border bg-card text-left transition-colors hover:border-primary focus-visible:outline-offset-4" onClick={event => { opener.current = event.currentTarget; setSelected(memory) }}>
                  <FoodImage memory={memory} />
                  <div className="w-full space-y-2 p-5">
                    <p className="text-xs text-muted-foreground">{memory.person} · {new Date(`${memory.date}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })}</p>
                    <h3 className="ember-display break-words text-2xl text-foreground group-hover:text-primary">{memory.title}</h3>
                    <p className="flex items-center justify-between gap-3 text-sm text-muted-foreground"><span>{'translation' in memory ? 'Memory · On this device' : memory.local ? 'Local draft' : memory.dish}</span><ArrowRight aria-hidden="true" className="size-4 text-primary" /></p>
                  </div>
                </button>
              </Card>)}
            </div>
          </section>)}
          {!visible.length && <div className="space-y-4 rounded-lg border border-dashed p-8 text-center"><Search className="mx-auto size-8 text-primary" /><h2>No memories found</h2><p className="text-sm text-muted-foreground">Try another name or clear your filters.</p><Button onClick={() => setFilters(emptyFilters)} className="rounded-full">Show all memories</Button></div>}
        </div>
        <aside className="flex flex-wrap items-center gap-6 border-t pt-6 md:col-start-2">
          <img src="/rekindle/home.png" alt="A red drawing of the family home" className="h-24 object-contain" />
          <div className="space-y-2"><h2 className="ember-display text-xl text-primary">Every recipe has a person.</h2><p className="text-sm text-muted-foreground">Mei · Jason · Dad · You</p></div>
          <div className="space-y-1 lg:ml-auto"><p className="text-xs text-muted-foreground">From the album · 2023</p><h3 className="ember-display text-xl">The first fold</h3><Button variant="link" className="justify-start p-0" onClick={event => { opener.current = event.currentTarget; setSelected(samples[2]!) }}>Revisit this memory<ArrowRight /></Button></div>
        </aside>
      </div>
    </>}
    <footer className="flex flex-wrap justify-between gap-3 border-t py-6 text-xs text-muted-foreground"><span>Ember — made of memories.</span><span>Sample stories · No audio recordings included</span></footer>
    <Dialog open={selected !== null} onOpenChange={() => setSelected(null)}>
      {selected && <DialogContent className="ember-app max-h-[90dvh] overflow-y-auto p-6" onCloseAutoFocus={event => { event.preventDefault(); opener.current!.focus() }}><DialogHeader>
        <DialogTitle className="ember-display pr-6 text-3xl text-primary">{selected.title}</DialogTitle>
        <DialogDescription>{selected.person} · {selected.date} · {selected.local ? 'Local draft' : 'Sample memory'}</DialogDescription></DialogHeader>
        <div className="overflow-hidden rounded-lg"><FoodImage memory={selected} /></div>
        {selected.place && <p className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4" />{selected.place}</p>}
        {'audio' in selected && selected.audio && <AudioPlayback blob={selected.audio} />}
        <blockquote className="whitespace-pre-wrap break-words text-lg leading-relaxed text-primary">“{selected.story}”</blockquote>
        {'translation' in selected && selected.translation && <section className="space-y-3 border-l-2 border-primary pl-4"><h3 className="text-sm font-semibold">English · Machine translation</h3>
          {selected.revision !== selected.translatedRevision && <p className="text-sm text-destructive">This translation is from an earlier version of the words.</p>}
          <p className="whitespace-pre-wrap break-words leading-relaxed">{selected.translation}</p></section>}
        {!!selected.recipe.length && <><h3 className="font-semibold">At the table · {selected.dish}</h3><ol className="list-decimal space-y-3 pl-5 text-sm">{selected.recipe.map((step, index) => <li key={index}>{step}</li>)}</ol></>}
        <Button variant="outline" className="rounded-full" onClick={() => setSelected(null)}>Back to album</Button>
      </DialogContent>}
    </Dialog>
    <Dialog open={adding} onOpenChange={setAdding}>{adding && <Draft onVoiceSave={saved => { setVoices(saved); setFilters(emptyFilters); setAdding(false) }} onCloseAutoFocus={event => { event.preventDefault(); opener.current!.focus() }} onSave={saved => { setDrafts(saved); setFilters(emptyFilters); setAdding(false) }} />}</Dialog>
  </div>
}

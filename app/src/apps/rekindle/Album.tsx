import type { Ref } from 'react'
import { ArrowRight, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { FoodImage } from './FoodImage'
import { emptyFilters, filterMemories, samples, type Memory, type Filters } from './memories'

export function Album({ memories, filters, setFilters, error, addButton, startCapture, openMemory }: {
  memories: Memory[]; filters: Filters; setFilters: (filters: Filters) => void; error: string
  addButton: Ref<HTMLButtonElement>; startCapture: (button: HTMLButtonElement) => void
  openMemory: (memory: Memory, button: HTMLButtonElement) => void
}) {
  const visible = filterMemories(memories, filters)
  const years = [...new Set(visible.map(memory => memory.date.slice(0, 4)))]
  const filterOptions = {
    person: [...new Set(memories.map(memory => memory.person).filter(Boolean))].sort(),
    year: [...new Set(memories.map(memory => memory.date.slice(0, 4)).filter(Boolean))].sort().reverse(),
    dish: [...new Set(memories.map(memory => memory.dish).filter(Boolean))].sort(),
  }
  const hasFilters = Object.values(filters).some(Boolean)
  return <>
      <section className="flex flex-wrap items-end justify-between gap-5">
        <div className="space-y-3"><p className="text-sm text-muted-foreground">Family album · Sample collection</p>
          <h1 className="ember-display text-3xl text-primary md:text-4xl">Our table, through time.</h1>
          <p className="text-sm text-muted-foreground">A recipe remembers who we are.</p></div>
        {!!memories.length && <Button ref={addButton} className="min-h-11 rounded-full px-6" onClick={event => startCapture(event.currentTarget)}><Plus />Add a memory</Button>}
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
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="grid gap-8 md:grid-cols-[6rem_1fr] lg:gap-12">
        <nav aria-label="Jump to year" className="flex flex-wrap content-start gap-2 md:sticky md:top-20 md:self-start">
          <p className="w-full text-xs text-muted-foreground">Jump to year</p>
          {years.map(year => <Button key={year} variant="outline" asChild className="rounded-lg border-transparent bg-transparent text-muted-foreground shadow-none hover:border-border hover:text-primary md:w-full"><a href={`#year-${year}`}>{year || 'Date not added'}</a></Button>)}
        </nav>
        <div className="min-w-0 space-y-12">
          {years.map(year => <section id={`year-${year}`} key={year} className="scroll-mt-24 space-y-4" aria-label={`${year || 'Undated'} memories`}>
            <h2 className="ember-display text-3xl text-primary md:text-4xl">{year || 'Date not added'}</h2>
            <div className="grid gap-6 border-l border-border pl-5 sm:grid-cols-2 lg:gap-8 lg:pl-8">
              {visible.filter(memory => memory.date.slice(0, 4) === year).map(memory => <Card key={memory.id} className="relative gap-0 rounded-lg border-0 bg-transparent p-0 shadow-none">
                <span aria-hidden="true" className="absolute -left-7 top-6 size-3 rounded-full bg-primary ring-4 ring-background lg:-left-10" />
                <button className="group flex h-full w-full flex-col overflow-hidden rounded-lg border border-border bg-card text-left transition-colors hover:border-primary focus-visible:outline-offset-4" onClick={event => openMemory(memory, event.currentTarget)}>
                  <FoodImage memory={memory} />
                  <div className="w-full space-y-2 p-5">
                    <p className="text-xs text-muted-foreground">{memory.person && `${memory.person} · `}{memory.date ? new Date(`${memory.date}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }) : 'Date not added'}</p>
                    <h3 className="ember-display break-words text-2xl text-foreground group-hover:text-primary">{memory.title}</h3>
                    <p className="flex items-center justify-between gap-3 text-sm text-muted-foreground"><span>{memory.local ? 'Saved on this device' : memory.dish}</span><ArrowRight aria-hidden="true" className="size-4 text-primary" /></p>
                  </div>
                </button>
              </Card>)}
            </div>
          </section>)}
          {!visible.length && <div className="space-y-4 rounded-lg border border-dashed p-8 text-center"><Search className="mx-auto size-8 text-primary" /><h2>{memories.length ? 'No memories found' : 'Your stories start here.'}</h2><p className="text-sm text-muted-foreground">{memories.length ? 'Try another name or clear your filters.' : 'A small moment is enough. What do you remember from the family kitchen?'}</p><Button onClick={event => memories.length ? setFilters(emptyFilters) : startCapture(event.currentTarget)} className="min-h-11 rounded-full">{memories.length ? 'Show all memories' : 'Add a memory'}</Button></div>}
        </div>
        {!!samples.length && <aside className="flex flex-wrap items-center gap-6 border-t pt-6 md:col-start-2">
          <img src="/rekindle/home.png" alt="A red drawing of the family home" className="h-24 object-contain" />
          <div className="space-y-2"><h2 className="ember-display text-xl text-primary">Every recipe has a person.</h2><p className="text-sm text-muted-foreground">Mei · Jason · Dad · You</p></div>
          <div className="space-y-1 lg:ml-auto"><p className="text-xs text-muted-foreground">From the album · 2023</p><h3 className="ember-display text-xl">The first fold</h3><Button variant="link" className="justify-start p-0" onClick={event => openMemory(samples[2]!, event.currentTarget)}>Revisit this memory<ArrowRight /></Button></div>
        </aside>}
      </div>
  </>
}

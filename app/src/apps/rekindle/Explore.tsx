import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { samples, emptyFilters, filterMemories, type Memory } from './memories'

export function Explore({ search, onSearch, onOpen }: {
  search: string; onSearch: (value: string) => void
  onOpen: (memory: Memory, button: HTMLButtonElement) => void
}) {
  const visible = filterMemories(samples, { ...emptyFilters, search })
  const places = [...new Set(visible.map(memory => memory.place))].sort()
  return <section className="space-y-6">
    <div className="space-y-3"><h1 className="ember-display text-3xl text-primary">Explore places.</h1><p className="text-muted-foreground">Find a story from the sample collection.</p></div>
    <div className="grid gap-2"><Label htmlFor="explore-search">Find a place, dish or person</Label><Input id="explore-search" className="h-11" value={search} onChange={event => onSearch(event.target.value)} /></div>
    <p role="status" className="text-sm text-muted-foreground">{visible.length} sample {visible.length === 1 ? 'memory' : 'memories'}</p>
    {places.map(place => <section key={place} className="space-y-3" aria-label={place}><h2 className="ember-display text-2xl text-primary">{place}</h2><div className="grid gap-3 sm:grid-cols-2">{visible.filter(memory => memory.place === place).map(memory => <Button key={memory.id} variant="outline" className="h-auto min-h-11 justify-start whitespace-normal p-4 text-left" onClick={event => onOpen(memory, event.currentTarget)}><span className="grid gap-2"><span>{memory.title}</span><span className="text-xs text-muted-foreground">{memory.person} · {memory.dish} · {memory.date.slice(0, 4)}</span></span></Button>)}</div></section>)}
    {!visible.length && <div className="space-y-4"><h2>No memories found</h2><p className="text-sm text-muted-foreground">Try another word or clear the search.</p><Button className="min-h-11 rounded-full" onClick={() => onSearch('')}>Show all memories</Button></div>}
  </section>
}

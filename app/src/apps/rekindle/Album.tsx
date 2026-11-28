import type { MouseEvent } from 'react'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FoodImage } from './FoodImage'
import { clock, groupNames, type FilterGroup } from './format'
import { emptyFilters, filterMemories, type Filters, type Memory } from './memories'
import type { VoiceMemory } from './voice-store'

const count = (total: number) => `${total} ${total === 1 ? 'memory' : 'memories'}`
const yearOf = (memory: Memory) => memory.date.slice(0, 4) || 'Undated'
function dayLabel(memory: Memory) {
  const day = memory.date ? new Date(`${memory.date}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Undated'
  return [day, memory.person].filter(Boolean).join(' · ')
}
function listenLabel(memory: Memory) {
  const voice = memory as Partial<VoiceMemory>
  return voice.audio ? `Listen · ${clock(voice.duration ?? 0)}` : 'Read the recipe'
}

function Entry({ memory, onOpen }: { memory: Memory; onOpen: (memory: Memory, event: MouseEvent<HTMLButtonElement>) => void }) {
  return <div className="ember-timeline"><span aria-hidden="true" className="ember-rail" />
    <button className="ember-card ember-memory" onClick={event => onOpen(memory, event)}>
      <FoodImage memory={memory} />
      <span className="min-w-0 space-y-1"><span className="ember-mono block">{dayLabel(memory)}</span>
        <span className="ember-title">{memory.title}</span>
        <span className="block text-sm text-muted-foreground">{memory.local ? 'Local draft' : 'Sample memory'}</span>
        <span className="block text-sm font-semibold text-primary">{listenLabel(memory)}</span></span>
    </button>
  </div>
}

export function Album({ memories, filters, setFilters, openFilters, openMemory }: {
  memories: Memory[]; filters: Filters; setFilters: (filters: Filters) => void
  openFilters: (group: FilterGroup, event: MouseEvent<HTMLButtonElement>) => void
  openMemory: (memory: Memory, event: MouseEvent<HTMLButtonElement>) => void
}) {
  const visible = filterMemories(memories, filters)
  const years = [...new Set(visible.map(yearOf))]
  return <section className="space-y-6">
    <div className="flex items-center justify-between gap-3"><p className="ember-label">Family album</p><span className="text-sm text-muted-foreground">Family only</span></div>
    <h1>Our table, through time.</h1>
    <div className="ember-search"><Search aria-hidden="true" /><Input aria-label="Search memories" placeholder="Search a dish or memory" value={filters.search} onChange={event => setFilters({ ...filters, search: event.target.value })} /></div>
    <div className="ember-pills ember-pills-3">
      {(['person', 'year', 'dish'] as const).map(group => <Button key={group} variant="outline" aria-pressed={!!filters[group]} onClick={event => openFilters(group, event)}>
        {groupNames[group]}</Button>)}
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p role="status" className="text-sm text-muted-foreground">{count(visible.length)} · Newest first</p>
      <nav aria-label="Jump to year" className="flex flex-wrap items-center gap-3 text-sm"><span className="text-muted-foreground">Jump to year</span>{years.map(year => <a key={year} href={`#year-${year}`} className="font-semibold text-primary">{year}</a>)}</nav>
    </div>
    {years.map(year => {
      const entries = visible.filter(memory => yearOf(memory) === year)
      return <section id={`year-${year}`} key={year} aria-label={year === 'Undated' ? 'Undated memories' : undefined} className="scroll-mt-8 space-y-4">
        <div className="flex items-baseline justify-between gap-3"><h2>{year}</h2><span className="text-sm text-muted-foreground">{count(entries.length)}</span></div>
        {entries.map(memory => <Entry key={memory.id} memory={memory} onOpen={openMemory} />)}
      </section>
    })}
    {!visible.length && <section className="space-y-4"><h2>No memories found</h2><p>Try another name or clear your filters.</p><Button onClick={() => setFilters(emptyFilters)}>Show all memories</Button></section>}
  </section>
}

import type { MouseEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MemoryRow } from './MemoryRow'
import { emptyFilters, filterMemories, type Filters, type Memory } from './memories'

export function Album({ memories, filters, setFilters, openFilters, openMemory }: {
  memories: Memory[]; filters: Filters; setFilters: (filters: Filters) => void
  openFilters: (event: MouseEvent<HTMLButtonElement>) => void
  openMemory: (memory: Memory, event: MouseEvent<HTMLButtonElement>) => void
}) {
  const visible = filterMemories(memories, filters)
  const years = [...new Set(visible.map(memory => memory.date.slice(0, 4) || 'Undated'))]
  return <section className="space-y-6">
        <h1>Our table, <br />through time.</h1>
        <Input aria-label="Search memories" placeholder="Find a place, dish or person" value={filters.search} onChange={event => setFilters({ ...filters, search: event.target.value })} />
        <Button variant="outline" onClick={openFilters}>Filters</Button>
        <p role="status" className="text-xs text-muted-foreground">{visible.length} {visible.length === 1 ? 'memory' : 'memories'} · Newest first</p>
        <nav aria-label="Jump to year" className="flex flex-wrap items-center gap-4 text-sm"><span>Jump to year</span>{years.map(year => <a key={year} href={`#year-${year}`}>{year}</a>)}</nav>
        {years.map(year => <section id={`year-${year}`} key={year} aria-label={year === 'Undated' ? 'Undated memories' : undefined} className="scroll-mt-8"><h2 className="py-4">{year}</h2>{visible.filter(memory => (memory.date.slice(0, 4) || 'Undated') === year).map(memory => <MemoryRow key={memory.id} memory={memory} onOpen={openMemory} />)}</section>)}
        {!visible.length && <section className="space-y-4"><h2>No memories found</h2><p>Try another name or clear your filters.</p><Button onClick={() => setFilters(emptyFilters)}>Show all memories</Button></section>}
      </section>
}

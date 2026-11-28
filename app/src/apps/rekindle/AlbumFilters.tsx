import { useState, type ComponentProps } from 'react'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { groupNames, type FilterGroup } from './format'
import { filterMemories, type Filters, type Memory } from './memories'

const everyone: Record<FilterGroup, string> = { person: 'Everyone', year: 'All years', dish: 'All dishes' }

export function AlbumFilters({ filters, memories, group, onApply, onCloseAutoFocus }: {
  filters: Filters; memories: Memory[]; group: FilterGroup; onApply: (filters: Filters) => void;
  onCloseAutoFocus: ComponentProps<typeof DialogContent>['onCloseAutoFocus'];
}) {
  const [pending, setPending] = useState(filters)
  const [dishSearch, setDishSearch] = useState('')
  const options = {
    person: [...new Set(memories.map(memory => memory.person).filter(Boolean))].sort(),
    year: [...new Set(memories.map(memory => memory.date.slice(0, 4)).filter(Boolean))].sort().reverse(),
    dish: [...new Set(memories.map(memory => memory.dish).filter(Boolean))].sort(),
  }
  const dishes = options.dish.filter(dish => dish.toLowerCase().includes(dishSearch.trim().toLowerCase()))
  const chosen = (['person', 'year', 'dish'] as const).map(key => pending[key]).filter(Boolean)
  const total = filterMemories(memories, pending).length
  return <DialogContent className="ember-app ember-dialog" onCloseAutoFocus={onCloseAutoFocus} onOpenAutoFocus={event => {
    event.preventDefault()
    document.querySelector<HTMLButtonElement>(`[data-filter-group="${group}"] [aria-pressed="true"]`)?.focus()
  }}>
    <DialogHeader><DialogTitle className="pr-6">Filter memories</DialogTitle><DialogDescription>Choose your filters, then show memories.</DialogDescription></DialogHeader>
    {(['person', 'year', 'dish'] as const).map(key => <div className="grid gap-3" key={key}>
      <p id={`filter-${key}`} className="text-base font-semibold">{groupNames[key]}</p>
      {key === 'dish' && options.dish.length > 4 && <div className="ember-search"><Search aria-hidden="true" />
        <Input aria-label="Find a dish" placeholder="Find a dish" value={dishSearch} onChange={event => setDishSearch(event.target.value)} /></div>}
      <div role="group" aria-labelledby={`filter-${key}`} data-filter-group={key} className="ember-pills">
        {['', ...(key === 'dish' ? dishes : options[key])].map(value => <Button key={value} type="button" variant="outline" aria-pressed={pending[key] === value}
          onClick={() => setPending({ ...pending, [key]: value })}>{value || everyone[key]}</Button>)}
      </div>
    </div>)}
    <p className="text-xs text-muted-foreground">{chosen.length ? `${chosen.length} ${chosen.length === 1 ? 'filter' : 'filters'} selected · ${chosen.join(', ')}` : 'No filters selected'}</p>
    <Button className="ember-start" onClick={() => onApply(pending)}>Show {total} {total === 1 ? 'memory' : 'memories'}</Button>
    <Button variant="outline" className="ember-start" onClick={() => setPending({ ...pending, person: '', year: '', dish: '' })}>Clear filters</Button>
  </DialogContent>
}

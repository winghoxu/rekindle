import { useState, type ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { Filters, Memory } from './memories'

export function AlbumFilters({ filters, memories, onApply, onCloseAutoFocus }: {
  filters: Filters; memories: Memory[]; onApply: (filters: Filters) => void;
  onCloseAutoFocus: ComponentProps<typeof DialogContent>['onCloseAutoFocus'];
}) {
  const [pending, setPending] = useState(filters)
  const options = {
    person: [...new Set(memories.map(memory => memory.person).filter(Boolean))].sort(),
    year: [...new Set(memories.map(memory => memory.date.slice(0, 4)).filter(Boolean))].sort().reverse(),
    dish: [...new Set(memories.map(memory => memory.dish).filter(Boolean))].sort(),
  }
  return <DialogContent className="ember-app ember-dialog" onCloseAutoFocus={onCloseAutoFocus}>
    <DialogHeader><DialogTitle>Filter memories</DialogTitle><DialogDescription>Choose your filters, then show memories.</DialogDescription></DialogHeader>
    <h2>Find your memory.</h2>
    {(['person', 'year', 'dish'] as const).map(key => <div className="grid gap-3" key={key}>
      <Label htmlFor={`filter-${key}`} className="capitalize">{key}</Label>
      <NativeSelect id={`filter-${key}`} value={pending[key]} onChange={event => setPending({ ...pending, [key]: event.target.value })}>
        <option value="">{{ person: 'Everyone', year: 'All years', dish: 'All dishes' }[key]}</option>
        {options[key].map(value => <option key={value}>{value}</option>)}
      </NativeSelect>
    </div>)}
    <Button onClick={() => onApply(pending)}>Show memories</Button>
    <Button variant="ghost" onClick={() => setPending({ ...pending, person: '', year: '', dish: '' })}>Clear filters</Button>
  </DialogContent>
}

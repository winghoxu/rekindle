import type { MouseEvent } from 'react'
import { FoodImage } from './FoodImage'
import type { Memory } from './memories'

export function MemoryRow({ memory, onOpen }: { memory: Memory; onOpen: (memory: Memory, event: MouseEvent<HTMLButtonElement>) => void }) {
  return <button className="ember-card ember-memory" onClick={event => onOpen(memory, event)}>
    <FoodImage memory={memory} />
    <span className="min-w-0 space-y-1"><span className="ember-title ember-ink">{memory.title}</span>
      <span className="block text-sm text-muted-foreground">{[memory.person, memory.dish].filter(Boolean).join(' · ')}</span>
      <span className="ember-mono block">{[memory.place, memory.date.slice(0, 4) || 'Date not added'].filter(Boolean).join(' · ')}</span>
      <span className="block text-xs text-muted-foreground">{memory.local ? 'Local draft' : 'Sample memory'}</span></span>
  </button>
}

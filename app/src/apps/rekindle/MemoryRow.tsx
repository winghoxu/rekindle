import type { MouseEvent } from 'react'
import { FoodImage } from './FoodImage'
import type { Memory } from './memories'

export function MemoryRow({ memory, onOpen }: { memory: Memory; onOpen: (memory: Memory, event: MouseEvent<HTMLButtonElement>) => void }) {
  return <button className="ember-memory group grid w-full grid-cols-[5rem_1fr] items-center gap-4 border-b py-5 text-left" onClick={event => onOpen(memory, event)}>
    <FoodImage memory={memory} />
    <span className="min-w-0 space-y-2"><span className="block text-lg font-bold leading-snug group-hover:text-primary">{memory.title}</span>
      <span className="block text-xs text-muted-foreground">{[memory.person, memory.place, memory.date.slice(0, 4) || 'Date not added'].filter(Boolean).join(' · ')}</span>
      <span className="block text-xs text-muted-foreground">{memory.local ? 'Local draft' : 'Sample memory'}</span>
      <span className="block text-sm font-bold text-primary">Open memory →</span></span>
  </button>
}

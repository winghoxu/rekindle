import type { MouseEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Globe } from './Globe'
import { MemoryRow } from './MemoryRow'
import { discover, locationOf, places, type Discovery } from './discovery'
import type { Memory } from './memories'

export function DiscoveryView({ memories, state, onChange, list, onSwitch, onOpen, longitude, onRotate }: {
  memories: Memory[]; state: Discovery; onChange: (state: Discovery) => void; list: boolean; onSwitch: () => void;
  onOpen: (memory: Memory, event: MouseEvent<HTMLButtonElement>) => void; longitude: number; onRotate: (value: number) => void;
}) {
  const { matches, visible, place } = discover(memories, state)
  const unplaced = matches.filter(memory => !locationOf(memory)).length
  const selectedPlace = places.find(item => item.id === place)
  return <section className="space-y-6">
    <h1>{list ? 'Find a little home.' : <>A world of<br />familiar flavours.</>}</h1>
    <Input aria-label="Search memories" placeholder="Find a place, dish or person" value={state.query} onChange={event => {
      const next = { ...state, query: event.target.value }
      onChange({ ...next, place: discover(memories, next).place })
    }} />
    <div className="ember-scope flex flex-wrap items-center justify-between gap-1 border-b">
      <Button variant="ghost" aria-pressed={state.collection === 'family'} onClick={() => onChange({ ...state, collection: 'family', place: '' })}>Your family</Button>
      <Button variant="ghost" aria-pressed={state.collection === 'explore'} onClick={() => onChange({ ...state, collection: 'explore', place: '' })}>Explore</Button>
      <Button variant="link" onClick={onSwitch}>{list ? 'Globe view' : 'List view'}</Button>
    </div>
    <p className="text-xs text-muted-foreground">{state.collection === 'explore' ? 'Explore · Sample memories only' : 'Your family · Samples and local drafts'}</p>
    {selectedPlace && <div className="flex flex-wrap items-center justify-between gap-2"><p>{selectedPlace.name}</p><Button variant="link" onClick={() => onChange({ ...state, place: '' })}>Show all places</Button></div>}
    {!visible.length ? <div className="space-y-4 py-8"><h2>No memories found</h2><p>Try another place, dish or person.</p><Button onClick={() => onChange({ ...state, query: '', place: '' })}>Clear search and filters</Button></div> : <>
      {!list && <Globe placeIds={matches.flatMap(memory => locationOf(memory)?.id ?? [])} selected={place} onSelect={value => onChange({ ...state, place: value })} onList={onSwitch} longitude={longitude} onRotate={onRotate} />}
      {!list && !!unplaced && <Button variant="link" className="whitespace-normal" onClick={() => { onChange({ ...state, place: '' }); onSwitch() }}>{unplaced} without a map location · Open list</Button>}
      <p role="status" className="text-xs text-muted-foreground">{visible.length} {visible.length === 1 ? 'memory' : 'memories'}</p>
      {visible.map(memory => <MemoryRow key={memory.id} memory={memory} onOpen={onOpen} />)}
    </>}
  </section>
}

import type { MouseEvent } from 'react'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Globe } from './Globe'
import { MemoryRow } from './MemoryRow'
import { discover, locationOf, places, type Discovery } from './discovery'
import type { Memory } from './memories'

type Open = (memory: Memory, event: MouseEvent<HTMLButtonElement>) => void
const count = (total: number) => `${total} ${total === 1 ? 'memory' : 'memories'}`

function Featured({ memory, onOpen }: { memory: Memory; onOpen: Open }) {
  return <button className="ember-card grid w-full gap-3 text-left" onClick={event => onOpen(memory, event)}>
    <span className="ember-title ember-ink">{memory.title}</span>
    {memory.quote && <span className="ember-cook ember-cook-ink">“{memory.quote}”</span>}
    <span className="flex flex-wrap justify-between gap-2"><span className="ember-mono">{[memory.place, memory.date.slice(0, 4)].filter(Boolean).join(' · ')}</span>
      <span className="text-sm text-muted-foreground">{memory.local ? 'Local draft' : 'Sample memory'}</span></span>
    <span className="font-semibold text-primary">Open memory →</span>
  </button>
}

export function DiscoveryView({ memories, state, onChange, list, onSwitch, onOpen, longitude, onRotate }: {
  memories: Memory[]; state: Discovery; onChange: (state: Discovery) => void; list: boolean; onSwitch: () => void;
  onOpen: Open; longitude: number; onRotate: (value: number) => void;
}) {
  const { matches, visible, place } = discover(memories, state)
  const unplaced = matches.filter(memory => !locationOf(memory)).length
  const selectedPlace = places.find(item => item.id === place)
  const collection = (value: Discovery['collection'], label: string) => <Button variant={list ? 'outline' : 'ghost'}
    aria-pressed={state.collection === value} onClick={() => onChange({ ...state, collection: value, place: '' })}>{label}</Button>
  return <section className="space-y-6">
    {list && <p className="ember-label">Your family table</p>}
    <h1 className={list ? undefined : 'ember-ink'}>{list ? 'Find a little home.' : <>A world of<br />familiar flavours.</>}</h1>
    <div className="ember-search"><Search aria-hidden="true" /><Input aria-label="Search memories" placeholder="Find a place, dish or person" value={state.query} onChange={event => {
      const next = { ...state, query: event.target.value }
      onChange({ ...next, place: discover(memories, next).place })
    }} /></div>
    {list ? <div className="ember-pills">{collection('family', 'Your family')}{collection('explore', 'Explore')}</div>
      : <div className="ember-scope flex flex-wrap items-center justify-between gap-2">{collection('family', 'Your family')}{collection('explore', 'Explore')}
        <Button variant="link" className="px-0" onClick={onSwitch}>List view</Button></div>}
    <p className="text-xs text-muted-foreground">{state.collection === 'explore' ? 'Explore · Sample memories only' : 'Your family · Samples and local drafts'}</p>
    {selectedPlace && <div className="flex flex-wrap items-center justify-between gap-2"><p>{selectedPlace.name}</p><Button variant="link" onClick={() => onChange({ ...state, place: '' })}>Show all places</Button></div>}
    {!visible.length ? <div className="space-y-4 py-8"><h2>No memories found</h2><p>Try another place, dish or person.</p><Button onClick={() => onChange({ ...state, query: '', place: '' })}>Clear search and filters</Button></div> : list ? <>
      <img src="/rekindle/plate.png" alt="" width="380" height="363" className="ember-art w-36" />
      <p role="status" className="text-xs text-muted-foreground">{count(visible.length)}</p>
      <div className="grid gap-4">{visible.map(memory => <MemoryRow key={memory.id} memory={memory} onOpen={onOpen} />)}</div>
      <Button variant="outline" className="w-full" onClick={onSwitch}>Back to globe</Button>
    </> : <>
      <Globe placeIds={matches.flatMap(memory => locationOf(memory)?.id ?? [])} selected={place} onSelect={value => onChange({ ...state, place: value })} onList={onSwitch} longitude={longitude} onRotate={onRotate} />
      <p className="text-center text-sm text-muted-foreground">{selectedPlace ? `${selectedPlace.name} · ` : ''}{count(visible.length)}</p>
      <Featured memory={visible[0]!} onOpen={onOpen} />
      {visible.length > 1 && <Button variant="link" className="px-0" onClick={onSwitch}>See all {visible.length} in the list</Button>}
      {!!unplaced && <Button variant="link" className="whitespace-normal px-0" onClick={() => { onChange({ ...state, place: '' }); onSwitch() }}>{unplaced} without a map location · Open list</Button>}
    </>}
  </section>
}

import { useRef, useState, type MouseEvent } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Album } from './Album'
import type { FilterGroup } from './format'
import { Dialog } from '@/components/ui/dialog'
import { VoiceDraft } from './VoiceDraft'
import { MemoryScreen } from './MemoryScreen'
import { EmberTabs } from './EmberTabs'
import { Welcome } from './Welcome'
import { MeView } from './MeView'
import { voiceStore } from './voice-store'
import { useMemories, saveVoiceEdit } from './useMemories'
import { emptyCapture, editCapture, type Capture } from './capture'
import { useDestination, type Destination } from './navigation'
import { Draft } from './Draft'
import { AlbumFilters } from './AlbumFilters'
import { DiscoveryView } from './DiscoveryView'
import { initialDiscovery } from './discovery'
import { emptyFilters, type Memory } from './memories'

function captureState(destination: Destination, selected: Memory | null, editing: Capture | null, capture: Capture) {
  const adding = destination.capture === 'new' || (destination.capture === 'edit' && !!(editing || selected?.local))
  const activeCapture = destination.capture === 'edit' ? editing ?? (selected?.local ? editCapture(selected) : emptyCapture) : capture
  return { adding, activeCapture }
}
const focusable = (target: HTMLElement | null) => target?.isConnected && !target.closest('[hidden]') ? target : null

export function App() {
  const opener = useRef<HTMLElement | null>(null)
  const memoryOpener = useRef<HTMLElement | null>(null)
  const { destination, navigate: go, close } = useDestination()
  const view = destination.view
  const history = useRef<(typeof view)[]>(view === 'welcome' ? [] : ['welcome'])
  const navigate = (next: typeof view) => { if (next === view) return; history.current.push(view); go({ view: next }) }
  const [voiceVersion, setVoiceVersion] = useState(0)
  const { memories, voices, setVoices, setDrafts, error } = useMemories()
  const [capture, setCapture] = useState<Capture>(emptyCapture)
  const [edits, setEdits] = useState<Record<string, Capture>>({})
  const editing = edits[destination.memory ?? ''] ?? null
  const setEditing = (value: Capture) => setEdits(previous => ({ ...previous, [destination.memory!]: value }))
  const [success, setSuccess] = useState('')
  const selected = memories.find(memory => memory.id === destination.memory) ?? null
  const voice = voices.find(memory => memory.id === destination.memory)
  const { adding, activeCapture } = captureState(destination, selected, editing, capture)
  const [filters, setFilters] = useState(emptyFilters)
  const [discovery, setDiscovery] = useState(initialDiscovery)
  const [longitude, setLongitude] = useState(100)
  const [filterGroup, setFilterGroup] = useState<FilterGroup | null>(null)
  const restoreFocus = (event: Event) => { event.preventDefault(); focusable(opener.current)?.focus() }
  const showSaved = (id: string) => { setSuccess(id); setVoiceVersion(value => value + 1); go({ view, memory: id }, true) }
  const openMemory = (memory: Memory, event: MouseEvent<HTMLButtonElement>) => { memoryOpener.current = event.currentTarget; setSuccess(''); go({ view, memory: memory.id }) }
  const remember = (event: MouseEvent<HTMLElement>) => { opener.current = event.currentTarget }
  return <div className="ember-app ember-frame space-y-8">
    <div hidden={!!selected} className="space-y-6">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <button onClick={() => navigate('welcome')} aria-label="Ember home" className="ember-brand flex min-h-12 items-center gap-2">Ember<img src="/rekindle/sun.png" alt="" width="120" height="107" className="w-10" /></button>
        {view === 'globe' && <span className="text-sm text-muted-foreground">Your family archive</span>}
        {view !== 'welcome' && <Button variant="link" className="ml-auto px-0" onClick={() => go({ view: history.current.pop() ?? 'welcome' })}><ArrowLeft />Back</Button>}
      </header>
      {view === 'welcome' ? <Welcome onAlbum={() => navigate('album')} onGlobe={() => navigate('globe')} /> : <>
        {view === 'album' && <Album memories={memories} filters={filters} setFilters={setFilters} openMemory={openMemory} openFilters={(group, event) => { remember(event); setFilterGroup(group) }} />}
        {(view === 'globe' || view === 'list') && <DiscoveryView memories={memories} state={discovery} onChange={setDiscovery} list={view === 'list'} onSwitch={() => navigate(view === 'globe' ? 'list' : 'globe')} onOpen={openMemory} longitude={longitude} onRotate={setLongitude} />}
        {view === 'me' && <MeView memories={memories} voices={voices} onAlbum={() => navigate('album')} />}
        <EmberTabs view={view} onNavigate={navigate} onRecord={event => { remember(event); go({ view, capture: 'voice' }) }} />
      </>}
    </div>
    {selected && <MemoryScreen key={selected.id} selected={selected} voice={voice} success={success} album={view === 'album'} active={!adding && destination.capture !== 'voice'} close={close}
      returnFocus={() => focusable(memoryOpener.current)?.focus()}
      onEdit={event => { remember(event); if (!editing) setEditing(editCapture(selected)); go({ ...destination, capture: 'edit' }) }} />}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <Dialog open={!!filterGroup} onOpenChange={() => setFilterGroup(null)}>{filterGroup && <AlbumFilters filters={filters} memories={memories} group={filterGroup}
      onApply={value => { setFilters(value); setFilterGroup(null) }} onCloseAutoFocus={restoreFocus} />}</Dialog>
    <Dialog open={adding} onOpenChange={close}>{adding && <Draft value={activeCapture}
      onChange={destination.capture === 'edit' ? setEditing : setCapture} memories={memories} onClose={close}
      onVoice={destination.capture === 'new' ? () => go({ view, capture: 'voice' }) : undefined}
      onCommit={voice ? saveVoiceEdit : undefined} onReload={voice ? voiceStore : undefined}
      onCloseAutoFocus={restoreFocus} onSave={(saved, memory) => {
        if (voice) setVoices(saved as typeof voices)
        else setDrafts(saved)
        setSuccess(memory.id); setCapture(emptyCapture); setEdits(previous => { const next = { ...previous }; delete next[memory.id]; return next })
        go({ view, memory: memory.id }, true)
      }} />}</Dialog>
    <Dialog open={destination.capture === 'voice'} onOpenChange={close}><VoiceDraft key={voiceVersion} onCloseAutoFocus={restoreFocus}
      onWrite={() => go({ view, capture: 'new' }, true)}
      onSave={(saved, id) => { setDrafts(saved); showSaved(id) }}
      onVoiceSave={(saved, id) => { setVoices(saved); showSaved(id) }} /></Dialog>
  </div>
}

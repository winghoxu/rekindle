import { useRef, useState, type MouseEvent } from 'react'
import { ArrowLeft, ArrowRight, Globe2, Plus, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Album } from './Album'
import { Dialog } from '@/components/ui/dialog'
import { VoiceDraft } from './VoiceDraft'
import { MemoryDetail } from './MemoryDetail'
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

export function App() {
  const opener = useRef<HTMLButtonElement | null>(null)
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
  const [filtering, setFiltering] = useState(false)
  const restoreFocus = (event: Event) => { event.preventDefault(); opener.current?.focus() }
  const showSaved = (id: string) => { setSuccess(id); setVoiceVersion(value => value + 1); go({ view, memory: id }, true) }
  const openMemory = (memory: Memory, event: MouseEvent<HTMLButtonElement>) => { opener.current = event.currentTarget; setSuccess(''); go({ view, memory: memory.id }) }
  return <div className="ember-app ember-frame space-y-8">
    <header className="flex flex-wrap items-center justify-between gap-2">
      <button onClick={() => navigate('welcome')} aria-label="Ember home" className="min-h-12 text-2xl font-bold text-primary">Ember</button>
      <span className="text-xs text-muted-foreground">Sample collection</span>
    </header>
    {view === 'welcome' ? <section className="ember-welcome space-y-6">
      <p className="text-xs text-muted-foreground">Memories that don’t go cold</p>
      <h1>Keep their <br />stories close.</h1>
      <p>Recipes, people and the places we call home.</p>
      <img src="/rekindle/dumplings-plated.png" alt="Dumplings on the red illustrated plate" width="1254" height="1254" className="mx-auto aspect-square w-full max-w-96 object-contain" />
      <Button className="w-full" onClick={() => navigate('globe')}>Explore the globe<ArrowRight /></Button>
      <Button variant="link" className="px-0" onClick={() => navigate('album')}>Open the family album</Button>
      <p className="text-xs text-muted-foreground">Sample stories. Your drafts stay on this device.</p>
    </section> : <>
      <Button variant="link" className="px-0" onClick={() => go({ view: history.current.pop() ?? 'welcome' })}><ArrowLeft />Back</Button>
      {view === 'album' ? <Album memories={memories} filters={filters} setFilters={setFilters} openMemory={openMemory} openFilters={event => { opener.current = event.currentTarget; setFiltering(true) }} /> : <DiscoveryView memories={memories} state={discovery} onChange={setDiscovery} list={view === 'list'} onSwitch={() => navigate(view === 'globe' ? 'list' : 'globe')} onOpen={openMemory} longitude={longitude} onRotate={setLongitude} />}
      <nav aria-label="Ember navigation" className="ember-tabs">
        <Button variant="ghost" aria-current={view === 'globe' || view === 'list' ? 'page' : undefined} onClick={() => navigate('globe')}><Globe2 />Globe</Button>
        <Button variant="ghost" aria-current={view === 'album' ? 'page' : undefined} onClick={() => navigate('album')}><Users />Family</Button>
        <Button variant="ghost" onClick={event => { opener.current = event.currentTarget; go({ view, capture: 'new' }) }}><Plus />Add a memory</Button>
      </nav>
    </>}
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <Dialog open={selected !== null && !adding} onOpenChange={close}>
      {selected && <MemoryDetail selected={selected} voice={voice} success={success} album={view === 'album'} close={close} restoreFocus={restoreFocus}
        onEdit={() => { if (!editing) setEditing(editCapture(selected)); go({ ...destination, capture: 'edit' }) }} />}
    </Dialog>
    <Dialog open={filtering} onOpenChange={setFiltering}>{filtering && <AlbumFilters filters={filters} memories={memories} onApply={value => { setFilters(value); setFiltering(false) }} onCloseAutoFocus={restoreFocus} />}</Dialog>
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
      onSave={(saved, id) => { setDrafts(saved); showSaved(id) }}
      onVoiceSave={(saved, id) => { setVoices(saved); showSaved(id) }} /></Dialog>
  </div>
}

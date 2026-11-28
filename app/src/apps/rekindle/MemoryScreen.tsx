import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FoodImage } from './FoodImage'
import { VoiceCard } from './VoiceCard'
import type { Memory } from './memories'
import type { VoiceMemory } from './voice-store'

type Props = {
  selected: Memory; voice?: VoiceMemory; success: string; album: boolean; active: boolean
  onEdit: (event: MouseEvent<HTMLButtonElement>) => void; close: () => void; returnFocus: () => void
}

const where = (memory: Memory) => [memory.place || memory.person, memory.date.slice(0, 4)].filter(Boolean).join(' · ')

export function MemoryScreen({ selected, voice, success, album, active, onEdit, close, returnFocus }: Props) {
  const title = useRef<HTMLHeadingElement>(null)
  const steps = useRef<HTMLElement>(null)
  const [cooking, setCooking] = useState(false)
  const back = useRef(returnFocus)
  useEffect(() => { back.current = returnFocus })
  useEffect(() => { title.current?.focus(); return () => back.current() }, [selected.id])
  useEffect(() => {
    if (!active) return
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') close() }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [active, close])
  const story = selected.story && selected.story !== (voice?.audio ? voice.story : undefined) ? selected.story : ''
  return <article aria-labelledby="memory-title" className="space-y-6">
    <Button variant="link" className="px-0" aria-label={album ? 'Back to album' : 'Back to memories'} onClick={close}><ArrowLeft />Back</Button>
    <p className="ember-label">{where(selected) || 'Family memory'}</p>
    <h1 id="memory-title" ref={title} tabIndex={-1}>{selected.title}</h1>
    <p className="ember-mono">{[selected.person, selected.date || 'Date not added'].filter(Boolean).join(' · ')} · {selected.local ? 'Local draft' : 'Sample memory'}</p>
    {success === selected.id && <p role="status">Saved on this device</p>}
    <div className="mx-auto max-w-56"><FoodImage memory={selected} /></div>
    {selected.quote && <p className="ember-cook">“{selected.quote}”</p>}
    <VoiceCard memory={selected} voice={voice} />
    {story && <blockquote>“{story}”</blockquote>}
    {(selected.time || selected.serves) && <p className="ember-mono flex justify-between gap-4"><span>{selected.time}</span><span>{selected.serves}</span></p>}
    {!!selected.recipe.length && <>
      <Button className="ember-start" aria-expanded={cooking} onClick={() => {
        setCooking(true); requestAnimationFrame(() => steps.current?.scrollIntoView?.({ block: 'start' }))
      }}>Cook this memory</Button>
      <section ref={steps} hidden={!cooking} aria-labelledby="memory-steps" className="scroll-mt-6">
        <h2 id="memory-steps">At the table · {selected.dish || 'the recipe'}</h2>
        <ol>{selected.recipe.map((step, index) => <li key={index} className="ember-step">
          <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><span>{step}</span></li>)}</ol>
      </section></>}
    {!voice?.audio && <p className="text-xs text-muted-foreground">{selected.local ? 'No audio recording is included.' : 'Sample memory. The recording plays only for memories saved with a voice.'}</p>}
    {selected.local && <Button variant="outline" className="ember-start" onClick={onEdit}>Edit memory</Button>}
  </article>
}

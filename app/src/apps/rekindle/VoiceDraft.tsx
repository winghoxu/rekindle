import { useState, type ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Recorder } from './Recorder'
import { AudioPlayback } from './AudioPlayback'
import { TranscriptReview } from './TranscriptReview'
import { useProcessing } from './useProcessing'
import { voiceStore, type VoiceMemory } from './voice-store'
import type { Recording } from './audio'
import { suggestedTitle } from './capture'
import { STORAGE_KEY, memorySchema, type Memory } from './memories'

export function VoiceDraft({ onSave, onVoiceSave, onWrite, onCloseAutoFocus }: {
  onSave: (drafts: Memory[], id: string) => void; onVoiceSave: (drafts: VoiceMemory[], id: string) => void; onWrite: () => void
  onCloseAutoFocus: ComponentProps<typeof DialogContent>['onCloseAutoFocus']
}) {
  const words = useProcessing()
  const [recording, setRecording] = useState<Recording>()
  const [active, setActive] = useState(false)
  const [saving, setSaving] = useState(false)
  const [mode, setMode] = useState<'record' | 'review'>('record')
  const [details, setDetails] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  return <DialogContent className="ember-app ember-dialog" onCloseAutoFocus={onCloseAutoFocus}>
    <DialogHeader className="gap-3"><p className="ember-label">{mode === 'record' ? 'New memory' : 'Review · 2 of 3'}</p>
      <DialogTitle className="pr-6">{mode === 'record' ? 'Keep their voice.' : 'A recipe, in their words.'}</DialogTitle>
      <DialogDescription>Their voice, your words, a place at the table. Saved only on this device; no sync or backup.</DialogDescription></DialogHeader>
    <form className="grid gap-8" onChange={event => { const form = new FormData(event.currentTarget); setDetails(Object.fromEntries(['title', 'person', 'date', 'dish', 'place', 'recipe'].map(key => [key, String(form.get(key))]))) }} onSubmit={async event => {
      event.preventDefault()
      if (active || words.busy || saving) return
      const data = new FormData(event.currentTarget)
      const value = (name: string) => String(data.get(name)).trim()
      const memory: Memory = { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), id: crypto.randomUUID(), title: value('title') || suggestedTitle(words.story) || 'Voice memory', person: value('person'),
        date: value('date'), dish: value('dish'), place: value('place'), story: value('story'),
        recipe: value('recipe').split('\n').filter(Boolean), local: true }
      if (!memory.story && !recording) {
        setError('Add a story or recording before saving.'); return
      }
      if (recording || words.translation) {
        setSaving(true)
        try {
          const saved = await voiceStore({ ...memory, audio: recording?.blob, mime: recording?.blob.type, duration: recording?.duration,
            translation: words.translation, revision: words.revision, translatedRevision: words.translatedRevision })
          onVoiceSave(saved, memory.id)
        } catch { setError('This browser could not save your memory. Keep this form open. Download the audio and copy your words before you leave.') }
        finally { setSaving(false) }
        return
      }
      let saved: Memory[]
      try {
        const latest = memorySchema.array().parse(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'))
        saved = [...latest, memory]
        localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
      }
      catch { setError('This browser could not save your draft. Keep this form open and copy your words before you leave.'); return }
      onSave(saved, memory.id)
    }}>
      {mode === 'record' && <>
        <img src="/rekindle/home.png" alt="A hand-drawn house" width="100" height="162" className="ember-art w-20" />
        <p className="flex items-center justify-between gap-3"><span className="text-muted-foreground">Speaking in</span><span className="font-semibold text-primary">Cantonese</span></p>
        <Recorder onActive={setActive} onRecording={value => { setRecording(value); words.reset(); setMode('review') }} />
        <p className="ember-cook">What did your family cook together?</p>
        <Button type="button" variant="outline" disabled={active} className="ember-start" onClick={onWrite}>Write the story instead</Button></>}
      {recording && <section className="ember-card grid gap-3"><h3>Listen once more.</h3><AudioPlayback blob={recording.blob} duration={recording.duration} />
        <p className="text-xs leading-relaxed text-muted-foreground">Your recording is sent to Cloudflare to turn it into text. Saved memories stay on this device.</p>
        <Button type="button" variant={words.story ? 'outline' : 'default'} disabled={active || !!words.busy} onClick={() => void words.process('transcribe', recording)}>Turn into text</Button>
        <Button type="button" variant="ghost" disabled={active || !!words.busy} onClick={() => setMode('record')}>Record another take</Button></section>}
      <TranscriptReview words={words} />
      <div className="grid gap-4 border-t pt-6"><h3>Keep the little details.</h3>
      <div className="grid gap-2"><Label htmlFor="draft-title">Memory title</Label><Input id="draft-title" name="title" defaultValue={details.title} maxLength={100} placeholder="Sunday in Grandma’s kitchen" /></div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2"><Label htmlFor="draft-person">Person</Label><Input id="draft-person" name="person" defaultValue={details.person} maxLength={60} /></div>
        <div className="grid gap-2"><Label htmlFor="draft-date">Date</Label><Input id="draft-date" name="date" defaultValue={details.date} type="date" min="1000-01-01" max="9999-12-31" /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2"><Label htmlFor="draft-dish">Dish</Label><Input id="draft-dish" name="dish" defaultValue={details.dish} maxLength={60} /></div>
        <div className="grid gap-2"><Label htmlFor="draft-place">Place (optional)</Label><Input id="draft-place" name="place" defaultValue={details.place} maxLength={80} /></div>
      </div>
      <div className="grid gap-2"><Label htmlFor="draft-recipe">Recipe steps (optional, one per line)</Label><Textarea id="draft-recipe" name="recipe" defaultValue={details.recipe} maxLength={6000} /></div>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">Machine translation can be wrong. Check names and amounts with the speaker. Saved in this browser only. Clearing browser data removes memories. A different device or link has its own album.</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {error && <Button type="button" variant="outline" onClick={async () => {
        try { await navigator.clipboard.writeText(`${words.story}\n\n${words.translation}`); setError('Words copied. Keep the audio download too.') }
        catch { setError('Copy is unavailable. Select and copy the words in the story field.') }
      }}>Copy words</Button>}
      <Button type="submit" disabled={active || !!words.busy || saving} variant={mode === 'record' || (recording && !words.story) ? 'outline' : 'default'} className="ember-start">{saving ? 'Saving…' : 'Save on this device'}</Button>
    </form>
  </DialogContent>
}

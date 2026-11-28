import { useState, type ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { CaptureConflictError, editCapture, saveCapture, suggestedTitle, type Capture } from './capture'
import { readDrafts, type Memory } from './memories'

type Props = {
  value: Capture; onChange: (value: Capture) => void; memories: Memory[]
  onSave: (drafts: Memory[], memory: Memory) => void
  onVoice?: () => void
  onCommit?: (capture: Capture) => Promise<{ memories: Memory[]; memory: Memory }>
  onReload?: () => Promise<Memory[]>
  onClose: () => void
  onCloseAutoFocus: ComponentProps<typeof DialogContent>['onCloseAutoFocus']
}
export function Draft({ value, onChange, memories, onSave, onClose, onCloseAutoFocus, onCommit, onReload, onVoice }: Props) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState('')
  const [conflict, setConflict] = useState(false)
  async function useLatest() {
    const latest = onReload ? await onReload().then(memories => ({ memories, error: '' })).catch(() => ({ memories: [], error: 'Saved memories could not be read.' })) : readDrafts()
    const memory = latest.memories.find(item => item.id === value.original?.id && item.local)
    if (latest.error || !memory) {
      setError(latest.error || 'This memory was removed. Your words are still here. Copy them before leaving.')
      return
    }
    onChange(editCapture(memory)); setError(''); setCopied(''); setConflict(false)
  }
  function update(key: keyof Capture, text: string) {
    onChange({ ...value, [key]: text, ...(key === 'title' ? { customTitle: true } : {}),
      ...(key === 'story' && !value.customTitle ? { title: suggestedTitle(text) } : {}) })
  }
  return <DialogContent showCloseButton={false} className="ember-app ember-dialog" onCloseAutoFocus={onCloseAutoFocus}>
    <div className="flex justify-end"><Button variant="ghost" className="min-h-11" onClick={onClose}>{value.original ? 'Cancel' : 'Close'}</Button></div>
    <DialogHeader><DialogTitle className="font-bold text-3xl text-primary">{value.original ? 'Edit memory' : 'Keep a memory.'}</DialogTitle>
      <DialogDescription>Saved on this device only. Start with the words you want to keep.</DialogDescription></DialogHeader>
    {onVoice && <Button variant="outline" onClick={onVoice}>Record or upload a voice</Button>}
    <form className="grid gap-6" noValidate onSubmit={async event => {
      event.preventDefault()
      setSaving(true)
      try { const saved = onCommit ? await onCommit(value) : saveCapture(value); onSave(saved.memories, saved.memory) }
      catch (reason) { setError((reason as Error).message); setConflict(reason instanceof CaptureConflictError) }
      finally { setSaving(false) }
    }}>
      <div className="grid gap-2"><Label htmlFor="draft-story">Your story</Label><Textarea id="draft-story" name="story" className="min-h-40" autoFocus value={value.story} onChange={event => update('story', event.target.value)} aria-describedby="story-limit" required />
        <p id="story-limit" className="text-xs text-muted-foreground">1–4000 characters. You can add details later.</p></div>
      <details open={value.original ? true : undefined} className="space-y-4">
        <summary className="min-h-11 cursor-pointer py-3 text-sm">{value.original ? 'Details · optional' : 'Add details · optional'}</summary>
        <div className="grid gap-4">
          <div className="grid gap-2"><Label htmlFor="draft-title">Title</Label><Input id="draft-title" name="title" maxLength={100} value={value.title} onChange={event => update('title', event.target.value)} /><p className="text-xs text-muted-foreground">Suggested from your story. You can change it.</p></div>
          {(['person', 'dish'] as const).map(key => <div key={key} className="grid gap-2"><Label htmlFor={`draft-${key}`}>{key === 'person' ? 'Person' : 'Dish'}</Label>
            <Input id={`draft-${key}`} name={key} maxLength={60} value={value[key]} onChange={event => update(key, event.target.value)} />
            <div role="group" aria-label={`Existing ${key === 'person' ? 'people' : 'dishes'}`} className="flex flex-wrap gap-2">{[...new Set(memories.map(memory => memory[key].trim()).filter(Boolean))].sort().map(option => <Button key={option} type="button" variant="outline" className="min-h-11 rounded-full" onClick={() => update(key, option)}>{option}</Button>)}</div>
          </div>)}
          <div className="grid gap-2"><Label htmlFor="draft-date">When did it happen?</Label><Input id="draft-date" name="date" type="date" min="1000-01-01" max="9999-12-31" value={value.date} onChange={event => update('date', event.target.value)} /><p className="text-xs text-muted-foreground">Leave blank if you do not know.</p></div>
          <div className="grid gap-2"><Label htmlFor="draft-place">Place</Label><Input id="draft-place" name="place" maxLength={80} value={value.place} onChange={event => update('place', event.target.value)} /></div>
          <div className="grid gap-2"><Label htmlFor="draft-recipe">Recipe steps (one per line)</Label><Textarea id="draft-recipe" name="recipe" maxLength={6000} value={value.recipe} onChange={event => update('recipe', event.target.value)} /></div>
        </div>
      </details>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={saving} className="min-h-11 rounded-full">{error ? 'Try saving again' : value.original ? 'Save changes' : 'Save memory'}</Button>
      {error && <Button type="button" variant="outline" className="min-h-11 rounded-full" onClick={async () => {
        try { await navigator.clipboard.writeText([value.story, value.title, value.person, value.dish, value.date, value.place, value.recipe].filter(Boolean).join('\n\n')); setCopied('Story and details copied.') }
        catch { setCopied('Copy is not available. Select and copy your words in the form.') }
      }}>Copy story</Button>}
      {conflict && <Button type="button" variant="outline" className="min-h-11 rounded-full" onClick={useLatest}>Use latest saved version</Button>}
      {copied && <p role="status" className="text-sm text-muted-foreground">{copied}</p>}
    </form>
  </DialogContent>
}

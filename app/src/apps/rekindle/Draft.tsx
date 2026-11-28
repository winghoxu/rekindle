import { useState, type ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { STORAGE_KEY, memorySchema, type Memory } from './memories'

export function Draft({ onSave, onCloseAutoFocus }: { onSave: (drafts: Memory[]) => void; onCloseAutoFocus: ComponentProps<typeof DialogContent>['onCloseAutoFocus'] }) {
  const [error, setError] = useState('')
  const [today] = useState(() => new Date().toISOString().slice(0, 10))
  return <DialogContent className="max-h-[90dvh] overflow-y-auto" onCloseAutoFocus={onCloseAutoFocus}>
    <DialogHeader><DialogTitle>Add a memory</DialogTitle>
      <DialogDescription>A text draft, stored only in this browser. It will not sync or be shared.</DialogDescription></DialogHeader>
    <form className="grid gap-4" onSubmit={event => {
      event.preventDefault()
      const data = new FormData(event.currentTarget)
      const value = (name: string) => String(data.get(name)).trim()
      const memory: Memory = { id: crypto.randomUUID(), title: value('title'), person: value('person'),
        date: value('date'), dish: value('dish'), place: value('place'), story: value('story'),
        recipe: value('recipe').split('\n').filter(Boolean), local: true }
      if (!memory.title || !memory.person || !memory.dish || !memory.story) {
        setError('Add a title, person, dish and story before saving.'); return
      }
      let saved: Memory[]
      try {
        const latest = memorySchema.array().parse(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'))
        saved = [...latest, memory]
        localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
      }
      catch { setError('This browser could not save your draft. Keep this form open and copy your words before you leave.'); return }
      onSave(saved)
    }}>
      <div className="grid gap-2"><Label htmlFor="draft-title">Memory title</Label><Input id="draft-title" name="title" required maxLength={100} placeholder="Sunday in Grandma’s kitchen" /></div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2"><Label htmlFor="draft-person">Person</Label><Input id="draft-person" name="person" required maxLength={60} /></div>
        <div className="grid gap-2"><Label htmlFor="draft-date">Date</Label><Input id="draft-date" name="date" type="date" required defaultValue={today} min="1000-01-01" max="9999-12-31" /></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2"><Label htmlFor="draft-dish">Dish</Label><Input id="draft-dish" name="dish" required maxLength={60} /></div>
        <div className="grid gap-2"><Label htmlFor="draft-place">Place (optional)</Label><Input id="draft-place" name="place" maxLength={80} /></div>
      </div>
      <div className="grid gap-2"><Label htmlFor="draft-story">Your story</Label><Textarea id="draft-story" name="story" required maxLength={4000} /></div>
      <div className="grid gap-2"><Label htmlFor="draft-recipe">Recipe steps (optional, one per line)</Label><Textarea id="draft-recipe" name="recipe" maxLength={6000} /></div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="rounded-full">Save on this device</Button>
    </form>
  </DialogContent>
}

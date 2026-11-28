import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AudioPlayback } from './AudioPlayback'
import { FoodImage } from './FoodImage'
import type { Memory } from './memories'
import type { VoiceMemory } from './voice-store'

export function MemoryDetail({ selected, voice, success, album, onEdit, close, restoreFocus }: {
  selected: Memory; voice?: VoiceMemory; success: string; album: boolean; onEdit: () => void; close: () => void
  restoreFocus: ComponentProps<typeof DialogContent>['onCloseAutoFocus']
}) {
  return <DialogContent className="ember-app ember-dialog" onCloseAutoFocus={restoreFocus}>
        <DialogHeader><DialogTitle className="pr-6">{selected.title}</DialogTitle><DialogDescription>{[selected.person, selected.place, selected.date || 'Date not added'].filter(Boolean).join(' · ')} · {selected.local ? 'Local draft' : 'Sample memory'}</DialogDescription></DialogHeader>
        <FoodImage memory={selected} />
        {success === selected.id && <p role="status">Saved on this device</p>}
        {voice?.audio && <AudioPlayback blob={voice.audio} />}
        {selected.story && <blockquote>“{selected.story}”</blockquote>}
        {!!selected.recipe.length && <><h2>At the table · {selected.dish}</h2><ol className="list-decimal space-y-3 pl-5">{selected.recipe.map((step, index) => <li key={index}>{step}</li>)}</ol></>}
        {voice?.translation && <section className="space-y-3"><h2>English · Machine translation</h2>
          {voice.revision !== voice.translatedRevision && <p role="status">This translation is from an earlier version. Check it with the speaker.</p>}
          <p lang="en" className="whitespace-pre-wrap">{voice.translation}</p></section>}
        {!voice?.audio && <p className="text-xs text-muted-foreground">No audio recording is included.</p>}
        {selected.local && <Button onClick={onEdit}>Edit memory</Button>}
        <Button variant="outline" onClick={close}>{album ? 'Back to album' : 'Back to memories'}</Button>
      </DialogContent>
}

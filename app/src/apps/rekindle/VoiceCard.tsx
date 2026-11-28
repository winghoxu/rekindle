import { AudioPlayback } from './AudioPlayback'
import type { Memory } from './memories'
import type { VoiceMemory } from './voice-store'

/** The Figma voice card: a player only for a saved recording, and the original and English words as captions. */
export function VoiceCard({ memory, voice }: { memory: Memory; voice?: VoiceMemory }) {
  const original = memory.original ?? (voice?.audio ? voice.story : '')
  const translation = voice?.translation || memory.translation
  if (!voice?.audio && !original && !translation) return null
  const machine = !!voice?.translation
  return <section aria-label="Voice and captions" className="ember-card grid gap-3">
    {voice?.audio && <AudioPlayback blob={voice.audio} duration={voice.duration} />}
    {original && <p lang="zh-Hant" className="ember-zh whitespace-pre-wrap">{original}</p>}
    {machine && voice.revision !== voice.translatedRevision && <p role="status">This translation is from an earlier version. Check it with the speaker.</p>}
    {translation && <p lang="en" className="ember-en whitespace-pre-wrap">{translation}</p>}
    <p className="ember-label ember-label-muted">{[memory.person, 'from Cantonese', machine ? 'Machine translation' : 'captions on'].filter(Boolean).join(' · ')}</p>
  </section>
}

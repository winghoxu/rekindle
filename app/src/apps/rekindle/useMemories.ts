import { useEffect, useState } from 'react'
import { readDrafts, samples, STORAGE_KEY } from './memories'
import { voiceStore, type VoiceMemory } from './voice-store'
import { validateCapture, type Capture } from './capture'

export function useMemories() {
  const [stored] = useState(readDrafts)
  const [drafts, setDrafts] = useState(stored.memories)
  const [voices, setVoices] = useState<VoiceMemory[]>([])
  const [voiceError, setVoiceError] = useState('')
  useEffect(() => {
    let mounted = true
    if (typeof indexedDB !== 'undefined') void voiceStore().then(records => { if (mounted) setVoices(records) })
      .catch(() => { if (mounted) setVoiceError('Saved voice memories could not be read. Try reopening this page.') })
    function refresh(event: StorageEvent) {
      if (event.key === STORAGE_KEY || event.key === null) {
        const latest = readDrafts()
        if (!latest.error) setDrafts(latest.memories)
      }
    }
    window.addEventListener('storage', refresh)
    return () => { mounted = false; window.removeEventListener('storage', refresh) }
  }, [])
  return { memories: [...samples, ...drafts, ...voices], voices, setVoices, setDrafts, error: stored.error || voiceError }
}
export async function saveVoiceEdit(capture: Capture) {
  const original = capture.original as VoiceMemory
  const details = validateCapture(capture, !!original.audio)
  const memory: VoiceMemory = { ...original, ...details, revision: original.revision + Number(details.story !== original.story) }
  const memories = await voiceStore(memory, original)
  return { memories, memory }
}

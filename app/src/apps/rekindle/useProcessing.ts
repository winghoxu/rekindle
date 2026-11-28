import { useEffect, useRef, useState } from 'react'
import { audioBase64, type Recording } from './audio'

export function useProcessing() {
  const [story, setStory] = useState('')
  const [revision, setRevision] = useState(0)
  const currentRevision = useRef(0)
  const [translation, setTranslation] = useState('')
  const [translatedRevision, setTranslatedRevision] = useState(-1)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const pending = useRef<AbortController | null>(null)
  useEffect(() => () => pending.current?.abort(), [])
  const edit = (text: string) => { currentRevision.current++; setRevision(currentRevision.current); setStory(text) }
  const reset = () => { edit(''); setTranslation(''); setTranslatedRevision(-1); setError('') }
  const cancel = () => { pending.current?.abort(); pending.current = null; setBusy(''); setError('Processing cancelled. Your words and recording are still here.') }
  async function process(kind: 'transcribe' | 'translate', recording?: Recording) {
    if (pending.current) return
    const controller = new AbortController()
    pending.current = controller
    const sourceRevision = currentRevision.current
    setBusy(kind); setError('')
    const timer = setTimeout(() => controller.abort(), 65_000)
    try {
      const body = kind === 'transcribe' && recording ? { audio: await audioBase64(recording.blob), mime: recording.blob.type, duration: recording.duration }
        : { text: story, revision: sourceRevision }
      if (controller.signal.aborted) return
      const response = await fetch(`/apps/rekindle/api/${kind}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal })
      const data: { text?: string; error?: string; revision?: number } = await response.json()
      if (pending.current !== controller || controller.signal.aborted) return
      if (!response.ok || typeof data.text !== 'string' || !data.text.trim()) throw new Error(data.error || 'No words were returned. Try again.')
      if (currentRevision.current !== sourceRevision) { setError('Your words changed. Try again with the current version.'); return }
      if (kind === 'transcribe') edit(data.text)
      else if (data.revision === sourceRevision) { setTranslation(data.text); setTranslatedRevision(sourceRevision) }
      else throw new Error('Your words changed. Translate the current version again.')
    } catch (problem) {
      if (pending.current === controller) setError(controller.signal.aborted ? 'Processing timed out. Your original is still here. Try again.' : problem instanceof Error ? problem.message : 'Processing failed. Try again.')
    } finally {
      clearTimeout(timer)
      if (pending.current === controller) { pending.current = null; setBusy('') }
    }
  }
  return { story, edit, reset, revision, translation, translatedRevision, busy, error, cancel, process }
}

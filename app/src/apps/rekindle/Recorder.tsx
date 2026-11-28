import { useEffect, useRef, useState } from 'react'
import { Mic, Square, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { clock } from './format'
import { AUDIO_LIMIT, audioTypes, checkAudio, readAudio, type Recording } from './audio'

export function Recorder({ onRecording, onActive }: { onRecording: (recording: Recording) => void; onActive: (active: boolean) => void }) {
  const [state, setState] = useState<'ready' | 'permission' | 'recording' | 'file'>('ready')
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState('')
  const recorder = useRef<MediaRecorder | null>(null)
  const alive = useRef(true)
  const attempt = useRef(0)
  const permissionPending = useRef(false)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  const stop = () => {
    clearInterval(timer.current)
    const current = recorder.current
    if (current && current.state !== 'inactive') current.stop()
    current?.stream.getTracks().forEach(track => track.stop())
  }
  const cancelAttempt = () => { attempt.current++; permissionPending.current = false }
  useEffect(() => {
    alive.current = true
    const interrupt = () => {
      if (!document.hidden) return
      if (permissionPending.current) {
        cancelAttempt(); setState('ready'); onActive(false)
        setError('Microphone access was cancelled when this page went into the background. Tap Start recording to try again.')
      } else if (recorder.current?.state === 'recording') {
        stop(); setError('Recording stopped when this page went into the background. Review the captured audio.')
      }
    }
    document.addEventListener('visibilitychange', interrupt)
    return () => { alive.current = false; cancelAttempt(); stop(); onActive(false); document.removeEventListener('visibilitychange', interrupt) }
  }, [onActive])
  async function start() {
    setError(''); setState('permission'); onActive(true); permissionPending.current = true
    const currentAttempt = ++attempt.current
    let stream: MediaStream | undefined
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw new Error('unavailable')
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!alive.current || currentAttempt !== attempt.current) { stream.getTracks().forEach(track => track.stop()); return }
      permissionPending.current = false
      const mimeType = audioTypes.find(type => MediaRecorder.isTypeSupported(type))
      const capture = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      recorder.current = capture
      const chunks: Blob[] = []
      let size = 0
      const started = Date.now()
      capture.ondataavailable = event => {
        if (size + event.data.size <= AUDIO_LIMIT) { chunks.push(event.data); size += event.data.size }
        else { setError('The size limit was reached. Review the captured audio.'); stop() }
      }
      capture.onerror = () => { setError('Recording was interrupted. Review the captured audio or upload a file.'); stop() }
      capture.onstop = () => {
        capture.stream.getTracks().forEach(track => track.stop())
        clearInterval(timer.current)
        if (!alive.current) return
        setState('ready'); onActive(false)
        const blob = new Blob(chunks, { type: capture.mimeType || chunks[0]?.type })
        const duration = Math.min(120, (Date.now() - started) / 1000)
        try { checkAudio(blob, duration); onRecording({ blob, duration }) }
        catch { setError('No usable audio was captured. Try again, upload audio, or type the story.') }
      }
      capture.start(250); setState('recording'); setSeconds(0)
      timer.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - started) / 1000)
        setSeconds(Math.min(120, elapsed))
        if (elapsed >= 120) stop()
      }, 250)
    } catch {
      stream?.getTracks().forEach(track => track.stop())
      if (alive.current && currentAttempt === attempt.current) { permissionPending.current = false; setState('ready'); onActive(false); setError('The microphone is unavailable. Allow access in your browser, upload audio, or type the story.') }
    }
  }
  const busy = state !== 'ready'
  return <section className="grid gap-4" aria-label="Record a Cantonese story">
    <div className="ember-card grid gap-3">
      <div className="ember-wave"><span aria-hidden="true" className="ember-play"><Mic /></span>
        <span aria-hidden="true" className="ember-bars">{Array.from({ length: 14 }, (_, index) => <i key={index} data-on={state === 'recording' && index < Math.ceil(seconds / 120 * 14) ? '' : undefined} />)}</span>
        <span className="ember-mono tabular-nums">{clock(seconds)} / 2:00</span></div>
      <p role="status" className="text-sm text-muted-foreground">{state === 'recording' ? `Recording · ${clock(seconds)} / 2:00` : state === 'permission' ? 'Waiting for microphone access…' : state === 'file' ? 'Checking audio…' : 'Cantonese · Up to 2 minutes. Tap to record, or upload a voice note.'}</p>
    </div>
    {state === 'recording' ? <Button type="button" className="ember-start" onClick={stop}><Square />Stop recording</Button>
      : <Button type="button" disabled={busy} className="ember-start" onClick={() => void start()}><Mic />Start recording</Button>}
    {state === 'permission' && <Button type="button" variant="ghost" onClick={() => { cancelAttempt(); setState('ready'); onActive(false) }}>Cancel microphone request</Button>}
    <div className="grid gap-2"><Label htmlFor="voice-file" className="min-h-11"><Upload className="size-4" />Or choose an audio file</Label>
      <Input id="voice-file" type="file" accept="audio/webm,audio/mp4,audio/x-m4a,.m4a,audio/mpeg,audio/wav,audio/ogg" disabled={busy} className="min-h-11" onChange={async event => {
        const file = event.target.files?.[0]; event.target.value = ''; if (!file) return
        setState('file'); onActive(true); setError('')
        try { const audio = await readAudio(file); if (alive.current) onRecording(audio) }
        catch (problem) { if (alive.current) setError(problem instanceof Error ? problem.message : 'This audio could not be read.') }
        finally { if (alive.current) { setState('ready'); onActive(false) } }
      }} /></div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </section>
}

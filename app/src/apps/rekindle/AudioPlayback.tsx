import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { clock } from './format'

const BARS = 14

export function AudioPlayback({ blob, duration }: { blob: Blob; duration?: number }) {
  const audio = useRef<HTMLAudioElement>(null)
  const download = useRef<HTMLAnchorElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [length, setLength] = useState(duration ?? 0)
  useEffect(() => {
    const next = URL.createObjectURL(blob)
    audio.current!.src = next
    download.current!.href = next
    return () => URL.revokeObjectURL(next)
  }, [blob])
  async function toggle() {
    const element = audio.current!
    if (!element.paused) { element.pause(); return }
    try { await element.play() } catch { setPlaying(false) }
  }
  const extension = blob.type.includes('mp4') ? 'm4a' : blob.type.split('/')[1]?.split(';')[0] ?? 'audio'
  const played = length ? Math.round((time / length) * BARS) : 0
  return <div className="grid min-w-0 gap-2">
    <div className="ember-wave">
      <Button type="button" className="ember-play" aria-label={playing ? 'Pause recording' : 'Play recording'} onClick={() => void toggle()}>
        {playing ? <Pause aria-hidden="true" className="fill-current" /> : <Play aria-hidden="true" className="fill-current" />}</Button>
      <span aria-hidden="true" className="ember-bars">{Array.from({ length: BARS }, (_, index) => <i key={index} data-on={index < played ? '' : undefined} />)}</span>
      <span className="ember-mono tabular-nums">{clock(time)} / {clock(length)}</span>
    </div>
    <audio preload="metadata" ref={audio} aria-label="Original voice recording" className="hidden"
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
      onTimeUpdate={event => setTime(event.currentTarget.currentTime)}
      onLoadedMetadata={event => { if (Number.isFinite(event.currentTarget.duration)) setLength(event.currentTarget.duration) }} />
    <Button variant="link" asChild className="min-h-11 justify-start px-0"><a ref={download} download={`ember-memory.${extension}`}>Download original audio</a></Button>
  </div>
}

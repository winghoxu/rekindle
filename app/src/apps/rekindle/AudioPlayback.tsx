import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'

export function AudioPlayback({ blob }: { blob: Blob }) {
  const audio = useRef<HTMLAudioElement>(null)
  const download = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    const next = URL.createObjectURL(blob)
    audio.current!.src = next
    download.current!.href = next
    return () => URL.revokeObjectURL(next)
  }, [blob])
  const extension = blob.type.includes('mp4') ? 'm4a' : blob.type.split('/')[1]?.split(';')[0] ?? 'audio'
  return <div className="grid min-w-0 gap-2">
    <audio controls preload="metadata" ref={audio} className="w-full" aria-label="Original voice recording" />
    <Button variant="link" asChild className="min-h-11 justify-start px-0"><a ref={download} download={`ember-memory.${extension}`}>Download original audio</a></Button>
  </div>
}

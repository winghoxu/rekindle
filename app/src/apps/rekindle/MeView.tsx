import { Button } from '@/components/ui/button'
import type { Memory } from './memories'
import type { VoiceMemory } from './voice-store'

/** Device-only summary: the app has no account, so this screen must not suggest one. */
export function MeView({ memories, voices, onAlbum }: { memories: Memory[]; voices: VoiceMemory[]; onAlbum: () => void }) {
  const rows = [['Your memories', memories.filter(memory => memory.local).length], ['With a voice recording', voices.filter(voice => voice.audio).length]] as const
  return <section className="space-y-6">
    <p className="ember-label">Me</p>
    <h1>On this device.</h1>
    <img src="/rekindle/home.png" alt="" width="100" height="162" className="ember-art w-16" />
    <p>Memories you save stay in this browser. There is no account, sync or backup.</p>
    <dl className="grid gap-3">{rows.map(([label, value]) => <div key={label} className="flex items-center justify-between gap-4 border-b pb-3">
      <dt>{label}</dt><dd className="font-semibold">{value}</dd></div>)}</dl>
    <Button variant="outline" className="ember-start" onClick={onAlbum}>See your memories</Button>
    <p className="text-xs text-muted-foreground">Clearing browser data removes them. A different device or link has its own album.</p>
  </section>
}

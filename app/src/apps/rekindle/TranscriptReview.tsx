import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { useProcessing } from './useProcessing'

export function TranscriptReview({ words }: { words: ReturnType<typeof useProcessing> }) {
  return <section className="grid gap-4" aria-label="Review words">
    <div className="grid gap-2"><Label htmlFor="draft-story">Your story</Label>
      <p className="text-sm text-muted-foreground">Review the Cantonese words. Correct names and amounts before translating.</p>
      <Textarea id="draft-story" name="story" value={words.story} onChange={event => words.edit(event.target.value)} maxLength={4000} rows={5} className="text-base leading-relaxed" lang="zh-Hant" placeholder="寫低你想記住嘅故事…" /></div>
    <p className="text-xs leading-relaxed text-muted-foreground">Translate sends these words to Cloudflare. Machine results can be wrong. Check them with the speaker.</p>
    <Button type="button" variant="outline" className="min-h-11 rounded-full" disabled={!words.story.trim() || !!words.busy} onClick={() => void words.process('translate')}>{words.translation ? 'Update English translation' : 'Translate to English'}</Button>
    {words.translation && <div className="space-y-3 border-l-2 border-primary pl-4"><h3 className="text-sm font-semibold">English · Machine translation</h3>
      {words.revision !== words.translatedRevision && <p role="status" className="text-sm text-destructive">Your words changed. Update this translation before relying on it.</p>}
      <p lang="en" className="whitespace-pre-wrap break-words leading-relaxed">{words.translation}</p></div>}
    {words.busy && <div className="flex flex-wrap items-center justify-between gap-2"><p role="status" className="text-sm">{words.busy === 'transcribe' ? 'Turning the recording into text…' : 'Translating into English…'}</p><Button type="button" variant="ghost" onClick={words.cancel}>Cancel processing</Button></div>}
    {words.error && <p role="alert" className="text-sm text-destructive">{words.error}</p>}
  </section>
}

import type { MouseEvent } from 'react'
import { Globe2, Mic, NotebookText, User, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { View } from './navigation'

const tabs = [
  { view: 'globe', label: 'Globe', Icon: Globe2 },
  { view: 'album', label: 'Family', Icon: Users },
  { view: 'list', label: 'Memories', Icon: NotebookText },
  { view: 'me', label: 'Me', Icon: User },
] as const

export function EmberTabs({ view, onNavigate, onRecord }: {
  view: View; onNavigate: (view: View) => void; onRecord: (event: MouseEvent<HTMLButtonElement>) => void
}) {
  const tab = ({ view: target, label, Icon }: typeof tabs[number]) => <Button key={target} variant="ghost"
    aria-current={view === target ? 'page' : undefined} onClick={() => onNavigate(target)}><Icon aria-hidden="true" />{label}</Button>
  return <nav aria-label="Ember navigation" className="ember-tabs">
    {tabs.slice(0, 2).map(tab)}
    <Button variant="ghost" className="ember-record" aria-label="Record a memory" onClick={onRecord}><Mic aria-hidden="true" /></Button>
    {tabs.slice(2).map(tab)}
  </nav>
}

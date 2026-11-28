import { memorySchema, STORAGE_KEY, type Memory } from './memories'

export class CaptureConflictError extends Error {}

export type Capture = {
  story: string; title: string; customTitle: boolean; person: string; dish: string
  date: string; place: string; recipe: string; original?: Memory
}
export const emptyCapture: Capture = { story: '', title: '', customTitle: false, person: '', dish: '', date: '', place: '', recipe: '' }
export function suggestedTitle(story: string) {
  const line = story.split('\n').map(part => part.trim()).find(Boolean) ?? ''
  return line.length > 60 ? `${line.slice(0, 60)}…` : line
}
export function editCapture(memory: Memory): Capture {
  return { ...memory, recipe: memory.recipe.join('\n'), customTitle: true, original: memory }
}
export function validateCapture(capture: Capture, allowEmptyStory = false): Memory {
  const story = capture.story.trim()
  if ((!story && !allowEmptyStory) || story.length > 4000) throw new Error('Write a story from 1 to 4000 characters before saving.')
  if (capture.title.length > 100 || capture.person.length > 60 || capture.dish.length > 60 || capture.place.length > 80 || capture.recipe.length > 6000) {
    throw new Error('Shorten the details to fit the field limits before saving.')
  }
  if (capture.date && !/^\d{4}-\d{2}-\d{2}$/.test(capture.date)) throw new Error('Use a full event date, or leave it blank.')
  return captureMemory(capture, story)
}
function captureMemory(capture: Capture, story: string): Memory {
  const original = capture.original
  const now = new Date().toISOString()
  return { ...original, id: original?.id ?? crypto.randomUUID(), title: capture.title.trim() || suggestedTitle(story),
    person: capture.person.trim(), dish: capture.dish.trim(), date: capture.date, place: capture.place.trim(), story,
    recipe: capture.recipe.trim().split('\n').map(line => line.trim()).filter(Boolean), local: true,
    ...(original ? {} : { createdAt: now }), updatedAt: now }
}
export function saveCapture(capture: Capture): { memories: Memory[]; memory: Memory } {
  const memory = validateCapture(capture)
  let latest: Memory[]
  try { latest = memorySchema.array().parse(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')) }
  catch { throw new Error('Saved memories could not be read. Your words are still here. Try again, or copy them before leaving.') }
  const original = capture.original
  if (original && (!original.local || JSON.stringify(latest.find(memory => memory.id === original.id)) !== JSON.stringify(memorySchema.parse(original)))) {
    throw new CaptureConflictError('This memory changed or was removed in another tab. Copy your words before you use the latest saved version. This replaces the form. If the memory was removed, keep your copy.')
  }
  const memories = original ? latest.map(item => item.id === original.id ? memory : item) : [...latest, memory]
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(memories)) }
  catch { throw new Error('Your memory could not be saved. Your words are still here. Try again, or copy them before leaving.') }
  return { memories, memory }
}

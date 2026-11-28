// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { editCapture, emptyCapture, saveCapture, suggestedTitle } from './capture'
import { emptyFilters, filterMemories, readDrafts, samples, STORAGE_KEY, type Memory } from './memories'

const undated: Memory = { id: 'undated', title: 'A quiet lunch', story: 'We shared a bowl.', person: '', dish: '', date: '', place: '', recipe: [], local: true }
const partial: Memory = { ...undated, id: 'partial', person: 'Aunt June', createdAt: '2026-11-01T00:00:00Z' }
beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())
it('creates from one story with a title and no invented details or event date', () => {
  const result = saveCapture({ ...emptyCapture, story: '  \n A warm lunch.\nAt home.  ' })
  expect(result.memory).toMatchObject({ story: 'A warm lunch.\nAt home.', title: 'A warm lunch.', date: '', person: '', dish: '', place: '', recipe: [], local: true })
  expect(result.memory.createdAt).toBeTruthy()
  expect(readDrafts().memories).toEqual(result.memories)
  expect(suggestedTitle(`\n ${'x'.repeat(70)}\nsecond`)).toBe(`${'x'.repeat(60)}…`)
  expect(suggestedTitle('  \n ')).toBe('')
})
it('rejects invalid stories and oversized details without writing', () => {
  for (const story of ['  ', 'x'.repeat(4001)]) expect(() => saveCapture({ ...emptyCapture, story })).toThrow('1 to 4000')
  for (const [key, count] of [['title', 101], ['person', 61], ['dish', 61], ['place', 81], ['recipe', 6001]] as const) {
    expect(() => saveCapture({ ...emptyCapture, story: 'Lunch', [key]: 'x'.repeat(count) })).toThrow('field limits')
  }
  expect(() => saveCapture({ ...emptyCapture, story: 'Lunch', date: 'not a date' })).toThrow('event date')
  expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
})
it('keeps legacy records and merges a new record saved in another tab', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([undated, partial, samples[0]]))
  const saved = saveCapture({ ...emptyCapture, title: 'Custom title', story: 'A new lunch', recipe: ' Boil water\n\nAdd rice ', date: '2001-02-03' })
  expect(saved.memories.slice(0, 3)).toEqual([undated, partial, samples[0]])
  expect(saved.memory).toMatchObject({ title: 'Custom title', recipe: ['Boil water', 'Add rice'], date: '2001-02-03' })
})
it('sorts unknown dates first by saved date, keeps legacy ties stable, and omits unknown years', () => {
  const another = { ...undated, id: 'another' }
  expect(filterMemories([samples[0]!, undated, partial, another], emptyFilters).map(memory => memory.id)).toEqual(['partial', 'undated', 'another', 'first'])
  expect(filterMemories([undated, samples[0]!, partial], emptyFilters).map(memory => memory.id)).toEqual(['partial', 'undated', 'first'])
  expect(filterMemories([undated, partial], { ...emptyFilters, year: '2026' })).toEqual([])
  expect(filterMemories(samples, { ...emptyFilters, person: 'Dad', year: '2023', dish: 'Eggs', search: 'hong kong' }).map(memory => memory.id)).toEqual(['eggs'])
  expect(filterMemories(samples, { ...emptyFilters, person: 'Dad', dish: 'Soup', year: '2023' })).toEqual([])
  expect(filterMemories(samples, emptyFilters).map(memory => memory.date)).toEqual(samples.map(memory => memory.date))
})
it('edits the same ID and preserves every other record and legacy metadata', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([undated, partial]))
  const saved = saveCapture({ ...editCapture(undated), date: '1990-05-06', dish: 'Soup' })
  expect(saved.memories).toHaveLength(2)
  expect(saved.memories[1]).toEqual(partial)
  expect(saved.memory).toMatchObject({ id: undated.id, date: '1990-05-06', dish: 'Soup' })
  expect(saved.memory.createdAt).toBeUndefined()
  expect(filterMemories(saved.memories, { ...emptyFilters, year: '1990' })).toEqual([saved.memory])
})
it('rejects removed, changed, and sample edits without overwriting data', () => {
  for (const latest of [[], [{ ...undated, story: 'Changed elsewhere' }]]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(latest))
    expect(() => saveCapture({ ...editCapture(undated), story: 'My pending text' })).toThrow('changed or was removed')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual(latest)
  }
  expect(() => saveCapture(editCapture(samples[0]!))).toThrow('changed or was removed')
})
it('keeps prior data intact when writes fail and refuses malformed or denied reads', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([undated]))
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota') })
  expect(() => saveCapture({ ...emptyCapture, story: 'A lunch' })).toThrow('could not be saved')
  expect(() => saveCapture({ ...editCapture(undated), story: 'New words' })).toThrow('could not be saved')
  expect(readDrafts().memories).toEqual([undated])
  vi.restoreAllMocks()
  localStorage.setItem(STORAGE_KEY, '{}')
  expect(readDrafts().error).toContain('could not be read')
  expect(() => saveCapture({ ...emptyCapture, story: 'A lunch' })).toThrow('could not be read')
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('denied') })
  expect(readDrafts().error).toContain('could not be read')
  expect(() => saveCapture({ ...emptyCapture, story: 'A lunch' })).toThrow('could not be read')
})

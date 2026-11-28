// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from './App'
import { samples } from './memories'
import type { VoiceMemory } from './voice-store'
const store = vi.hoisted(() => ({ read: vi.fn(), active: false }))
vi.mock('./voice-store', () => ({ voiceStore: store.read }))
vi.mock('./Recorder', () => ({ Recorder: ({ onRecording, onActive }: { onRecording: (value: object) => void; onActive: (active: boolean) => void }) => <>
  <button type="button" onClick={() => onRecording({ blob: new Blob(['sound'], { type: 'audio/mp4' }), duration: 4 })}>Capture fixture</button>
  <button type="button" onClick={() => onActive(true)}>Busy capture</button></> }))
const memory: VoiceMemory = { ...samples[0]!, id: 'voice', title: 'A voice memory', local: true, audio: new Blob(['voice'], { type: 'audio/mp4' }), duration: 41, translation: 'Remember this.', revision: 1, translatedRevision: 1 }
beforeEach(() => {
  localStorage.clear(); window.history.replaceState(null, '', '/'); store.read.mockReset().mockResolvedValue([])
  vi.stubGlobal('indexedDB', {})
  vi.stubGlobal('URL', class extends URL { static createObjectURL() { return 'blob:test' }; static revokeObjectURL() {} })
})
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals() })
async function album() {
  window.history.replaceState(null, '', '/?view=welcome'); render(<App />); fireEvent.click(screen.getByRole('button', { name: 'Start your personal journey' })); await act(async () => {})
}
function add() { fireEvent.click(screen.getByRole('button', { name: 'Record a memory' })) }
function field(name: string, value: string) { fireEvent.change(screen.getByLabelText(name), { target: { value } }) }
function metadata() { field('Memory title', 'A voice memory'); field('Person', 'Mum'); field('Dish', 'Rice') }
function save() { fireEvent.submit(screen.getByLabelText('Memory title').closest('form')!) }
it('loads a saved voice and translation, keeps stale output labelled and handles read failure', async () => {
  store.read.mockResolvedValue([{ ...memory, translatedRevision: 0 }, { ...memory, id: 'untimed', title: 'Untimed voice', duration: undefined }]); await album()
  expect(screen.getAllByText(/^Listen ·/).map(item => item.textContent)).toEqual(['Listen · 0:41', 'Listen · 0:00'])
  fireEvent.click(screen.getByRole('button', { name: 'Me' }))
  expect(screen.getByText('With a voice recording').nextElementSibling?.textContent).toBe('2')
  fireEvent.click(screen.getByRole('button', { name: 'Family' }))
  fireEvent.click(screen.getByRole('button', { name: /A voice memory/ }))
  expect(screen.getByLabelText('Original voice recording')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Play recording' })).toBeTruthy()
  expect(screen.getByText('Remember this.')).toBeTruthy()
  expect(screen.getByText(/earlier version/)).toBeTruthy()
  cleanup(); store.read.mockRejectedValue(new Error('blocked')); await album()
  expect(screen.getByRole('alert').textContent).toContain('could not be read')
})
it('saves original-only audio atomically and reopens it without invented words', async () => {
  await album(); add(); fireEvent.click(screen.getByRole('button', { name: 'Capture fixture' })); metadata()
  store.read.mockImplementation(async (record: VoiceMemory) => [record])
  await act(async () => save())
  expect(store.read).toHaveBeenLastCalledWith(expect.objectContaining({ story: '', audio: expect.any(Blob), translation: '' }))
  expect(screen.getByRole('article').textContent).toContain('A voice memory')
  expect(screen.getByLabelText('Original voice recording')).toBeTruthy()
})
it('transcribes then translates reviewed words, allows a new take and cancels processing', async () => {
  const fetcher = vi.fn().mockResolvedValueOnce(Response.json({ text: '加鹽' })).mockResolvedValueOnce(Response.json({ text: 'Add salt.', revision: 2 }))
  vi.stubGlobal('fetch', fetcher); await album(); add()
  fireEvent.click(screen.getByRole('button', { name: 'Capture fixture' }))
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Turn into text' })))
  await waitFor(() => expect((screen.getByLabelText('Your story') as HTMLTextAreaElement).value).toBe('加鹽'))
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Translate to English' })))
  expect(screen.getByText('Add salt.')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Record another take' }))
  fireEvent.click(screen.getByRole('button', { name: 'Capture fixture' }))
  expect((screen.getByLabelText('Your story') as HTMLTextAreaElement).value).toBe('')
  fetcher.mockImplementation((_url: string, init: RequestInit) => new Promise((_, reject) => init.signal!.addEventListener('abort', () => reject(new Error('abort')))))
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Turn into text' })))
  expect(screen.getByText('Turning the recording into text…')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Cancel processing' }))
  expect(screen.getByRole('alert').textContent).toContain('cancelled')
})
it('retains audio and text on quota failure, offers copy fallback, and prevents capture-time saving', async () => {
  await album(); add(); fireEvent.click(screen.getByRole('button', { name: 'Busy capture' })); metadata(); save()
  expect(screen.getByRole('dialog')).toBeTruthy()
  cleanup(); await album(); add(); fireEvent.click(screen.getByRole('button', { name: 'Capture fixture' })); metadata(); field('Your story', '阿嫲')
  store.read.mockRejectedValue(new Error('quota')); await act(async () => save())
  expect(screen.getByRole('alert').textContent).toContain('could not save your memory')
  expect(screen.getByRole('link', { name: 'Download original audio' })).toBeTruthy()
  vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } })
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Copy words' })))
  expect(screen.getByRole('alert').textContent).toContain('Select and copy')
  vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } })
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Copy words' })))
  expect(screen.getByRole('alert').textContent).toContain('Words copied')
})
it('saves translated typed words without audio and shows current English', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ text: 'Hello', revision: 1 })))
  await album(); add(); metadata(); field('Your story', '你好')
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Translate to English' })))
  store.read.mockImplementation(async (record: VoiceMemory) => [record]); await act(async () => save())
  expect(screen.getByText('Hello')).toBeTruthy(); expect(screen.queryByLabelText('Original voice recording')).toBeNull()
})
it('ignores database reads that settle after the album closes', async () => {
  let finish!: (records: VoiceMemory[]) => void
  store.read.mockImplementation(() => new Promise(resolve => { finish = resolve }))
  const first = render(<App />); first.unmount(); await act(async () => finish([memory]))
  let fail!: (reason: Error) => void
  store.read.mockImplementation(() => new Promise((_, reject) => { fail = reject }))
  const second = render(<App />); second.unmount(); await act(async () => fail(new Error('closed')))
})

it('preserves audio through local edits, marks translation stale and keeps it out of Explore', async () => {
  store.read.mockResolvedValue([memory]); await album()
  fireEvent.click(screen.getByRole('button', { name: /A voice memory/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Edit memory' }))
  field('Your story', 'Updated words'); field('Place', 'Hong Kong')
  store.read.mockImplementation(async (record?: VoiceMemory) => record ? [record] : [memory])
  await act(async () => fireEvent.submit(screen.getByLabelText('Your story').closest('form')!))
  expect(store.read).toHaveBeenCalledWith(expect.objectContaining({ audio: memory.audio, story: 'Updated words', revision: 2 }), memory)
  expect(screen.getByLabelText('Original voice recording')).toBeTruthy()
  expect(screen.getByText(/earlier version/)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Back to album' }))
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ type: 'FeatureCollection', features: [] })))
  fireEvent.click(screen.getByRole('button', { name: 'Globe' }))
  fireEvent.click(screen.getByRole('button', { name: 'List view' }))
  expect(screen.getByRole('button', { name: /A voice memory/ })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Explore' }))
  expect(screen.queryByRole('button', { name: /A voice memory/ })).toBeNull()
})
it('keeps unfinished voice words and the recording after closing and reopening capture', async () => {
  await album(); add(); fireEvent.click(screen.getByRole('button', { name: 'Capture fixture' })); field('Your story', 'Keep my voice')
  fireEvent.click(screen.getByRole('button', { name: 'Close' })); add()
  expect((screen.getByLabelText('Your story') as HTMLTextAreaElement).value).toBe('Keep my voice')
  expect(screen.getByLabelText('Original voice recording')).toBeTruthy()
})

it('allows story-only saving from voice review, suggests its title, and retains words on storage errors', async () => {
  await album(); add(); save()
  expect(screen.getByRole('alert').textContent).toContain('Add a story or recording')
  field('Your story', 'A written voice story')
  const fail = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full') })
  save(); expect(screen.getByRole('alert').textContent).toContain('could not save your draft')
  fail.mockRestore(); save()
  expect(screen.getByRole('article').textContent).toContain('Saved on this device')
  fireEvent.keyDown(screen.getByRole('article'), { key: 'Escape' })
  expect(screen.getByRole('button', { name: /A written voice story/ })).toBeTruthy()
  add(); field('Your story', 'Another written story'); save()
  expect(screen.getByRole('article').textContent).toContain('Another written story')
})
it('provides an honest title for audio with no transcript and can edit its optional details', async () => {
  await album(); add(); fireEvent.click(screen.getByRole('button', { name: 'Capture fixture' }))
  store.read.mockImplementation(async (record: VoiceMemory) => [record]); await act(async () => save())
  expect(screen.getByRole('article').textContent).toContain('Saved on this device')
  expect(screen.getByLabelText('Original voice recording')).toBeTruthy()
  expect(new URLSearchParams(window.location.search).get('capture')).toBeNull()
  expect(screen.getByRole('article').querySelector('blockquote')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Edit memory' }))
  field('When did it happen?', '2000-02-03')
  await act(async () => fireEvent.submit(screen.getByLabelText('Your story').closest('form')!))
  expect(screen.getByRole('article').textContent).toContain('2000-02-03')
  expect(screen.getByLabelText('Original voice recording')).toBeTruthy()
})
it('recovers a conflicting voice edit only after an explicit latest-version request', async () => {
  const { CaptureConflictError } = await import('./capture')
  store.read.mockResolvedValue([memory]); await album()
  fireEvent.click(screen.getByRole('button', { name: /A voice memory/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Edit memory' })); field('Your story', 'My pending words')
  store.read.mockRejectedValue(new CaptureConflictError('Changed in another tab'))
  await act(async () => fireEvent.submit(screen.getByLabelText('Your story').closest('form')!))
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Use latest saved version' })))
  expect(screen.getByRole('alert').textContent).toContain('could not be read')
  store.read.mockResolvedValue([{ ...memory, story: 'Latest voice words' }])
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Use latest saved version' })))
  expect((screen.getByLabelText('Your story') as HTMLTextAreaElement).value).toBe('Latest voice words')
  expect(screen.queryByRole('alert')).toBeNull()
})

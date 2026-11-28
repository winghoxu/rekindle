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
const memory: VoiceMemory = { ...samples[0]!, id: 'voice', title: 'A voice memory', local: true, audio: new Blob(['voice'], { type: 'audio/mp4' }), translation: 'Remember this.', revision: 1, translatedRevision: 1 }
beforeEach(() => {
  localStorage.clear(); store.read.mockReset().mockResolvedValue([])
  vi.stubGlobal('indexedDB', {})
  vi.stubGlobal('URL', class extends URL { static createObjectURL() { return 'blob:test' }; static revokeObjectURL() {} })
})
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals() })
async function album() {
  render(<App />); fireEvent.click(screen.getByRole('button', { name: 'Open the family album' })); await act(async () => {})
}
function add() { fireEvent.click(screen.getByRole('button', { name: 'Add a memory' })) }
function field(name: string, value: string) { fireEvent.change(screen.getByLabelText(name), { target: { value } }) }
function metadata() { field('Memory title', 'A voice memory'); field('Person', 'Mum'); field('Dish', 'Rice') }
function save() { fireEvent.submit(screen.getByLabelText('Memory title').closest('form')!) }
it('loads a saved voice and translation, keeps stale output labelled and handles read failure', async () => {
  store.read.mockResolvedValue([{ ...memory, translatedRevision: 0 }]); await album()
  fireEvent.click(screen.getByRole('button', { name: /A voice memory/ }))
  expect(screen.getByLabelText('Original voice recording')).toBeTruthy()
  expect(screen.getByText('Remember this.')).toBeTruthy()
  expect(screen.getByText(/earlier version/)).toBeTruthy()
  cleanup(); store.read.mockRejectedValue(new Error('blocked')); await album()
  expect(screen.getByRole('alert').textContent).toContain('could not be read')
})
it('saves original-only audio atomically and reopens it without invented words', async () => {
  await album(); add(); fireEvent.click(screen.getByRole('button', { name: 'Capture fixture' })); metadata()
  store.read.mockImplementation(async (record: VoiceMemory) => [record])
  await act(async () => save())
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(store.read).toHaveBeenLastCalledWith(expect.objectContaining({ story: '', audio: expect.any(Blob), translation: '' }))
  fireEvent.click(screen.getByRole('button', { name: /A voice memory/ }))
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
  await album(); add(); fireEvent.click(screen.getByRole('button', { name: 'Write the story instead' })); metadata(); field('Your story', '你好')
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Translate to English' })))
  store.read.mockImplementation(async (record: VoiceMemory) => [record]); await act(async () => save())
  fireEvent.click(screen.getByRole('button', { name: /A voice memory/ }))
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

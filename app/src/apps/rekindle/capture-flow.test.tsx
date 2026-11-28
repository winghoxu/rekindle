// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { App } from './App'
import { samples, STORAGE_KEY } from './memories'

beforeEach(() => { localStorage.clear(); window.history.replaceState(null, '', '/'); vi.spyOn(window, 'scrollTo').mockImplementation(() => {}) })
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals() })
function album() {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Start your personal journey' }))
}
function change(label: string, value: string) { fireEvent.change(screen.getByLabelText(label), { target: { value } }) }
function write() {
  fireEvent.click(screen.getByRole('button', { name: 'Record a memory' }))
  fireEvent.click(screen.getByRole('button', { name: 'Write the story instead' }))
}
function draft(story = 'A warm lunch.') {
  write()
  change('Your story', story)
}
function save() { fireEvent.submit(screen.getByLabelText('Your story').closest('form')!) }
async function close(label = 'Back to album') {
  fireEvent.click(screen.getByRole('button', { name: label }))
  await vi.waitFor(() => expect(screen.queryByRole(label === 'Close' ? 'dialog' : 'article')).toBeNull())
}
it('suggests titles, keeps custom titles, and offers existing and new optional values', () => {
  album(); draft('First line\nSecond line')
  expect((screen.getByLabelText('Title') as HTMLInputElement).value).toBe('First line')
  fireEvent.click(screen.getByText('Add details · optional'))
  change('Title', 'My title'); change('Your story', 'Changed story')
  fireEvent.click(within(screen.getByRole('group', { name: 'Existing people' })).getByRole('button', { name: 'Mei' }))
  fireEvent.click(within(screen.getByRole('group', { name: 'Existing dishes' })).getByRole('button', { name: 'Soup' }))
  expect(screen.getByLabelText('Your story')).toBeTruthy()
  change('Person', 'Aunt June'); save()
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)[0]).toMatchObject({ title: 'My title', person: 'Aunt June', dish: 'Soup' })
})
it('retains words through Close, Back, Explore and a new save clears capture', async () => {
  album(); draft('Keep these words')
  await close('Close')
  fireEvent.click(screen.getByRole('button', { name: 'Globe' }))
  fireEvent.click(screen.getByRole('button', { name: 'Family' }))
  write()
  expect((screen.getByLabelText('Your story') as HTMLTextAreaElement).value).toBe('Keep these words')
  await act(async () => { window.history.back() })
  await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  write(); save(); await close()
  write()
  expect((screen.getByLabelText('Your story') as HTMLTextAreaElement).value).toBe('')
})
it('validates stories, keeps fields after failure, copies recovery details and retries', async () => {
  album(); draft('   '); save()
  expect(screen.getByRole('alert').textContent).toContain('1 to 4000')
  change('Your story', 'x'.repeat(4001)); save()
  expect(screen.getByRole('alert').textContent).toContain('1 to 4000')
  change('Your story', 'Keep this lunch')
  const fail = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota') })
  save()
  expect(screen.getByRole('alert').textContent).toContain('could not be saved')
  expect(screen.queryByText('Saved on this device')).toBeNull()
  const copy = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: copy } })
  fireEvent.click(screen.getByRole('button', { name: 'Copy story' }))
  await screen.findByText('Story and details copied.')
  expect(copy).toHaveBeenCalledWith(expect.stringContaining('Keep this lunch'))
  copy.mockRejectedValue(new Error('denied'))
  fireEvent.click(screen.getByRole('button', { name: 'Copy story' }))
  await screen.findByText('Copy is not available. Select and copy your words in the form.')
  fail.mockRestore(); fireEvent.click(screen.getByRole('button', { name: 'Try saving again' }))
  expect(screen.getByRole('article').textContent).toContain('Local draft')
})
it('does not overwrite concurrent edits and keeps unfinished edits through Cancel', async () => {
  album(); draft(); save()
  fireEvent.click(screen.getByRole('button', { name: 'Edit memory' })); change('Your story', 'My pending words')
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
  await screen.findByRole('button', { name: 'Edit memory' })
  fireEvent.click(screen.getByRole('button', { name: 'Edit memory' }))
  expect((screen.getByLabelText('Your story') as HTMLTextAreaElement).value).toBe('My pending words')
  const newer = JSON.parse(localStorage.getItem(STORAGE_KEY)!); newer[0].story = 'Changed in another tab'
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newer)); save()
  expect(screen.getByRole('alert').textContent).toContain('changed or was removed')
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)[0].story).toBe('Changed in another tab')
  expect((screen.getByLabelText('Your story') as HTMLTextAreaElement).value).toBe('My pending words')
})
it('reads legacy drafts and undated groups, and updates from storage events', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([{ ...samples[0], id: 'legacy', title: 'Legacy lunch', date: '', person: '', dish: '', local: true }]))
  album()
  expect(screen.getByRole('region', { name: 'Undated memories' }).textContent).toContain('Legacy lunch')
  expect(within(screen.getByRole('button', { name: /Legacy lunch/ })).getByRole('img').getAttribute('src')).toBe('/rekindle/plate.png')
  const saved = [{ ...samples[1], id: 'other-tab', title: 'Other tab', local: true }]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
  fireEvent(window, new StorageEvent('storage', { key: STORAGE_KEY }))
  expect(screen.getByRole('button', { name: /Other tab/ })).toBeTruthy()
  draft(); save()
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toHaveLength(2)
})
it('reports unreadable storage while keeping capture available', () => {
  localStorage.setItem(STORAGE_KEY, '{}'); album()
  expect(screen.getByRole('alert').textContent).toContain('Saved drafts could not be read')
  fireEvent(window, new StorageEvent('storage', { key: STORAGE_KEY }))
  fireEvent(window, new StorageEvent('storage', { key: 'other' }))
  fireEvent(window, new StorageEvent('storage', { key: null }))
  draft(); save()
  expect(within(screen.getByRole('dialog')).getByRole('alert').textContent).toContain('could not be read')
})
it('keeps entry usable when storage is unavailable and honors an explicit welcome', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('denied') })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('denied') })
  album()
  expect(screen.getByRole('button', { name: 'Record a memory' })).toBeTruthy()
  cleanup(); window.history.replaceState(null, '', '/?view=welcome'); render(<App />)
  expect(screen.getByRole('button', { name: 'Start your personal journey' })).toBeTruthy()
})

it('returns to the first welcome with browser Back after entering the album', async () => {
  album()
  await act(async () => { window.history.back() })
  await screen.findByRole('button', { name: 'Start your personal journey' })
})

it('dismisses capture and details with Escape and retains the unfinished story', async () => {
  album(); draft('Words kept after Escape')
  fireEvent.keyDown(screen.getByLabelText('Your story'), { key: 'Escape' })
  await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  write()
  expect((screen.getByLabelText('Your story') as HTMLTextAreaElement).value).toBe('Words kept after Escape')
  save()
  await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  fireEvent.keyDown(screen.getByRole('article'), { key: 'Escape' })
  await vi.waitFor(() => expect(screen.queryByRole('article')).toBeNull())
})
it('opens direct capture and local edit links without requiring the welcome', async () => {
  window.history.replaceState(null, '', '/?capture=new'); render(<App />)
  expect(screen.getByRole('heading', { name: 'Keep a memory.' })).toBeTruthy()
  change('Your story', 'Direct link story'); save()
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!)[0]
  cleanup(); window.history.replaceState(null, '', `/?view=welcome&capture=edit&memory=${saved.id}`); render(<App />)
  expect((screen.getByLabelText('Your story') as HTMLTextAreaElement).value).toBe('Direct link story')
  change('Your story', 'Edited from a link'); save()
  await vi.waitFor(() => expect(screen.queryByLabelText('Your story')).toBeNull())
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)[0].story).toBe('Edited from a link')
})
it('does not expose editing for a sample link and ignores invalid capture values', () => {
  window.history.replaceState(null, '', '/?view=welcome&memory=eggs&capture=edit'); render(<App />)
  expect(screen.getByRole('article').textContent).toContain('Sunday tomato eggs')
  expect(screen.queryByLabelText('Your story')).toBeNull()
  cleanup(); window.history.replaceState(null, '', '/?view=album&capture=invalid'); render(<App />)
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByRole('button', { name: 'Record a memory' })).toBeTruthy()
})

it('keeps pending edits after a storage event removes the active record', async () => {
  album(); draft(); save()
  fireEvent.click(screen.getByRole('button', { name: 'Edit memory' }))
  change('Your story', 'Words from a removed memory')
  localStorage.removeItem(STORAGE_KEY)
  fireEvent(window, new StorageEvent('storage', { key: STORAGE_KEY }))
  expect((screen.getByLabelText('Your story') as HTMLTextAreaElement).value).toBe('Words from a removed memory')
  save()
  expect(screen.getByRole('alert').textContent).toContain('changed or was removed')
  const copy = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: copy } })
  fireEvent.click(screen.getByRole('button', { name: 'Copy story' }))
  await screen.findByText('Story and details copied.')
  expect(copy).toHaveBeenCalledWith(expect.stringContaining('Words from a removed memory'))
  fireEvent.click(screen.getByRole('button', { name: 'Use latest saved version' }))
  await vi.waitFor(() => expect(screen.getByRole('alert').textContent).toContain('was removed'))
  expect((screen.getByLabelText('Your story') as HTMLTextAreaElement).value).toBe('Words from a removed memory')
  expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
})

it('recovers a changed record only after explicitly replacing the pending form', async () => {
  album(); draft(); save()
  fireEvent.click(screen.getByRole('button', { name: 'Edit memory' }))
  change('Your story', 'My pending version')
  const newer = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
  newer[0].story = 'Latest saved words'
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newer))
  fireEvent(window, new StorageEvent('storage', { key: STORAGE_KEY }))
  save()
  expect(screen.getByRole('alert').textContent).toContain('changed or was removed')
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Edit memory' }))
  expect((screen.getByLabelText('Your story') as HTMLTextAreaElement).value).toBe('My pending version')
  save()
  fireEvent.click(screen.getByRole('button', { name: 'Use latest saved version' }))
  await vi.waitFor(() => expect((screen.getByLabelText('Your story') as HTMLTextAreaElement).value).toBe('Latest saved words'))
  expect(screen.queryByRole('alert')).toBeNull()
  change('Your story', 'Latest words with my addition'); save()
  await vi.waitFor(() => expect(screen.queryByLabelText('Your story')).toBeNull())
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([expect.objectContaining({ id: newer[0].id, story: 'Latest words with my addition' })])
})

it('restores the matching pending edit when Back returns from another memory', async () => {
  const first = { ...samples[0], id: 'first-local', title: 'First local story', local: true }
  const second = { ...samples[1], id: 'second-local', title: 'Second local story', local: true }
  localStorage.setItem(STORAGE_KEY, JSON.stringify([first, second]))
  album()
  fireEvent.click(screen.getByRole('button', { name: /First local story/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Edit memory' }))
  change('Your story', 'First pending words')
  act(() => {
    window.history.pushState(null, '', '/?view=album&memory=second-local')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
  fireEvent.click(screen.getByRole('button', { name: 'Edit memory' }))
  change('Your story', 'Second pending words')
  await act(async () => { window.history.back() })
  await screen.findByRole('button', { name: 'Edit memory' })
  await act(async () => { window.history.back() })
  await vi.waitFor(() => expect((screen.getByLabelText('Your story') as HTMLTextAreaElement).value).toBe('First pending words'))
  save()
  await vi.waitFor(() => expect(screen.queryByLabelText('Your story')).toBeNull())
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual([
    expect.objectContaining({ id: first.id, story: 'First pending words' }),
    expect.objectContaining({ id: second.id, story: second.story }),
  ])
})

it('returns to the welcome after browser Forward leaves no in-app Back step', () => {
  render(<App />)
  fireEvent.click(screen.getByRole('button', { name: 'Start your personal journey' }))
  fireEvent.click(screen.getByRole('button', { name: 'Back' }))
  act(() => { window.history.pushState(null, '', '?view=globe'); window.dispatchEvent(new PopStateEvent('popstate')) })
  fireEvent.click(screen.getByRole('button', { name: 'Back' }))
  expect(screen.getByRole('button', { name: 'Explore the memory globe' })).toBeTruthy()
})
it('opens returning visitors in the album and gives direct views a safe Back destination', () => {
  localStorage.setItem('rekindle-album-visited-v1', 'yes'); render(<App />)
  expect(screen.getByRole('heading', { name: 'Our table, through time.' })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Family' }))
  fireEvent.click(screen.getByRole('button', { name: 'Back' }))
  expect(screen.getByRole('button', { name: 'Explore the memory globe' })).toBeTruthy()
})

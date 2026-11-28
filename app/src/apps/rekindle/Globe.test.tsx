// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Globe } from './Globe'

beforeEach(() => {
  vi.stubGlobal('PointerEvent', MouseEvent)
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ type: 'FeatureCollection', features: [] })))
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
function mount() {
  const onSelect = vi.fn(), onRotate = vi.fn(), onList = vi.fn()
  const view = render(<Globe placeIds={['guangzhou']} selected="" longitude={100} onSelect={onSelect} onRotate={onRotate} onList={onList} />)
  return { ...view, onSelect, onRotate, onList }
}
it.each([null, { type: 'Point' }, { type: 'FeatureCollection' }, { type: 'FeatureCollection', features: null }])('offers the list for invalid map data: %j', async data => {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json(data)))
  const { onList } = mount()
  fireEvent.click(await screen.findByRole('button', { name: 'Open list view' }))
  expect(onList).toHaveBeenCalledOnce()
})
it('shows a list exit for an HTTP error', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 503 })))
  mount(); expect(await screen.findByText('Open the list instead')).toBeTruthy()
})
it('aborts a pending map request when leaving the globe', async () => {
  let signal: AbortSignal | null = null
  vi.stubGlobal('fetch', vi.fn((_url: string, options: RequestInit) => {
    signal = options.signal as AbortSignal
    return new Promise<Response>((_resolve, reject) => signal!.addEventListener('abort', () => reject(new Error('aborted'))))
  }))
  const { unmount } = mount()
  expect(screen.getByRole('status').textContent).toBe('Loading the globe…')
  await act(async () => unmount())
  expect(signal!.aborted).toBe(true)
})
it('does not rotate on hover, small taps, vertical scrolling, or cancelled pointers', async () => {
  const { onRotate, onSelect } = mount(); await act(async () => {})
  const globe = screen.getByLabelText('Rotate the globe with a horizontal drag or the buttons below')
  fireEvent.pointerMove(globe, { clientX: 200, clientY: 100 }); fireEvent.pointerUp(globe)
  fireEvent.pointerDown(globe, { clientX: 200, clientY: 100 })
  fireEvent.pointerMove(globe, { clientX: 202, clientY: 100 }); fireEvent.pointerUp(globe)
  fireEvent.click(screen.getByRole('button', { name: 'Select Guangzhou' }))
  expect(onSelect).toHaveBeenCalledWith('guangzhou')
  fireEvent.pointerDown(globe, { clientX: 200, clientY: 100 })
  fireEvent.pointerMove(globe, { clientX: 202, clientY: 160 })
  fireEvent.pointerMove(globe, { clientX: 100, clientY: 160 })
  fireEvent.pointerDown(globe, { clientX: 200, clientY: 100 }); fireEvent.pointerCancel(globe)
  fireEvent.pointerMove(globe, { clientX: 100, clientY: 100 })
  expect(onRotate).not.toHaveBeenCalled()
})
it('rotates drags and stops at release without selecting a pin', async () => {
  const { onRotate, onSelect } = mount(); await act(async () => {})
  const globe = screen.getByLabelText('Rotate the globe with a horizontal drag or the buttons below')
  fireEvent.pointerDown(globe, { clientX: 200, clientY: 100 })
  fireEvent.pointerMove(globe, { clientX: 100, clientY: 100 })
  expect(onRotate).toHaveBeenLastCalledWith(150)
  fireEvent.pointerMove(globe, { clientX: 80, clientY: 130 })
  expect(onRotate).toHaveBeenLastCalledWith(160)
  fireEvent.pointerUp(globe)
  const calls = onRotate.mock.calls.length
  fireEvent.pointerMove(globe, { clientX: 30, clientY: 100 })
  expect(onRotate).toHaveBeenCalledTimes(calls)
  fireEvent.click(screen.getByRole('button', { name: 'Select Guangzhou' }))
  expect(onSelect).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Select Guangzhou' }))
  expect(onSelect).toHaveBeenCalledWith('guangzhou')
})

// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { useProcessing } from './useProcessing'
import { checkAudio, readAudio, audioBase64, AUDIO_LIMIT } from './audio'
import { AudioPlayback } from './AudioPlayback'
import { Recorder } from './Recorder'
import { TranscriptReview } from './TranscriptReview'
import { voiceStore } from './voice-store'

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers() })
it('marks translations stale and discards responses to an earlier revision', async () => {
  const fetcher = vi.fn().mockResolvedValue(Response.json({ text: 'Add salt.', revision: 1 }))
  vi.stubGlobal('fetch', fetcher)
  const { result } = renderHook(useProcessing)
  act(() => result.current.edit('加鹽'))
  await act(() => result.current.process('translate'))
  expect(result.current.translation).toBe('Add salt.')
  expect(result.current.translatedRevision).toBe(result.current.revision)
  act(() => result.current.edit('加兩茶匙鹽'))
  expect(result.current.translatedRevision).not.toBe(result.current.revision)
  let finish!: (response: Response) => void
  fetcher.mockImplementation(() => new Promise(resolve => { finish = resolve }))
  let pending!: Promise<void>
  act(() => { pending = result.current.process('translate') })
  act(() => result.current.edit('加三茶匙鹽'))
  await act(async () => { finish(Response.json({ text: 'Add two teaspoons of salt.', revision: 2 })); await pending })
  expect(result.current.translation).toBe('Add salt.')
  expect(result.current.error).toContain('words changed')
})
it('cancels without overwriting, prevents duplicate requests, and retains errors for retry', async () => {
  let finish!: (response: Response) => void
  const fetcher = vi.fn(() => new Promise<Response>(resolve => { finish = resolve }))
  vi.stubGlobal('fetch', fetcher)
  const { result } = renderHook(useProcessing)
  act(() => result.current.edit('你好'))
  let pending!: Promise<void>
  act(() => { pending = result.current.process('translate'); void result.current.process('translate') })
  expect(fetcher).toHaveBeenCalledTimes(1)
  act(() => result.current.cancel())
  await act(async () => { finish(Response.json({ text: 'Hello', revision: 1 })); await pending })
  expect(result.current.translation).toBe(''); expect(result.current.story).toBe('你好')
  expect(result.current.error).toContain('cancelled')
  fetcher.mockResolvedValue(Response.json({ error: 'Please wait a minute.' }, { status: 429 }))
  await act(() => result.current.process('translate'))
  expect(result.current.error).toContain('Please wait')
})
it('transcribes real blob data and does not change original text for malformed outputs', async () => {
  const fetcher = vi.fn().mockResolvedValue(Response.json({ text: '阿嫲嘅故事' }))
  vi.stubGlobal('fetch', fetcher)
  const { result } = renderHook(useProcessing)
  await act(() => result.current.process('transcribe', { blob: new Blob(['voice'], { type: 'audio/mp4' }), duration: 3 }))
  expect(JSON.parse(fetcher.mock.calls[0]![1].body).audio).toBe(btoa('voice'))
  expect(result.current.story).toBe('阿嫲嘅故事')
  fetcher.mockResolvedValue(Response.json({}))
  await act(() => result.current.process('translate'))
  expect(result.current.error).toContain('No words'); expect(result.current.story).toBe('阿嫲嘅故事')
})
it('validates size, type and duration and decodes uploaded audio', async () => {
  expect(() => checkAudio(new Blob([]), 2)).toThrow('10 MiB')
  expect(() => checkAudio(new Blob(['x'], { type: 'audio/wav' }), 121)).toThrow('two minutes')
  expect(() => checkAudio(new Blob(['x'], { type: 'text/plain' }), 1)).toThrow('WebM')
  expect(() => checkAudio(new Blob(['x'], { type: 'audio/mp4' }), NaN)).toThrow('two minutes')
  expect(() => checkAudio(new Blob(['x'], { type: 'audio/mp4' }), 0)).toThrow('two minutes')
  const close = vi.fn(async () => {})
  vi.stubGlobal('AudioContext', class { close = close; decodeAudioData = vi.fn(async () => ({ duration: 12 })) })
  const file = new File(['x'], 'voice.wav', { type: 'audio/wav' }); file.arrayBuffer = async () => new ArrayBuffer(1)
  expect((await readAudio(file)).duration).toBe(12); expect(close).toHaveBeenCalled()
  await expect(readAudio(new File([], 'empty.wav'))).rejects.toThrow('10 MiB')
  await expect(readAudio(new File([new Uint8Array(AUDIO_LIMIT + 1)], 'big.wav'))).rejects.toThrow('10 MiB')
  expect(await audioBase64(file)).toBe('eA==')
})
it('releases object URLs on change and close and exposes download', () => {
  const create = vi.fn().mockReturnValueOnce('blob:first').mockReturnValue('blob:second')
  const revoke = vi.fn(); vi.stubGlobal('URL', { createObjectURL: create, revokeObjectURL: revoke })
  const view = render(<AudioPlayback blob={new Blob(['x'], { type: 'audio/mp4' })} />)
  expect(screen.getByRole('link').getAttribute('download')).toBe('ember-memory.m4a')
  view.rerender(<AudioPlayback blob={new Blob(['x'], { type: 'audio/webm' })} />)
  expect(revoke).toHaveBeenCalledWith('blob:first'); view.unmount(); expect(revoke).toHaveBeenCalledWith('blob:second')
})
it('reports microphone refusal without requesting permission on mount', async () => {
  const getUserMedia = vi.fn().mockRejectedValue(new Error('denied'))
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } }); vi.stubGlobal('MediaRecorder', class {})
  render(<Recorder onActive={vi.fn()} onRecording={vi.fn()} />)
  expect(getUserMedia).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: 'Start recording' }))
  expect(await screen.findByRole('alert')).toBeTruthy(); expect(screen.getByRole('alert').textContent).toContain('microphone is unavailable')
})
it('stops capture, retains actual chunks, and releases tracks on unmount', async () => {
  vi.useFakeTimers()
  const track = { stop: vi.fn() }; const stream = { getTracks: () => [track] }
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: vi.fn(async () => stream) } })
  class Capture {
    static isTypeSupported(type: string) { return type === 'audio/mp4' }
    state = 'inactive'; mimeType = 'audio/mp4'; stream = stream
    ondataavailable?: (event: { data: Blob }) => void; onstop?: () => void
    start() { this.state = 'recording' }
    stop() { this.state = 'inactive'; this.ondataavailable?.({ data: new Blob(['voice'], { type: this.mimeType }) }); this.onstop?.() }
  }
  vi.stubGlobal('MediaRecorder', Capture)
  const received = vi.fn(); const view = render(<Recorder onActive={vi.fn()} onRecording={received} />)
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Start recording' })))
  await act(() => vi.advanceTimersByTimeAsync(1500))
  fireEvent.click(screen.getByRole('button', { name: 'Stop recording' }))
  expect(received).toHaveBeenCalledWith(expect.objectContaining({ duration: 1.5, blob: expect.any(Blob) }))
  expect(track.stop).toHaveBeenCalled()
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Start recording' })))
  view.unmount(); expect(track.stop.mock.calls.length).toBeGreaterThan(1)
})
it('shows reviewed original and stale English as separate accessible fields', () => {
  const words = { story: '原文', translation: 'Original', revision: 2, translatedRevision: 1, busy: '', error: '', edit: vi.fn(), reset: vi.fn(), process: vi.fn(), cancel: vi.fn() }
  render(<TranscriptReview words={words} />)
  expect(screen.getByRole('status').textContent).toContain('Update this translation')
  fireEvent.change(screen.getByLabelText('Your story'), { target: { value: '新字' } }); expect(words.edit).toHaveBeenCalledWith('新字')
  fireEvent.click(screen.getByRole('button', { name: 'Update English translation' })); expect(words.process).toHaveBeenCalledWith('translate')
})
it('keeps a failed database save rejected instead of claiming success', async () => {
  const request: { onerror?: () => void; error: Error } = { error: new Error('quota') }
  vi.stubGlobal('indexedDB', { open: () => { queueMicrotask(() => request.onerror?.()); return request } })
  await expect(voiceStore()).rejects.toThrow('quota')
})
it('commits one complete voice row, reads it after reopening and closes failed transactions', async () => {
  const rows: unknown[] = []
  const close = vi.fn(); const createObjectStore = vi.fn()
  let failed = false
  const transaction = () => {
    const request = { result: rows }
    const tx = { objectStore: () => ({ put: (value: unknown) => rows.push(value), getAll: () => request }),
      oncomplete: undefined as (() => void) | undefined, onerror: undefined as (() => void) | undefined, onabort: undefined as (() => void) | undefined, error: new Error('quota') }
    queueMicrotask(() => failed ? tx.onabort?.() : tx.oncomplete?.())
    return tx
  }
  const db = { transaction: vi.fn(transaction), createObjectStore, close }
  vi.stubGlobal('indexedDB', { open: () => {
    const request = { result: db, onupgradeneeded: undefined as (() => void) | undefined, onsuccess: undefined as (() => void) | undefined }
    queueMicrotask(() => { request.onupgradeneeded?.(); request.onsuccess?.() }); return request
  } })
  const { samples } = await import('./memories')
  const record = { ...samples[0]!, audio: new Blob(['voice']), translation: 'Words', revision: 1, translatedRevision: 1 }
  expect(await voiceStore(record)).toEqual([record]); expect(await voiceStore()).toEqual([record])
  expect(db.transaction).toHaveBeenCalledWith('memories', 'readwrite'); expect(db.transaction).toHaveBeenCalledWith('memories', 'readonly')
  expect(close).toHaveBeenCalledTimes(2)
  failed = true; await expect(voiceStore(record)).rejects.toThrow('quota'); expect(close).toHaveBeenCalledTimes(3)
})
it('reports a database upgrade blocked by another tab', async () => {
  vi.stubGlobal('indexedDB', { open: () => {
    const request = { onblocked: undefined as (() => void) | undefined }
    queueMicrotask(() => request.onblocked?.()); return request
  } })
  await expect(voiceStore()).rejects.toThrow('Close other album tabs')
})
it('handles provider mismatch, network errors, timeout and unmount abort', async () => {
  const fetcher = vi.fn().mockResolvedValue(Response.json({ text: 'Hello', revision: 20 }))
  vi.stubGlobal('fetch', fetcher)
  const { result, unmount } = renderHook(useProcessing)
  act(() => result.current.edit('你好'))
  await act(() => result.current.process('translate'))
  expect(result.current.error).toContain('current version')
  fetcher.mockRejectedValue('offline'); await act(() => result.current.process('translate'))
  expect(result.current.error).toContain('Processing failed')
  fetcher.mockImplementation((_url: string, init: RequestInit) => new Promise((_, reject) => init.signal!.addEventListener('abort', () => reject(new Error('abort')))))
  vi.useFakeTimers(); let pending!: Promise<void>
  act(() => { pending = result.current.process('translate') })
  await act(async () => { await vi.advanceTimersByTimeAsync(65001); await pending })
  expect(result.current.error).toContain('timed out')
  act(() => { pending = result.current.process('translate') }); unmount(); await pending
})
it('offers upload and typed alternatives when capture is unsupported', async () => {
  vi.stubGlobal('navigator', {})
  render(<Recorder onActive={vi.fn()} onRecording={vi.fn()} />)
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Start recording' })))
  expect(screen.getByRole('alert').textContent).toContain('upload audio')
})
it('releases a microphone permission result after cancel or unmount', async () => {
  const stop = vi.fn(); let grant!: (stream: object) => void
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: () => new Promise(resolve => { grant = resolve }) } })
  vi.stubGlobal('MediaRecorder', class {})
  const view = render(<Recorder onActive={vi.fn()} onRecording={vi.fn()} />)
  fireEvent.click(screen.getByRole('button', { name: 'Start recording' }))
  fireEvent.click(screen.getByRole('button', { name: 'Cancel microphone request' }))
  await act(async () => grant({ getTracks: () => [{ stop }] }))
  expect(stop).toHaveBeenCalledTimes(1)
  fireEvent.click(screen.getByRole('button', { name: 'Start recording' })); view.unmount()
  await act(async () => grant({ getTracks: () => [{ stop }] })); expect(stop).toHaveBeenCalledTimes(2)
})
it('handles upload decoding success, empty selection and invalid duration', async () => {
  vi.stubGlobal('AudioContext', class { close = async () => {}; decodeAudioData = async () => ({ duration: 3 }) })
  const received = vi.fn(); render(<Recorder onActive={vi.fn()} onRecording={received} />)
  const input = screen.getByLabelText('Or choose an audio file')
  fireEvent.change(input, { target: { files: [] } })
  const file = new File(['x'], 'audio.wav', { type: 'audio/wav' }); file.arrayBuffer = async () => new ArrayBuffer(1)
  await act(async () => fireEvent.change(input, { target: { files: [file] } }))
  expect(received).toHaveBeenCalledWith({ blob: file, duration: 3 })
  await act(async () => fireEvent.change(input, { target: { files: [new File([], 'empty.wav')] } }))
  expect(screen.getByRole('alert').textContent).toContain('10 MiB')
  vi.stubGlobal('AudioContext', class { close = async () => {}; decodeAudioData = async () => { throw new Error('Cannot decode') } })
  await expect(readAudio(file)).rejects.toThrow('Cannot decode')
  vi.stubGlobal('AudioContext', class { close = async () => {}; decodeAudioData = async () => { throw 'bad format' } })
  await expect(readAudio(file)).rejects.toThrow('could not be read')
})
it('stops when backgrounded, at two minutes, on recorder error and on oversized chunks', async () => {
  vi.useFakeTimers()
  const stop = vi.fn(); const stream = { getTracks: () => [{ stop }] }
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: async () => stream } })
  class Capture {
    static last: Capture
    static isTypeSupported() { return false }
    stream = stream; state = 'inactive'; mimeType = ''
    ondataavailable?: (event: { data: Blob }) => void; onstop?: () => void; onerror?: () => void
    constructor() { Capture.last = this }
    start() { this.state = 'recording' }
    stop() { this.state = 'inactive'; this.ondataavailable?.({ data: new Blob(['sound'], { type: 'audio/webm' }) }); this.onstop?.() }
  }
  vi.stubGlobal('MediaRecorder', Capture)
  const received = vi.fn(); render(<Recorder onActive={vi.fn()} onRecording={received} />)
  const start = async () => { await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Start recording' }))); await act(() => vi.advanceTimersByTimeAsync(1000)) }
  await start(); vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
  fireEvent(document, new Event('visibilitychange'))
  expect(screen.getByRole('alert').textContent).toContain('background')
  await start(); await act(() => vi.advanceTimersByTimeAsync(120000)); expect(received).toHaveBeenLastCalledWith(expect.objectContaining({ duration: 120 }))
  await start(); act(() => Capture.last.onerror?.()); expect(screen.getByRole('alert').textContent).toContain('interrupted')
  await start(); act(() => Capture.last.ondataavailable?.({ data: new Blob([new Uint8Array(AUDIO_LIMIT + 1)]) })); expect(screen.getByRole('alert').textContent).toContain('size limit')
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Start recording' })))
  fireEvent.click(screen.getByRole('button', { name: 'Stop recording' }))
  expect(screen.getByRole('alert').textContent).toContain('No usable audio')
})
it('rejects failed file reads and handles missing MIME playback fallbacks', async () => {
  vi.stubGlobal('FileReader', class { onerror?: () => void; readAsDataURL() { this.onerror?.() } })
  await expect(audioBase64(new Blob(['x']))).rejects.toThrow('could not be read')
  vi.stubGlobal('URL', { createObjectURL: () => 'blob:x', revokeObjectURL: vi.fn() })
  const view = render(<AudioPlayback blob={new Blob(['x'])} />)
  expect(screen.getByRole('link').getAttribute('download')).toContain('audio')
  view.rerender(<AudioPlayback blob={new Blob(['x'], { type: 'audio/ogg' })} />)
  expect(screen.getByRole('link').getAttribute('download')).toContain('ogg')
})
it('releases a stream if constructing the recorder fails and ignores late refusal', async () => {
  const stop = vi.fn()
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [{ stop }] }) } })
  vi.stubGlobal('MediaRecorder', class { static isTypeSupported() { return true }; constructor() { throw new Error('unsupported') } })
  render(<Recorder onActive={vi.fn()} onRecording={vi.fn()} />)
  fireEvent(document, new Event('visibilitychange'))
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Start recording' })))
  expect(stop).toHaveBeenCalled(); cleanup()
  let fail!: (reason: Error) => void
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: () => new Promise((_, reject) => { fail = reject }) } })
  const view = render(<Recorder onActive={vi.fn()} onRecording={vi.fn()} />)
  fireEvent.click(screen.getByRole('button', { name: 'Start recording' })); view.unmount()
  await act(async () => fail(new Error('denied')))
})
it('ignores uploads settled after close and reports unexpected decoder failures', async () => {
  const file = new File(['x'], 'voice.wav', { type: 'audio/wav' }); file.arrayBuffer = async () => new ArrayBuffer(1)
  let finish!: (value: { duration: number }) => void
  let fail!: (reason: Error) => void
  vi.stubGlobal('AudioContext', class { close = async () => {}; decodeAudioData = () => new Promise((resolve, reject) => { finish = resolve; fail = reject }) })
  const received = vi.fn()
  const first = render(<Recorder onActive={vi.fn()} onRecording={received} />)
  await act(async () => fireEvent.change(screen.getByLabelText('Or choose an audio file'), { target: { files: [file] } }))
  first.unmount(); await act(async () => finish({ duration: 2 })); expect(received).not.toHaveBeenCalled()
  const second = render(<Recorder onActive={vi.fn()} onRecording={received} />)
  await act(async () => fireEvent.change(screen.getByLabelText('Or choose an audio file'), { target: { files: [file] } }))
  second.unmount(); await act(async () => fail(new Error('closed')))
  vi.stubGlobal('AudioContext', class { constructor() { throw 'unavailable' } })
  render(<Recorder onActive={vi.fn()} onRecording={received} />)
  await act(async () => fireEvent.change(screen.getByLabelText('Or choose an audio file'), { target: { files: [file] } }))
  expect(screen.getByRole('alert').textContent).toContain('could not be read')
})
it('ignores a request rejection after explicit cancellation', async () => {
  let fail!: (reason: Error) => void
  vi.stubGlobal('fetch', () => new Promise((_, reject) => { fail = reject }))
  const { result } = renderHook(useProcessing)
  act(() => result.current.edit('你好'))
  let pending!: Promise<void>; act(() => { pending = result.current.process('translate') })
  act(() => result.current.cancel())
  await act(async () => { fail(new Error('cancelled network')); await pending })
  expect(result.current.error).toContain('Processing cancelled')
})

it('cancels pending microphone access on background and stops a late stream after returning', async () => {
  const stop = vi.fn(); let grant!: (stream: object) => void
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia: () => new Promise(resolve => { grant = resolve }) } })
  const capture = vi.fn(); vi.stubGlobal('MediaRecorder', capture)
  const active = vi.fn(); render(<Recorder onActive={active} onRecording={vi.fn()} />)
  fireEvent.click(screen.getByRole('button', { name: 'Start recording' }))
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
  fireEvent(document, new Event('visibilitychange'))
  fireEvent(document, new Event('visibilitychange'))
  expect(active).toHaveBeenLastCalledWith(false)
  expect(screen.getByRole('alert').textContent).toContain('background')
  hidden.mockReturnValue(false); fireEvent(document, new Event('visibilitychange'))
  await act(async () => grant({ getTracks: () => [{ stop }] }))
  expect(stop).toHaveBeenCalledTimes(1)
  expect(capture).not.toHaveBeenCalled()
  expect(screen.getByRole('button', { name: 'Start recording' }).hasAttribute('disabled')).toBe(false)
})

it('normalizes the browser M4A MIME alias while retaining the uploaded audio bytes', async () => {
  const close = vi.fn(async () => {})
  vi.stubGlobal('AudioContext', class { close = close; decodeAudioData = async () => ({ duration: 7.623 }) })
  const file = new File(['aac-in-mp4'], 'family.m4a', { type: 'audio/x-m4a' })
  file.arrayBuffer = async () => new ArrayBuffer(10)
  const recording = await readAudio(file)
  expect(recording.blob.type).toBe('audio/mp4')
  expect(await audioBase64(recording.blob)).toBe(btoa('aac-in-mp4'))
  expect(recording.duration).toBe(7.623)
  expect(close).toHaveBeenCalled()
  expect(() => checkAudio(file, 7.623)).not.toThrow()
  render(<Recorder onActive={vi.fn()} onRecording={vi.fn()} />)
  expect(screen.getByLabelText('Or choose an audio file').getAttribute('accept')).toContain('.m4a')
})

it('checks voice conflicts inside the write transaction and retains audio when details change', async () => {
  const { samples } = await import('./memories')
  const original = { ...samples[0]!, local: true, audio: new Blob(['original']), translation: '', revision: 0, translatedRevision: -1 }
  let rows = [original]
  let create = true
  vi.stubGlobal('indexedDB', { open: () => {
    const db = { close: vi.fn(), createObjectStore: vi.fn(), transaction: () => {
      const request = { result: [...rows], onsuccess: undefined as (() => void) | undefined }
      const tx = { objectStore: () => ({ getAll: () => request, put: (value: typeof original) => { rows = [value] } }),
        abort: () => tx.onabort?.(), onabort: undefined as (() => void) | undefined, onerror: undefined as (() => void) | undefined,
        oncomplete: undefined as (() => void) | undefined }
      queueMicrotask(() => { request.onsuccess?.(); tx.oncomplete?.() }); return tx
    } }
    const request = { result: db, onupgradeneeded: undefined as (() => void) | undefined, onsuccess: undefined as (() => void) | undefined }
    queueMicrotask(() => { if (create) { request.onupgradeneeded?.(); create = false }; request.onsuccess?.() }); return request
  } })
  const next = { ...original, title: 'Updated title' }
  expect(await voiceStore(next, original)).toEqual([next])
  expect(rows[0]!.audio).toBe(original.audio)
  await expect(voiceStore({ ...next, title: 'Unsafe overwrite' }, original)).rejects.toThrow('changed or was removed')
  await expect(voiceStore(next, { ...next, local: false })).rejects.toThrow('changed or was removed')
  rows = []; await expect(voiceStore(next, next)).rejects.toThrow('changed or was removed')
})
it('plays, pauses and tracks a saved recording with a decorative waveform', async () => {
  vi.stubGlobal('URL', { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} })
  render(<AudioPlayback blob={new Blob(['x'], { type: 'audio/webm' })} duration={40} />)
  const audio = screen.getByLabelText('Original voice recording') as HTMLAudioElement
  const play = vi.fn().mockRejectedValueOnce(new Error('blocked')).mockResolvedValue(undefined)
  const pause = vi.fn()
  Object.assign(audio, { play, pause })
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Play recording' })))
  expect(play).toHaveBeenCalledTimes(1)
  fireEvent.play(audio)
  expect(screen.getByRole('button', { name: 'Pause recording' })).toBeTruthy()
  Object.defineProperty(audio, 'currentTime', { configurable: true, value: 20 }); fireEvent.timeUpdate(audio)
  expect(screen.getByText('0:20 / 0:40')).toBeTruthy()
  expect(document.querySelectorAll('.ember-bars i[data-on]')).toHaveLength(7)
  Object.defineProperty(audio, 'paused', { configurable: true, value: false })
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Pause recording' })))
  expect(pause).toHaveBeenCalled()
  fireEvent.pause(audio); fireEvent.play(audio); fireEvent.ended(audio)
  expect(screen.getByRole('button', { name: 'Play recording' })).toBeTruthy()
  Object.defineProperty(audio, 'duration', { configurable: true, value: Infinity }); fireEvent.loadedMetadata(audio)
  expect(screen.getByText('0:20 / 0:40')).toBeTruthy()
  Object.defineProperty(audio, 'duration', { configurable: true, value: 80 }); fireEvent.loadedMetadata(audio)
  expect(screen.getByText('0:20 / 1:20')).toBeTruthy()
})

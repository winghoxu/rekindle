import { afterEach, expect, it, vi } from 'vitest'
import { processVoice, type VoiceEnv } from './processing'
import preview from '../../rekindle-preview'
import { routes } from './api'

const request = (body: unknown, extra: RequestInit = {}) => new Request('https://album.test/apps/rekindle/api/translate', {
  method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://album.test' }, body: JSON.stringify(body), ...extra,
})
const setup = (result: unknown = { response: 'Add two teaspoons of salt.' }) => ({ VOICE_ENABLED: 'true',
  AI: { run: vi.fn(async () => result) }, VOICE_RATE_LIMIT: { limit: vi.fn(async () => ({ success: true })) } })
afterEach(() => vi.useRealTimers())
it('translates reviewed text and revision, with bounded output and no caching', async () => {
  const env = setup()
  const response = await processVoice(request({ text: '加兩茶匙鹽', revision: 3 }), env, 'translate')
  expect(response.headers.get('Cache-Control')).toBe('no-store')
  expect(await response.json()).toEqual({ text: 'Add two teaspoons of salt.', revision: 3 })
  expect(env.AI.run).toHaveBeenCalledWith('@cf/meta/llama-3.3-70b-instruct-fp8-fast', expect.objectContaining({ temperature: 0, max_tokens: 2048 }))
  expect(routes.has('POST transcribe')).toBe(true)
})
it('sends actual encoded audio with Cantonese language and VAD, keeps output separate', async () => {
  const env = setup({ text: '阿嫲整豉油雞。', transcription_info: { language: 'yue', duration: 8 } })
  const response = await processVoice(request({ audio: btoa('audio'), mime: 'audio/mp4', duration: 8 }), env, 'transcribe')
  expect(await response.json()).toEqual({ text: '阿嫲整豉油雞。' })
  expect(env.AI.run).toHaveBeenCalledWith('@cf/openai/whisper-large-v3-turbo', expect.objectContaining({ audio: btoa('audio'), language: 'yue', task: 'transcribe', vad_filter: true }))
})
it.each([
  [{ text: '', revision: 0 }, 'translate'], [{ text: 'a'.repeat(4001), revision: 0 }, 'translate'],
  [{ text: 'hello', revision: -1 }, 'translate'], [{ audio: '!!', mime: 'audio/mp4', duration: 4 }, 'transcribe'],
  [{ audio: 'YQ==', mime: 'text/plain', duration: 4 }, 'transcribe'], [{ audio: 'YQ==', mime: 'audio/mp4', duration: 121 }, 'transcribe'],
  [{ audio: '', mime: 'audio/mp4', duration: 4 }, 'transcribe'], [{ audio: 'A'.repeat(14 * 1024 * 1024), mime: 'audio/webm', duration: 1 }, 'transcribe'],
] as const)('refuses invalid input without inference: %j', async (body, kind) => {
  const env = setup(); expect((await processVoice(request(body), env, kind)).status).toBe(400); expect(env.AI.run).not.toHaveBeenCalled()
})
it('refuses malformed JSON, non-JSON and oversized streamed text', async () => {
  const env = setup()
  for (const input of [request({}, { body: '{' }), request({}, { headers: {} }), request({}, { body: 'a'.repeat(33000) })]) {
    expect((await processVoice(input, env, 'translate')).status).toBe(400)
  }
  expect(env.AI.run).not.toHaveBeenCalled()
})
it('fails closed when disabled, unavailable, rate limited, or requested from another origin', async () => {
  const input = () => request({ text: '你好', revision: 0 })
  for (const env of [{}, { ...setup(), VOICE_ENABLED: 'false' }, { ...setup(), AI: undefined }, { ...setup(), VOICE_RATE_LIMIT: undefined }] satisfies VoiceEnv[]) {
    expect((await processVoice(input(), env, 'translate')).status).toBe(503)
  }
  const env = setup(); env.VOICE_RATE_LIMIT.limit.mockResolvedValue({ success: false })
  expect((await processVoice(input(), env, 'translate')).status).toBe(429)
  expect(env.AI.run).not.toHaveBeenCalled()
  expect((await processVoice(request({}, { headers: { Origin: 'https://other.test' } }), env, 'translate')).status).toBe(403)
  env.VOICE_RATE_LIMIT.limit.mockRejectedValue(new Error('internal provider details'))
  expect((await processVoice(input(), env, 'translate')).status).toBe(503)
})
it.each([{ text: '' }, { text: ' '.repeat(10) }, { text: 'a'.repeat(8001) }])('returns no fabricated transcript for empty or invalid speech', async result => {
  const response = await processVoice(request({ audio: 'YQ==', mime: 'audio/wav', duration: 2 }), setup({ ...result, transcription_info: { duration: 2 } }), 'transcribe')
  expect(response.status).toBe(422)
  expect((await response.json() as { error: string }).error).toContain('No clear speech')
})
it('hides provider errors, rejects invalid translation and supports configured models', async () => {
  const env = setup({ response: '' }); const input = () => request({ text: '你好', revision: 0 })
  expect((await processVoice(input(), env, 'translate')).status).toBe(422)
  env.AI.run.mockRejectedValue(new Error('private key or submitted text'))
  const response = await processVoice(input(), { ...env, VOICE_TRANSLATE_MODEL: 'custom-model' }, 'translate')
  expect(response.status).toBe(503); expect(await response.text()).not.toContain('private key')
  expect(env.AI.run).toHaveBeenLastCalledWith('custom-model', expect.any(Object))
})
it('bounds processing time and treats request cancellation as cancellation', async () => {
  vi.useFakeTimers()
  const env = setup(); env.AI.run.mockImplementation(() => new Promise(() => {}))
  const pending = processVoice(request({ text: '你好', revision: 0 }), env, 'translate')
  await vi.advanceTimersByTimeAsync(60_001)
  expect((await pending).status).toBe(503)
  const controller = new AbortController(); controller.abort()
  expect((await processVoice(request({ text: '你好', revision: 0 }, { signal: controller.signal }), env, 'translate')).status).toBe(499)
  const next = new AbortController()
  const cancelled = processVoice(request({ text: '你好', revision: 0 }, { signal: next.signal }), env, 'translate')
  await vi.advanceTimersByTimeAsync(1); next.abort()
  expect((await cancelled).status).toBe(503)
})
it('isolated preview serves assets and only the two POST routes', async () => {
  const env = { ...setup(), ASSETS: { fetch: vi.fn(async () => new Response('album')) } as unknown as Fetcher }
  expect(await (await preview.fetch(new Request('https://album.test/'), env)).text()).toBe('album')
  expect((await preview.fetch(new Request('https://album.test/apps/rekindle/api/translate'), env)).status).toBe(404)
  expect((await preview.fetch(request({ text: '你好', revision: 0 }), env)).status).toBe(200)
})
it('registers both full-app routes with the same processing limits', async () => {
  const env = setup({ text: '你好', response: 'Hello', transcription_info: { duration: 1 } })
  const call = { url: new URL('https://album.test'), route: '', identity: null }
  for (const [key, body] of [['POST translate', { text: '你好', revision: 0 }], ['POST transcribe', { audio: 'YQ==', mime: 'audio/webm', duration: 1 }]] as const) {
    const handler = routes.get(key)!
    if (typeof handler !== 'function') throw new Error('Expected route')
    expect((await handler(request(body), env as never, call)).status).toBe(200)
  }
})
it('rejects a decoded audio payload over the byte ceiling even when its base64 fits', async () => {
  const env = setup()
  const response = await processVoice(request({ audio: 'A'.repeat(Math.ceil(10 * 1024 * 1024 / 3) * 4), mime: 'audio/webm', duration: 1 }), env, 'transcribe')
  expect(response.status).toBe(400); expect(env.AI.run).not.toHaveBeenCalled()
})
it('handles synchronous provider refusal before a timeout is registered', async () => {
  const env = setup(); env.AI.run.mockImplementation(() => { throw new Error('binding unavailable') })
  expect((await processVoice(request({ text: '你好', revision: 0 }), env, 'translate')).status).toBe(503)
})

it.each([undefined, { duration: 121 }, { duration: -1 }, { duration: '1' }])('rejects unchecked or overlong decoded audio despite a short client duration: %j', async transcription_info => {
  const env = setup({ text: 'Words must not escape.', transcription_info })
  const response = await processVoice(request({ audio: 'YQ==', mime: 'audio/wav', duration: 1 }), env, 'transcribe')
  expect(response.status).toBe(422)
  expect(await response.text()).not.toContain('Words must not escape')
  expect(env.AI.run).toHaveBeenCalledTimes(1)
})
it('accepts the two-minute decoded boundary and treats zero-duration silence as no speech', async () => {
  const input = () => request({ audio: 'YQ==', mime: 'audio/wav', duration: 1 })
  expect((await processVoice(input(), setup({ text: '你好', transcription_info: { duration: 120 } }), 'transcribe')).status).toBe(200)
  const response = await processVoice(input(), setup({ text: '', transcription_info: { duration: 0 } }), 'transcribe')
  expect(response.status).toBe(422)
  expect(await response.text()).toContain('No clear speech')
})

it('accepts the browser M4A MIME alias for an MP4 recording', async () => {
  const env = setup({ text: '阿嫲嘅故事', transcription_info: { duration: 7.623 } })
  const response = await processVoice(request({ audio: btoa('aac-in-mp4'), mime: 'audio/x-m4a', duration: 7.623 }), env, 'transcribe')
  expect(response.status).toBe(200)
  expect(env.AI.run).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ audio: btoa('aac-in-mp4') }))
})

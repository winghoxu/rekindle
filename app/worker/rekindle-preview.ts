import { processVoice, reply, type VoiceEnv } from './apps/rekindle/processing.ts'

export default {
  fetch(request: Request, env: VoiceEnv & { ASSETS: Fetcher }): Promise<Response> | Response {
    const path = new URL(request.url).pathname
    if (!path.startsWith('/apps/rekindle/api/')) return env.ASSETS.fetch(request)
    const kind = path.slice('/apps/rekindle/api/'.length)
    if (request.method !== 'POST' || (kind !== 'transcribe' && kind !== 'translate')) return reply({ error: 'Not found' }, 404)
    return processVoice(request, env, kind)
  },
}

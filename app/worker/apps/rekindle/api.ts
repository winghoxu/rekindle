import type { Route } from '../../api/contract.ts'
import { processVoice } from './processing.ts'

export const routes = new Map<string, Route>([
  ['POST transcribe', (request, env) => processVoice(request, env, 'transcribe')],
  ['POST translate', (request, env) => processVoice(request, env, 'translate')],
])

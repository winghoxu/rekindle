interface Env {
  AI?: import('./apps/rekindle/processing.ts').VoiceEnv['AI']
  VOICE_RATE_LIMIT?: import('./apps/rekindle/processing.ts').VoiceEnv['VOICE_RATE_LIMIT']
  VOICE_ENABLED?: string
  VOICE_TRANSCRIBE_MODEL?: string
  VOICE_TRANSLATE_MODEL?: string
}

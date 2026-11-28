export const AUDIO_LIMIT = 10 * 1024 * 1024
const DURATION_LIMIT = 120
export const audioTypes = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm']
export type Recording = { blob: Blob; duration: number }
export function checkAudio(blob: Blob, duration: number) {
  if (!blob.size || blob.size > AUDIO_LIMIT) throw new Error('Choose audio under 10 MiB. Your previous recording is still available.')
  if (!Number.isFinite(duration) || duration <= 0 || duration > DURATION_LIMIT) throw new Error('Choose audio that is no more than two minutes long.')
  if (!/^audio\/(webm|mp4|x-m4a|mpeg|wav|x-wav|ogg)(;.*)?$/.test(blob.type)) throw new Error('Choose a WebM, MP4, MP3, WAV or Ogg audio file.')
}
export async function readAudio(file: File): Promise<Recording> {
  if (!file.size || file.size > AUDIO_LIMIT) throw new Error('Choose audio under 10 MiB.')
  const context = new AudioContext()
  try {
    const decoded = await context.decodeAudioData(await file.arrayBuffer())
    checkAudio(file, decoded.duration)
    return { blob: file.type === 'audio/x-m4a' ? file.slice(0, file.size, 'audio/mp4') : file, duration: decoded.duration }
  } catch (error) { throw new Error(error instanceof Error ? error.message : 'This audio could not be read. Try another file.') }
  finally { await context.close() }
}
export function audioBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1]!)
    reader.onerror = () => reject(new Error('This recording could not be read.'))
    reader.readAsDataURL(blob)
  })
}

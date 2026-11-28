import { CaptureConflictError } from './capture'
import type { Memory } from './memories'

export type VoiceMemory = Memory & { audio?: Blob; mime?: string; duration?: number; translation: string; revision: number; translatedRevision: number }
function openStore(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('rekindle-voice-memories', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('memories', { keyPath: 'id' })
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('Close other album tabs and try again.'))
  })
}
export async function voiceStore(memory?: VoiceMemory, original?: VoiceMemory): Promise<VoiceMemory[]> {
  const db = await openStore()
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction('memories', memory ? 'readwrite' : 'readonly')
      const store = transaction.objectStore('memories')
      if (memory && !original) store.put(memory)
      const request = store.getAll()
      let conflict = false
      if (original && memory) request.onsuccess = () => {
        const latest = (request.result as VoiceMemory[]).find(item => item.id === original.id)
        if (!original.local || JSON.stringify(latest) !== JSON.stringify(original)) {
          conflict = true; transaction.abort(); return
        }
        store.put(memory);
        (request.result as VoiceMemory[]).splice((request.result as VoiceMemory[]).findIndex(item => item.id === original.id), 1, memory)
      }
      transaction.oncomplete = () => resolve(request.result as VoiceMemory[])
      transaction.onabort = transaction.onerror = () => reject(conflict ? new CaptureConflictError('This memory changed or was removed in another tab. Copy your words before using the latest saved version.') : transaction.error)
    })
  } finally { db.close() }
}

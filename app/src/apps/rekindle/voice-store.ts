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
export async function voiceStore(memory?: VoiceMemory): Promise<VoiceMemory[]> {
  const db = await openStore()
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction('memories', memory ? 'readwrite' : 'readonly')
      const store = transaction.objectStore('memories')
      if (memory) store.put(memory)
      const request = store.getAll()
      transaction.oncomplete = () => resolve(request.result as VoiceMemory[])
      transaction.onabort = transaction.onerror = () => reject(transaction.error)
    })
  } finally { db.close() }
}

type SavedClip = { id: string; date: string; blob: Blob }
const name = 'lets-talk-audio'
const wait = 4500

function open() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(name, 1)
    let expired = false
    const fail = (error: unknown) => {
      clearTimeout(timer)
      expired = true
      reject(error)
    }
    const timer = window.setTimeout(() => fail(new Error('Recording storage did not respond.')), wait)
    request.onupgradeneeded = () => request.result.createObjectStore('clips', { keyPath: 'id' })
    request.onsuccess = () => {
      clearTimeout(timer)
      if (expired) { request.result.close(); return }
      request.result.onversionchange = () => request.result.close()
      resolve(request.result)
    }
    request.onerror = () => fail(request.error)
    request.onblocked = () => fail(new Error('Recording storage is busy.'))
  })
}
async function write(change: (store: IDBObjectStore) => void) {
  const db = await open()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction('clips', 'readwrite')
      const timer = window.setTimeout(() => { transaction.abort(); reject(new Error('Recording storage did not respond.')) }, wait)
      transaction.oncomplete = () => { clearTimeout(timer); resolve() }
      transaction.onerror = transaction.onabort = () => { clearTimeout(timer); reject(transaction.error) }
      change(transaction.objectStore('clips'))
    })
  } finally { db.close() }
}
export function saveClip(blob: Blob) {
  const clip: SavedClip = { id: crypto.randomUUID(), date: new Date().toISOString(), blob }
  return write(store => store.put(clip))
}
async function exists() {
  if (typeof indexedDB.databases !== 'function') return true
  return (await indexedDB.databases()).some(database => database.name === name)
}
export async function deleteClips() {
  if (!(await exists())) return
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name)
    const fail = (error: unknown) => { clearTimeout(timer); reject(error) }
    const timer = window.setTimeout(() => fail(new Error('Recording storage did not respond.')), wait)
    request.onsuccess = () => { clearTimeout(timer); resolve() }
    request.onerror = () => fail(request.error)
    request.onblocked = () => fail(new Error('Recording storage is busy.'))
  })
}
export async function listClips() {
  if (!(await exists())) return []
  const db = await open()
  try {
    return await new Promise<SavedClip[]>((resolve, reject) => {
      const request = db.transaction('clips').objectStore('clips').getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  } finally { db.close() }
}

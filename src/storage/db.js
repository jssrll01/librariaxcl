const NAME = 'libraria'
const VERSION = 2
let pending

export function openDb() {
  pending ??= new Promise((resolve, reject) => {
    if (!window.indexedDB) return reject(new Error('This browser does not support IndexedDB.'))
    const request = indexedDB.open(NAME, VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' })
      if (db.objectStoreNames.contains('books')) return
      db.createObjectStore('books', { keyPath: 'id' })
      db.createObjectStore('contents', { keyPath: 'pageId' })
      db.createObjectStore('pages', { keyPath: 'id' }).createIndex('bookId', 'bookId')
      db.createObjectStore('bookmarks', { keyPath: 'pageId' }).createIndex('bookId', 'bookId')
      db.createObjectStore('history', { keyPath: 'id' }).createIndex('bookId', 'bookId')
    }
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => { db.close(); pending = undefined }
      db.onclose = () => { pending = undefined }
      resolve(db)
    }
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('Close other Libraria tabs, then reload.'))
  }).catch((error) => { pending = undefined; throw error })
  return pending
}

export async function run(stores, mode, work) {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, mode)
    let result
    let failure
    const done = (value) => { result = value }
    const fail = (error) => { failure = error; tx.abort() }
    tx.oncomplete = () => resolve(result)
    tx.onabort = () => reject(failure || tx.error || new Error('The change was not saved.'))
    try { work(tx, done, fail) } catch (error) { fail(error) }
  })
}

export const ask = (request, then) => { request.onsuccess = () => then(request.result) }

export function errorMessage(error) {
  if (error?.name === 'QuotaExceededError') return 'Storage is full. Free some space, then try again.'
  return error?.message || 'Something went wrong with storage.'
}

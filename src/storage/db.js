let pending
const open = () => (pending ??= new Promise((resolve, reject) => {
  const request = indexedDB.open('libraria-cache', 1)
  request.onupgradeneeded = () => request.result.createObjectStore('data')
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error)
}))

async function run(mode, work) {
  const db = await open()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('data', mode)
    const request = work(tx.objectStore('data'))
    tx.oncomplete = () => resolve(request.result)
    tx.onabort = () => reject(tx.error)
  })
}

export const read = (key) => run('readonly', (s) => s.get(key)).catch((e) => { console.warn(e); return undefined })
export const write = (key, value) => run('readwrite', (s) => s.put(value, key))

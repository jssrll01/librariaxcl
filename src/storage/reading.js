import { run, ask } from './db.js'

export const DEFAULTS = { font: 'serif', size: 19, line: 1.75, width: 640 }

export const loadPrefs = () => run(['settings'], 'readonly', (tx, done) => {
  ask(tx.objectStore('settings').get('reader'), (row) => done({ ...DEFAULTS, ...row?.value }))
})

export const savePrefs = (value) => run(['settings'], 'readwrite', (tx) => {
  tx.objectStore('settings').put({ key: 'reader', value })
})

export const recordRead = (bookId, pageId) => run(['books', 'history'], 'readwrite', (tx) => {
  ask(tx.objectStore('books').get(bookId), (book) => {
    if (!book) return
    const at = new Date().toISOString()
    tx.objectStore('books').put({ ...book, lastPageId: pageId, openedAt: at })
    tx.objectStore('history').put({ id: `${pageId}:${at.slice(0, 10)}`, bookId, pageId, at })
  })
})

export const listBookmarks = (bookId) => run(['bookmarks'], 'readonly', (tx, done) => {
  ask(tx.objectStore('bookmarks').index('bookId').getAllKeys(bookId), done)
})

export const setBookmark = (bookId, pageId, on) => run(['bookmarks'], 'readwrite', (tx) => {
  const store = tx.objectStore('bookmarks')
  if (on) store.put({ bookId, pageId, at: new Date().toISOString() })
  else store.delete(pageId)
})

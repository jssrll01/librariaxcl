import { run, ask } from './db.js'
import { DEFAULTS } from './reading.js'
import { cleanBook, countWords, field, pageText } from '../utils/validate.js'

const STORES = ['books', 'pages', 'contents', 'bookmarks', 'history', 'settings']
const date = (v) => (Number.isNaN(Date.parse(v)) ? new Date().toISOString() : new Date(v).toISOString())

export const readAll = () => run(STORES, 'readonly', (tx, done) => {
  const data = { app: 'libraria', version: 1 }
  done(data)
  for (const name of STORES) ask(tx.objectStore(name).getAll(), (rows) => { data[name] = rows })
})

export function parseBackup(raw) {
  let data
  try { data = JSON.parse(raw) } catch { throw new Error('That file is not valid JSON.') }
  const lists = ['books', 'pages', 'contents', 'bookmarks', 'history']
  if (data?.app !== 'libraria' || data.version !== 1 || lists.some((k) => !Array.isArray(data[k]))) {
    throw new Error('That file is not a Libraria backup.')
  }
  const oldPages = new Map(data.pages.map((p) => [p.id, p]))
  const texts = new Map(data.contents.map((c) => [c.pageId, c.text]))
  const ids = new Map()
  const bookIds = new Map()
  const out = { books: [], pages: [], contents: [], bookmarks: [], history: [], settings: [] }
  const damaged = () => new Error('This backup is damaged. Nothing was imported.')

  for (const book of data.books) {
    if (!Array.isArray(book.pageIds) || bookIds.has(book.id)) throw damaged()
    const id = crypto.randomUUID()
    bookIds.set(book.id, id)
    const pageIds = book.pageIds.map((oldId) => {
      const page = oldPages.get(oldId)
      if (!page || page.bookId !== book.id || ids.has(oldId) || !texts.has(oldId)) throw damaged()
      const pageId = crypto.randomUUID()
      ids.set(oldId, pageId)
      const text = pageText(texts.get(oldId))
      out.pages.push({ id: pageId, bookId: id, title: field(page.title, 'title') || 'Untitled page',
        words: countWords(text), createdAt: date(page.createdAt), updatedAt: date(page.updatedAt) })
      out.contents.push({ pageId, text })
      return pageId
    })
    out.books.push({ ...cleanBook(book), id, pageIds, createdAt: date(book.createdAt), updatedAt: date(book.updatedAt),
      openedAt: book.openedAt ? date(book.openedAt) : '',
      lastPageId: book.pageIds.includes(book.lastPageId) ? ids.get(book.lastPageId) : '' })
  }
  if (ids.size !== data.pages.length) throw damaged()

  for (const name of ['bookmarks', 'history']) {
    for (const row of data[name]) {
      const bookId = bookIds.get(row.bookId)
      const pageId = ids.get(row.pageId)
      if (!bookId || !pageId) continue
      const at = date(row.at)
      out[name].push(name === 'history' ? { id: `${pageId}:${at.slice(0, 10)}`, bookId, pageId, at } : { bookId, pageId, at })
    }
  }
  const saved = Array.isArray(data.settings) && data.settings.find((r) => r.key === 'reader')?.value
  if (saved) {
    const num = (k, min, max) => Math.min(max, Math.max(min, Number(saved[k]) || DEFAULTS[k]))
    out.settings.push({ key: 'reader', value: { font: saved.font === 'sans' ? 'sans' : 'serif',
      size: num('size', 16, 28), line: num('line', 1.4, 2.2), width: num('width', 480, 820) } })
  }
  return out
}

export const importData = (data, replace) => run(STORES, 'readwrite', (tx) => {
  for (const name of STORES) {
    const store = tx.objectStore(name)
    if (replace) store.clear()
    if (name !== 'settings' || replace) data[name].forEach((row) => store.put(row))
  }
})

export async function download(bookId) {
  const data = await readAll()
  if (bookId) {
    data.books = data.books.filter((b) => b.id === bookId)
    for (const name of ['pages', 'bookmarks', 'history']) data[name] = data[name].filter((r) => r.bookId === bookId)
    const keep = new Set(data.pages.map((p) => p.id))
    data.contents = data.contents.filter((c) => keep.has(c.pageId))
    data.settings = []
  }
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `libraria-${bookId ? 'book' : 'backup'}-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const clearHistory = () => run(['history'], 'readwrite', (tx) => { tx.objectStore('history').clear() })

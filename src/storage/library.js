import { run, ask } from './db.js'
import { cleanBook, countWords, field, pageText } from '../utils/validate.js'

const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
const now = () => new Date().toISOString()

function withBook(tx, id, fail, then) {
  ask(tx.objectStore('books').get(id), (book) => (book ? then(book) : fail(new Error('Book not found.'))))
}

export const listBooks = () => run(['books'], 'readonly', (tx, done) => ask(tx.objectStore('books').getAll(), done))

export const getBook = (id) => run(['books'], 'readonly', (tx, done) => ask(tx.objectStore('books').get(id), done))

export async function createBook(input) {
  const book = { ...cleanBook(input), id: uid(), pageIds: [], createdAt: now(), updatedAt: now(), openedAt: '', lastPageId: '' }
  await run(['books'], 'readwrite', (tx) => tx.objectStore('books').add(book))
  return book
}

export const updateBook = (id, changes) => run(['books'], 'readwrite', (tx, done, fail) => {
  withBook(tx, id, fail, (book) => {
    try {
      const next = { ...book, ...cleanBook({ ...book, ...changes }), updatedAt: now() }
      tx.objectStore('books').put(next)
      done(next)
    } catch (error) { fail(error) }
  })
})

export const deleteBook = (id) => run(['books', 'pages', 'contents', 'bookmarks', 'history'], 'readwrite', (tx) => {
  tx.objectStore('books').delete(id)
  for (const name of ['pages', 'bookmarks', 'history']) {
    const store = tx.objectStore(name)
    ask(store.index('bookId').getAllKeys(id), (keys) => keys.forEach((key) => {
      store.delete(key)
      if (name === 'pages') tx.objectStore('contents').delete(key)
    }))
  }
})

export const listPages = (bookId) => run(['books', 'pages'], 'readonly', (tx, done, fail) => {
  withBook(tx, bookId, fail, (book) => {
    ask(tx.objectStore('pages').index('bookId').getAll(bookId), (pages) => {
      const byId = new Map(pages.map((page) => [page.id, page]))
      done(book.pageIds.map((id) => byId.get(id)).filter(Boolean))
    })
  })
})

export const getPageText = (pageId) => run(['contents'], 'readonly', (tx, done) => {
  ask(tx.objectStore('contents').get(pageId), (row) => done(row?.text ?? ''))
})

function insertPage(tx, book, title, text, index, done) {
  const page = { id: uid(), bookId: book.id, title, words: countWords(text), createdAt: now(), updatedAt: now() }
  const pageIds = [...book.pageIds]
  pageIds.splice(index, 0, page.id)
  tx.objectStore('pages').add(page)
  tx.objectStore('contents').add({ pageId: page.id, text })
  tx.objectStore('books').put({ ...book, pageIds, updatedAt: now() })
  done(page)
}

export async function createPage(bookId, title = 'Untitled page') {
  const clean = field(title, 'title', true)
  return run(['books', 'pages', 'contents'], 'readwrite', (tx, done, fail) => {
    withBook(tx, bookId, fail, (book) => insertPage(tx, book, clean, '', book.pageIds.length, done))
  })
}

export async function savePage(pageId, { title, text }) {
  const clean = { title: field(title, 'title') || 'Untitled page', text: pageText(text) }
  return run(['books', 'pages', 'contents'], 'readwrite', (tx, done, fail) => {
    ask(tx.objectStore('pages').get(pageId), (page) => {
      if (!page) return fail(new Error('Page not found.'))
      withBook(tx, page.bookId, fail, (book) => {
        const next = { ...page, title: clean.title, words: countWords(clean.text), updatedAt: now() }
        tx.objectStore('pages').put(next)
        tx.objectStore('contents').put({ pageId, text: clean.text })
        tx.objectStore('books').put({ ...book, updatedAt: next.updatedAt })
        done(next)
      })
    })
  })
}

export const duplicatePage = (pageId) => run(['books', 'pages', 'contents'], 'readwrite', (tx, done, fail) => {
  ask(tx.objectStore('pages').get(pageId), (page) => {
    if (!page) return fail(new Error('Page not found.'))
    ask(tx.objectStore('contents').get(pageId), (row) => {
      withBook(tx, page.bookId, fail, (book) => {
        const title = `${page.title} (copy)`.slice(0, 200)
        insertPage(tx, book, title, row?.text ?? '', book.pageIds.indexOf(pageId) + 1, done)
      })
    })
  })
})

export const deletePage = (bookId, pageId) => run(['books', 'pages', 'contents', 'bookmarks'], 'readwrite', (tx, done, fail) => {
  withBook(tx, bookId, fail, (book) => {
    if (!book.pageIds.includes(pageId)) return fail(new Error('Page not found.'))
    for (const name of ['pages', 'contents', 'bookmarks']) tx.objectStore(name).delete(pageId)
    const lastPageId = book.lastPageId === pageId ? '' : book.lastPageId
    tx.objectStore('books').put({ ...book, lastPageId, pageIds: book.pageIds.filter((id) => id !== pageId), updatedAt: now() })
  })
})

export const movePage = (bookId, pageId, toIndex) => run(['books'], 'readwrite', (tx, done, fail) => {
  withBook(tx, bookId, fail, (book) => {
    if (!book.pageIds.includes(pageId)) return fail(new Error('Page not found.'))
    const pageIds = book.pageIds.filter((id) => id !== pageId)
    pageIds.splice(Math.max(0, Math.min(toIndex, pageIds.length)), 0, pageId)
    tx.objectStore('books').put({ ...book, pageIds, updatedAt: now() })
  })
})

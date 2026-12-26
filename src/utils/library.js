export const href = (...parts) => `#/${parts.map(encodeURIComponent).join('/')}`
export const minutes = (pages) => Math.max(1, Math.round(pages.reduce((n, p) => n + (p.words || 0), 0) / 220))
export const readPages = (me, book) => book.pages.filter((p) => me.read[book.id]?.includes(p.id))
export const percent = (me, book) => book.pages.length ? Math.round((readPages(me, book).length / book.pages.length) * 100) : 0
export const lastPage = (me, book) => {
  const id = me.history.find((h) => h.bookId === book.id)?.pageId
  return book.pages.find((p) => p.id === id)
}

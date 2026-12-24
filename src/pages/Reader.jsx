import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Bookmark } from 'lucide-react'
import { useLoad } from '../hooks/useLoad.js'
import { getBook, listPages, getPageText } from '../storage/library.js'
import { loadPrefs, recordRead, listBookmarks, setBookmark } from '../storage/reading.js'
import { errorMessage } from '../storage/db.js'

function View({ book, pages, marks, prefs, pageId }) {
  const found = pages.findIndex((p) => p.id === (pageId || book.lastPageId))
  const index = Math.max(found, 0)
  const page = pages[index]
  const [saved, setSaved] = useState(marks)
  const [problem, setProblem] = useState('')
  const load = useCallback(() => getPageText(page.id).then((text) => ({ id: page.id, text })), [page.id])
  const { data, error } = useLoad(load)
  const marked = saved.includes(page.id)

  const go = useCallback((i) => {
    if (pages[i]) window.location.replace(`#/read/${book.id}/${pages[i].id}`)
  }, [book.id, pages])

  useEffect(() => {
    recordRead(book.id, page.id).catch((cause) => setProblem(errorMessage(cause)))
  }, [book.id, page.id])

  useEffect(() => {
    const onKey = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, select, textarea, dialog')) return
      if (e.key === 'ArrowLeft') go(index - 1)
      if (e.key === 'ArrowRight') go(index + 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, index])

  async function toggle() {
    try {
      await setBookmark(book.id, page.id, !marked)
      setSaved((old) => (marked ? old.filter((id) => id !== page.id) : [...old, page.id]))
    } catch (cause) { setProblem(errorMessage(cause)) }
  }

  return (
    <div className="reader" style={{ maxWidth: prefs.width }}>
      <p><a href={`#/book/${book.id}`}>{book.title}</a></p>
      <div className="progress" role="progressbar" aria-label="Reading progress" aria-valuemin="0" aria-valuemax={pages.length} aria-valuenow={index + 1}>
        <span style={{ transform: `scaleX(${(index + 1) / pages.length})` }} />
      </div>
      <div className="bar">
        <select aria-label="Go to page" value={page.id} onChange={(e) => go(pages.findIndex((p) => p.id === e.target.value))}>
          {pages.map((p, i) => <option key={p.id} value={p.id}>{i + 1}. {p.title}{saved.includes(p.id) ? ' ★' : ''}</option>)}
        </select>
        <button type="button" className="icon" aria-label="Bookmark this page" aria-pressed={marked} onClick={toggle}>
          <Bookmark size={20} fill={marked ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>
      <p role="alert">{problem || (error && 'This page could not be opened.')}</p>
      {data?.id === page.id && (
        <article key={page.id} className="leaf" style={{ fontSize: prefs.size, lineHeight: prefs.line, fontFamily: `var(--${prefs.font})` }}>
          <h2>{page.title}</h2>
          <div className="text">{data.text || 'This page is blank.'}</div>
        </article>
      )}
      <div className="bar">
        <button type="button" className="btn" disabled={index === 0} onClick={() => go(index - 1)}>
          <ChevronLeft size={18} aria-hidden="true" />Previous
        </button>
        <span>{index + 1} of {pages.length}</span>
        <button type="button" className="btn" disabled={index === pages.length - 1} onClick={() => go(index + 1)}>
          Next<ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export default function Reader({ bookId, pageId }) {
  const load = useCallback(async () => {
    const [book, pages, marks, prefs] = await Promise.all([getBook(bookId), listPages(bookId), listBookmarks(bookId), loadPrefs()])
    return { book, pages, marks, prefs }
  }, [bookId])
  const { data, error, loading } = useLoad(load)
  if (loading) return <p role="status" className="skeleton">Opening book</p>
  if (error) return <p role="alert">{error}</p>
  if (!data.pages.length) return <p>Nothing to read yet. <a href={`#/pages/${bookId}`}>Add a page</a></p>
  return <View {...data} pageId={pageId} />
}

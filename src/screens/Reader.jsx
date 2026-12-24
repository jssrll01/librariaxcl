import { useEffect, useState } from 'react'
import { loadPage } from '../storage/content.js'
import { Lines } from '../components/Skeleton.jsx'

export default function Reader({ book, pageId, me, update }) {
  const wanted = pageId || me.history.find((h) => h.bookId === book.id)?.pageId
  const index = Math.max(book.pages.findIndex((p) => p.id === wanted), 0)
  const page = book.pages[index]
  const [data, setData] = useState({})
  const marked = me.marks.some((m) => m.bookId === book.id && m.pageId === page?.id)
  const same = (r) => r.bookId === book.id && r.pageId === page.id
  const go = (i) => book.pages[i] && window.location.replace(`#/read/${encodeURIComponent(book.id)}/${encodeURIComponent(book.pages[i].id)}`)

  useEffect(() => {
    if (!page) return
    loadPage(page.url).then((text) => setData({ url: page.url, text })).catch((e) => setData({ url: page.url, text: e.message }))
    update((m) => ({ history: [{ bookId: book.id, pageId: page.id }, ...m.history.filter((r) => !same(r))].slice(0, 200) }))
  }, [book.id, page?.url])

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, select')) return
      if (e.key === 'ArrowLeft') go(index - 1)
      if (e.key === 'ArrowRight') go(index + 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!page) return <p>This book has no pages yet.</p>
  const { font, size, line, width, progress, turn } = me.prefs
  return (
    <div className="reader" style={{ maxWidth: width }}>
      <p><a href={`#/book/${encodeURIComponent(book.id)}`}>{book.title}</a></p>
      {progress && <div className="progress"><span style={{ transform: `scaleX(${(index + 1) / book.pages.length})` }} /></div>}
      <button type="button" className="btn" aria-pressed={marked}
        onClick={() => update((m) => ({ marks: marked ? m.marks.filter((r) => !same(r)) : [...m.marks, { bookId: book.id, pageId: page.id }] }))}>
        {marked ? 'Remove bookmark' : 'Bookmark'}
      </button>
      <article key={page.id} className={turn ? 'leaf' : 'leaf still'} style={{ fontSize: size, lineHeight: line, fontFamily: `var(--${font})` }}>
        <h2>{page.title}</h2>
        {data.url === page.url ? <div className="text">{data.text}</div> : <div role="status" aria-label="Loading page"><Lines count={8} /></div>}
      </article>
      <div className="bar">
        <button type="button" className="btn" disabled={index === 0} onClick={() => go(index - 1)}>Previous</button>
        <span>{index + 1} of {book.pages.length}</span>
        <button type="button" className="btn" disabled={index === book.pages.length - 1} onClick={() => go(index + 1)}>Next</button>
      </div>
    </div>
  )
}

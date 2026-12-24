import { useState } from 'react'
import { useLoad } from '../hooks/useLoad.js'
import { readAll, clearHistory } from '../storage/backup.js'
import { errorMessage } from '../storage/db.js'
import BookGrid from '../components/BookGrid.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'

const TITLES = { recent: 'Recently opened', favorites: 'Favorites and bookmarks', history: 'Reading history' }

export default function Activity({ kind }) {
  const { data, error, loading, reload } = useLoad(readAll)
  const [asking, setAsking] = useState(false)
  const [problem, setProblem] = useState('')
  if (loading) return <p role="status" className="skeleton">Loading</p>
  if (error) return <p role="alert">{error}</p>

  const books = new Map(data.books.map((b) => [b.id, b]))
  const pages = new Map(data.pages.map((p) => [p.id, p]))
  const rows = (list, empty) => (list.length
    ? <ol className="rows">{list.filter((r) => pages.has(r.pageId) && books.has(r.bookId))
        .sort((a, b) => b.at.localeCompare(a.at)).map((r) => (
          <li key={r.id || r.pageId}>
            <a href={`#/read/${r.bookId}/${r.pageId}`}>{books.get(r.bookId).title}: {pages.get(r.pageId).title} <small>{new Date(r.at).toLocaleDateString()}</small></a>
          </li>
        ))}</ol>
    : <p>{empty}</p>)
  const recent = data.books.filter((b) => b.openedAt).sort((a, b) => b.openedAt.localeCompare(a.openedAt))
  const favorites = data.books.filter((b) => b.favorite)

  async function clear() {
    try { await clearHistory(); await reload() } catch (cause) { setProblem(errorMessage(cause)) }
    setAsking(false)
  }

  return (
    <>
      <h1>{TITLES[kind]}</h1>
      {kind === 'recent' && (recent.length ? <BookGrid books={recent} /> : <p>Books you read will appear here.</p>)}
      {kind === 'favorites' && (
        <>
          {favorites.length ? <BookGrid books={favorites} /> : <p>Mark a book as favorite to keep it here.</p>}
          <h2 className="section">Bookmarks</h2>
          {rows(data.bookmarks, 'Bookmark a page while reading to find it here.')}
        </>
      )}
      {kind === 'history' && (
        <>
          {rows(data.history, 'No reading history yet.')}
          {data.history.length > 0 && <button type="button" className="btn danger" onClick={() => setAsking(true)}>Clear history</button>}
        </>
      )}
      <p role="alert">{problem}</p>
      {asking && <ConfirmDialog title="Clear reading history?" message="Your books and bookmarks stay." action="Clear history"
        onCancel={() => setAsking(false)} onConfirm={clear} />}
    </>
  )
}

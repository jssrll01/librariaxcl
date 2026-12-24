import { useCallback, useState } from 'react'
import { Star, Pencil, Trash2 } from 'lucide-react'
import { useLoad } from '../hooks/useLoad.js'
import { getBook, updateBook, deleteBook } from '../storage/library.js'
import { errorMessage } from '../storage/db.js'
import BookCover from '../components/BookCover.jsx'
import BookSearch from '../components/BookSearch.jsx'
import { download } from '../storage/backup.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'

export default function BookDetails({ id }) {
  const load = useCallback(() => getBook(id), [id])
  const { data: book, error, loading, reload } = useLoad(load)
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  async function act(work) {
    setBusy(true)
    setProblem('')
    try { await work() } catch (cause) { setProblem(errorMessage(cause)); setAsking(false) }
    setBusy(false)
  }

  if (loading) return <p role="status" className="skeleton">Opening book</p>
  if (error) return <p role="alert">{error}</p>
  if (!book) return <p>This book no longer exists. <a href="#/library">Back to library</a></p>

  return (
    <div className="details">
      <BookCover book={book} />
      <div className="selectable">
        <h1>{book.title}</h1>
        <p>{book.author || 'No author'}, {book.genre || 'Uncategorized'}</p>
        <p>{book.pageIds.length} {book.pageIds.length === 1 ? 'page' : 'pages'}. Created {new Date(book.createdAt).toLocaleDateString()}.</p>
        <p>{book.description}</p>
        <div className="actions">
          <button type="button" className="btn" disabled={busy} aria-pressed={book.favorite}
            onClick={() => act(async () => { await updateBook(id, { favorite: !book.favorite }); await reload() })}>
            <Star size={18} fill={book.favorite ? 'currentColor' : 'none'} aria-hidden="true" />Favorite
          </button>
          <a className="btn primary" href={`#/read/${id}`}>{book.lastPageId ? 'Continue reading' : 'Read'}</a>
          <a className="btn" href={`#/pages/${id}`}>Pages</a>
          <a className="btn" href={`#/edit/${id}`}><Pencil size={18} aria-hidden="true" />Edit</a>
          <button type="button" className="btn danger" disabled={busy} onClick={() => setAsking(true)}>
            <Trash2 size={18} aria-hidden="true" />Delete
          </button>
        </div>
        <button type="button" className="btn" disabled={busy} onClick={() => act(() => download(id))}>Export book</button>
        <p role="alert">{problem}</p>
        <BookSearch bookId={id} />
      </div>
      {asking && <ConfirmDialog title="Delete this book?" message={`"${book.title}" and all its pages will be deleted permanently.`}
        action="Delete book" busy={busy} onCancel={() => setAsking(false)}
        onConfirm={() => act(async () => { await deleteBook(id); window.location.replace('#/library') })} />}
    </div>
  )
}

import { useCallback, useEffect, useState } from 'react'
import Nav from './components/Nav.jsx'
import { useHashRoute } from './hooks/useHashRoute.js'
import { loadLibrary } from './storage/content.js'
import { loadMe, saveMe } from './storage/me.js'
import { Browse, Book, Activity, Settings } from './screens/Screens.jsx'
import Reader from './screens/Reader.jsx'

export default function App() {
  const [page, id, sub] = useHashRoute().map(decodeURIComponent)
  const [books, setBooks] = useState(null)
  const [me, setMe] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([loadLibrary(), loadMe()]).then(([b, m]) => { setBooks(b); setMe(m) }).catch((e) => setError(e.message))
  }, [])
  useEffect(() => { if (me) saveMe(me).catch((e) => setError(e.message)) }, [me])
  const update = useCallback((change) => setMe((old) => ({ ...old, ...change(old) })), [])

  function screen() {
    if (!books || !me) return <p role="status">{error || 'Opening your library'}</p>
    const book = books.find((b) => b.id === id)
    if (page === 'book' && book) return <Book book={book} me={me} update={update} />
    if (page === 'read' && book) return <Reader key={id} book={book} pageId={sub} me={me} update={update} />
    if (['', 'library', 'collections'].includes(page)) return <Browse key={page} view={page} books={books} me={me} />
    if (['recent', 'favorites', 'history'].includes(page)) return <Activity kind={page} books={books} me={me} />
    if (page === 'settings') return <Settings me={me} update={update} />
    return <p>Not found. <a href="#/">Go home</a></p>
  }

  return (
    <>
      <Nav current={['book', 'read'].includes(page) ? 'library' : page} />
      <main className="main"><div className="view" key={`${page}/${id}`}>{screen()}</div></main>
    </>
  )
}

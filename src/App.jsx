import { useCallback, useEffect, useState } from 'react'
import Nav from './components/Nav.jsx'
import Skeleton from './components/Skeleton.jsx'
import { useHashRoute } from './hooks/useHashRoute.js'
import { loadLibrary } from './storage/content.js'
import { loadMe, saveMe } from './storage/me.js'
import { Browse, Book, Activity } from './screens/Screens.jsx'
import Settings from './screens/Settings.jsx'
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
  const { theme, motion, cover } = me?.prefs ?? {}
  useEffect(() => {
    if (!theme) return
    const dark = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const root = document.documentElement
      root.dataset.theme = theme === 'auto' ? (dark.matches ? 'dark' : 'light') : theme
      root.dataset.motion = motion ? 'on' : 'off'
      root.dataset.cover = cover
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--paper').trim())
    }
    apply()
    dark.addEventListener('change', apply)
    return () => dark.removeEventListener('change', apply)
  }, [theme, motion, cover])

  function screen() {
    if (!books || !me) return error ? <p role="alert">{error}</p> : <Skeleton page={page} />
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

import { useEffect, useState } from 'react'
import BookGrid from '../components/BookGrid.jsx'
import { loadPage } from '../storage/content.js'
import { href } from '../utils/library.js'

const genreOf = (b) => b.genre || 'Uncategorized'

function Passages({ books, query }) {
  const [index, setIndex] = useState(null)
  useEffect(() => {
    let live = true
    const jobs = books.flatMap((book) => book.pages.map((page) =>
      loadPage(page.url).then((body) => ({ book, page, body })).catch(() => null)))
    Promise.all(jobs).then((all) => live && setIndex({ pages: all.filter(Boolean), missed: all.filter((p) => !p).length }))
    return () => { live = false }
  }, [books])

  if (!index) return <p role="status">Searching inside books…</p>
  const hits = index.pages.map((entry) => ({ ...entry, at: entry.body.toLowerCase().indexOf(query) })).filter((e) => e.at >= 0)
  return (
    <>
      <p className="meta">{hits.length} {hits.length === 1 ? 'page mentions' : 'pages mention'} “{query}”{hits.length > 30 && ', showing the first 30'}</p>
      {index.missed > 0 && <p className="meta">{index.missed} pages could not be loaded. Connect to the internet to search them.</p>}
      <ul className="rows">
        {hits.slice(0, 30).map(({ book, page, body, at }) => {
          const start = Math.max(0, at - 50)
          return (
            <li key={`${book.id}/${page.id}`}>
              <a href={href('read', book.id, page.id)}>
                <strong>{page.title}</strong>
                <span>{start > 0 && '…'}{body.slice(start, at)}<mark>{body.slice(at, at + query.length)}</mark>{body.slice(at + query.length, at + query.length + 70)}…</span>
                <small>{book.title}</small>
              </a>
            </li>
          )
        })}
      </ul>
    </>
  )
}

export default function Catalog({ books, me }) {
  const [query, setQuery] = useState('')
  const [genre, setGenre] = useState('')
  const [sort, setSort] = useState('title')
  const q = query.trim().toLowerCase()
  const genres = [...new Set(books.map(genreOf))].sort()
  const shown = books
    .filter((b) => (!genre || genreOf(b) === genre) && `${b.title} ${b.author} ${b.genre} ${b.description}`.toLowerCase().includes(q))
    .sort((a, b) => String(a[sort]).localeCompare(String(b[sort])))

  return (
    <>
      <h1>Catalog</h1>
      <input className="search" type="search" aria-label="Search titles, authors and pages" placeholder="Title, author or a line you remember" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="toolbar">
        <div className="choices" role="group" aria-label="Genre">
          {['', ...genres].map((g) => <button key={g} type="button" aria-pressed={genre === g} onClick={() => setGenre(g)}>{g || 'All'}</button>)}
        </div>
        <label>Sort <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="title">Title</option><option value="author">Author</option><option value="genre">Genre</option>
        </select></label>
      </div>
      {shown.length ? <BookGrid books={shown} me={me} /> : q.length < 3 && <p>No titles or descriptions match.</p>}
      {q.length >= 3 && <section><h2 className="section">Inside the books</h2><Passages books={genre ? books.filter((b) => genreOf(b) === genre) : books} query={q} /></section>}
    </>
  )
}

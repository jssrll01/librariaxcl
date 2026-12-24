import { useState } from 'react'
import BookGrid from '../components/BookGrid.jsx'
import BookCover from '../components/BookCover.jsx'

const Grid = ({ books, empty = 'No books yet.' }) => books.length ? <BookGrid books={books} /> : <p>{empty}</p>

export function Browse({ view, books, me }) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('title')
  if (view === 'collections') {
    const genres = [...new Set(books.map((b) => b.genre || 'Uncategorized'))].sort()
    return <><h1>Collections</h1>{genres.map((g) => (
      <section key={g}><h2 className="section">{g}</h2><Grid books={books.filter((b) => (b.genre || 'Uncategorized') === g)} /></section>
    ))}</>
  }
  if (view === 'library') {
    const shown = books.filter((b) => `${b.title} ${b.author} ${b.genre}`.toLowerCase().includes(query.trim().toLowerCase()))
      .sort((a, b) => String(a[sort]).localeCompare(String(b[sort])))
    return (
      <>
        <h1>Library</h1>
        <div className="form filters">
          <label>Search<input type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
          <label>Sort by<select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="title">Title</option><option value="author">Author</option><option value="genre">Genre</option>
          </select></label>
        </div>
        <Grid books={shown} empty="No books found." />
      </>
    )
  }
  return (
    <>
      <h1>Your library</h1>
      <Grid books={books} />
    </>
  )
}

export function Book({ book, me, update }) {
  const liked = me.favorites.includes(book.id)
  return (
    <div className="details">
      <BookCover book={book} />
      <div className="selectable">
        <h1>{book.title}</h1>
        <p>{book.author}</p><p>{book.description}</p>
        {book.pages.length > 0 && <a className="btn primary" href={`#/read/${encodeURIComponent(book.id)}`}>Read</a>}
        <button type="button" className="btn" aria-pressed={liked}
          onClick={() => update((m) => ({ favorites: liked ? m.favorites.filter((i) => i !== book.id) : [...m.favorites, book.id] }))}>
          {liked ? 'Remove favorite' : 'Add favorite'}
        </button>
      </div>
    </div>
  )
}

export function Activity({ kind, books, me }) {
  const find = (id) => books.find((b) => b.id === id)
  const rows = (list) => (
    <ol className="rows">{list.filter((r) => find(r.bookId)).map((r) => (
      <li key={`${r.bookId}/${r.pageId}`}>
        <a href={`#/read/${encodeURIComponent(r.bookId)}/${encodeURIComponent(r.pageId)}`}>
          {find(r.bookId).title}: {find(r.bookId).pages.find((p) => p.id === r.pageId)?.title}
        </a>
      </li>
    ))}</ol>
  )
  if (kind === 'recent') {
    return <><h1>Recently opened</h1><Grid books={[...new Set(me.history.map((h) => h.bookId))].map(find).filter(Boolean)} /></>
  }
  if (kind === 'favorites') {
    return <><h1>Favorites</h1><Grid books={books.filter((b) => me.favorites.includes(b.id))} empty="No favorites yet." /><h2 className="section">Bookmarks</h2>{rows(me.marks)}</>
  }
  return <><h1>Reading history</h1>{me.history.length ? rows(me.history) : <p>Nothing read yet.</p>}</>
}

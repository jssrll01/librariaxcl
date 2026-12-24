import { useState } from 'react'
import Shelf from '../components/Shelf.jsx'
import BookGrid from '../components/BookGrid.jsx'

const SORTS = {
  updatedAt: ['Recently updated', (a, b) => b.updatedAt.localeCompare(a.updatedAt)],
  title: ['Title', (a, b) => a.title.localeCompare(b.title)],
  createdAt: ['Date created', (a, b) => b.createdAt.localeCompare(a.createdAt)],
  openedAt: ['Last opened', (a, b) => b.openedAt.localeCompare(a.openedAt)]
}

export default function Library() {
  const [query, setQuery] = useState('')
  const [genre, setGenre] = useState('')
  const [sort, setSort] = useState('updatedAt')
  return (
    <>
      <h1>Library</h1>
      <Shelf>{(books) => {
        const q = query.trim().toLowerCase()
        const shown = books
          .filter((b) => (!genre || b.genre === genre) && `${b.title} ${b.author} ${b.description}`.toLowerCase().includes(q))
          .sort(SORTS[sort][1])
        return (
          <>
            <a className="btn" href="#/new">Create a book</a>
            <div className="form filters">
              <label>Search<input type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
              <label>Genre<select value={genre} onChange={(e) => setGenre(e.target.value)}>
                <option value="">All genres</option>
                {[...new Set(books.map((b) => b.genre).filter(Boolean))].map((g) => <option key={g}>{g}</option>)}
              </select></label>
              <label>Sort by<select value={sort} onChange={(e) => setSort(e.target.value)}>
                {Object.entries(SORTS).map(([key, [name]]) => <option key={key} value={key}>{name}</option>)}
              </select></label>
            </div>
            {shown.length ? <BookGrid books={shown} /> : <p>No books match. Clear the search or choose another genre.</p>}
          </>
        )
      }}</Shelf>
    </>
  )
}

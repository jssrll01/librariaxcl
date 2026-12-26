import BookGrid from '../components/BookGrid.jsx'
import { href } from '../utils/library.js'

const TABS = [['favorites', 'Favorites'], ['bookmarks', 'Bookmarks'], ['notes', 'Notes'], ['history', 'History']]

export default function Shelf({ tab, books, me }) {
  const active = TABS.some(([id]) => id === tab) ? tab : 'favorites'

  const rows = (list, empty) => {
    const found = list.map((r) => {
      const book = books.find((b) => b.id === r.bookId)
      return { ...r, book, page: book?.pages.find((p) => p.id === r.pageId) }
    }).filter((r) => r.page)
    if (!found.length) return <p>{empty}</p>
    return (
      <ul className="rows">
        {found.map((r) => (
          <li key={`${r.bookId}/${r.pageId}`}>
            <a href={href('read', r.bookId, r.pageId)}>
              <strong>{r.page.title}</strong>
              {r.text && <span className="note">{r.text}</span>}
              <small>{r.book.title}</small>
            </a>
          </li>
        ))}
      </ul>
    )
  }

  const liked = books.filter((b) => me.favorites.includes(b.id))
  return (
    <>
      <h1>My shelf</h1>
      <nav className="subtabs" aria-label="Shelf sections">
        {TABS.map(([id, label]) => <a key={id} href={href('shelf', id)} aria-current={active === id ? 'page' : undefined}>{label}</a>)}
      </nav>
      {active === 'favorites' && (liked.length ? <BookGrid books={liked} me={me} /> : <p>Tap Favorite on a book to keep it here.</p>)}
      {active === 'bookmarks' && rows(me.marks, 'Bookmark a page while reading to find it again.')}
      {active === 'notes' && rows(me.notes, 'Notes you write on a page are collected here.')}
      {active === 'history' && rows(me.history, 'Nothing read yet.')}
    </>
  )
}

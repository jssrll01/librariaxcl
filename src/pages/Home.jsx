import Shelf from '../components/Shelf.jsx'
import BookGrid from '../components/BookGrid.jsx'

export default function Home() {
  return (
    <>
      <h1>Your library</h1>
      <Shelf>{(books) => {
        const last = books.filter((b) => b.openedAt && b.lastPageId).sort((a, b) => b.openedAt.localeCompare(a.openedAt))[0]
        return (
          <>
            <div className="actions">
              {last && <a className="btn primary" href={`#/read/${last.id}`}>Continue reading {last.title}</a>}
              <a className="btn" href="#/new">Create a book</a>
            </div>
            <h2 className="section">Recently updated</h2>
            <BookGrid books={books.slice(0, 4)} />
          </>
        )
      }}</Shelf>
    </>
  )
}

import BookCover from '../components/BookCover.jsx'
import BookGrid from '../components/BookGrid.jsx'
import Progress from '../components/Progress.jsx'
import { href, lastPage, percent } from '../utils/library.js'

const greeting = () => {
  const hour = new Date().getHours()
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

export default function Home({ books, me }) {
  const current = me.history.map((h) => books.find((b) => b.id === h.bookId)).find(Boolean)
  const page = current && lastPage(me, current)
  const readable = books.filter((b) => b.pages.length)

  function surprise() {
    const book = readable[Math.floor(Math.random() * readable.length)]
    const pick = book.pages[Math.floor(Math.random() * book.pages.length)]
    window.location.hash = href('read', book.id, pick.id)
  }

  return (
    <>
      <h1>{greeting()}.</h1>
      {current && page && (
        <section className="desk" aria-label="Continue reading">
          <a href={href('book', current.id)} aria-label={`About ${current.title}`}><BookCover book={current} /></a>
          <div>
            <h2>{current.title}</h2>
            <p>You stopped at “{page.title}”.</p>
            <Progress value={percent(me, current)} label="Book progress" />
            <p className="meta">{percent(me, current)}% read</p>
            <a className="btn primary" href={href('read', current.id, page.id)}>Continue reading</a>
          </div>
        </section>
      )}
      <div className="section-head">
        <h2>On the shelves</h2>
        {readable.length > 0 && <button type="button" className="link" onClick={surprise}>Open a random page</button>}
      </div>
      {books.length ? <BookGrid books={books} me={me} /> : <p>No books yet.</p>}
    </>
  )
}

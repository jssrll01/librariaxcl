import BookCover from './BookCover.jsx'
import { href, percent } from '../utils/library.js'

export default function BookGrid({ books, me }) {
  return (
    <ul className="shelves">
      {books.map((book, index) => {
        const done = percent(me, book)
        return (
          <li key={book.id} style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}>
            <a className="book" href={href('book', book.id)}>
              <span className="stand"><BookCover book={book} /></span>
              <strong>{book.title}</strong>
              <small>{book.author || 'No author'}{done > 0 && ` · ${done}% read`}</small>
            </a>
          </li>
        )
      })}
    </ul>
  )
}

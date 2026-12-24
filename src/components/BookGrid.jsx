import BookCover from './BookCover.jsx'

export default function BookGrid({ books }) {
  return (
    <ul className="grid">
      {books.map((book, index) => (
        <li key={book.id} style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}>
          <a className="book" href={`#/book/${book.id}`}>
            <BookCover book={book} />
            <strong>{book.title}</strong>
            <span>{book.author || 'No author'}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}

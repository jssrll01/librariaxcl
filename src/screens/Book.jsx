import { Heart } from 'lucide-react'
import BookCover from '../components/BookCover.jsx'
import Progress from '../components/Progress.jsx'
import Contents from '../components/Contents.jsx'
import { href, lastPage, minutes, percent } from '../utils/library.js'

export default function Book({ book, me, update }) {
  const liked = me.favorites.includes(book.id)
  const page = lastPage(me, book)
  const done = percent(me, book)
  return (
    <>
      <div className="details">
        <div className="details-cover"><BookCover book={book} /></div>
        <div className="selectable">
          <h1>{book.title}</h1>
          <p className="byline">{book.author}</p>
          <p className="meta">{[book.genre, `${book.pages.length} pages`, book.pages.length && `about ${minutes(book.pages)} min`].filter(Boolean).join(' · ')}</p>
          <p>{book.description}</p>
          {done > 0 && <><Progress value={done} label="Book progress" /><p className="meta">{done}% read</p></>}
          <div className="actions">
            {book.pages.length > 0 && <a className="btn primary" href={href('read', book.id)}>{page ? 'Continue reading' : 'Start reading'}</a>}
            <button type="button" className="btn" aria-pressed={liked}
              onClick={() => update((m) => ({ favorites: liked ? m.favorites.filter((i) => i !== book.id) : [...m.favorites, book.id] }))}>
              <Heart size={18} fill={liked ? 'currentColor' : 'none'} aria-hidden="true" />{liked ? 'Favorited' : 'Favorite'}
            </button>
          </div>
        </div>
      </div>
      {book.pages.length > 0 && <section><h2 className="section">Contents</h2><Contents book={book} me={me} /></section>}
    </>
  )
}

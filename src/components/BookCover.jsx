export default function BookCover({ book }) {
  return (
    <div className="cover" style={{ backgroundColor: book.color }}>
      {book.image
        ? <img src={book.image} alt="" />
        : <><span className="cover-title">{book.title}</span><span className="cover-author">{book.author}</span></>}
    </div>
  )
}

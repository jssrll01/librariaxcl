import Shelf from '../components/Shelf.jsx'
import BookGrid from '../components/BookGrid.jsx'

export default function Collections() {
  return (
    <>
      <h1>Collections</h1>
      <Shelf>{(books) => {
        const groups = new Map()
        for (const book of books) {
          const name = book.genre || 'Uncategorized'
          groups.set(name, [...(groups.get(name) || []), book])
        }
        return [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([name, list]) => (
          <section key={name}><h2 className="section">{name}</h2><BookGrid books={list} /></section>
        ))
      }}</Shelf>
    </>
  )
}

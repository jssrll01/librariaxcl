import { useState } from 'react'
import { listPages, getPageText } from '../storage/library.js'
import { errorMessage } from '../storage/db.js'

export default function BookSearch({ bookId }) {
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState(null)
  const [status, setStatus] = useState('')

  async function search(event) {
    event.preventDefault()
    const q = query.trim().toLowerCase()
    if (!q || status === 'Searching') return
    setStatus('Searching')
    try {
      const found = []
      for (const page of await listPages(bookId)) {
        const text = await getPageText(page.id)
        if (`${page.title}\n${text}`.toLowerCase().includes(q)) found.push(page)
      }
      setHits(found)
      setStatus(found.length ? `Found on ${found.length} ${found.length === 1 ? 'page' : 'pages'}.` : 'No matches.')
    } catch (cause) { setStatus(errorMessage(cause)) }
  }

  return (
    <form className="form" onSubmit={search}>
      <label>Search in this book<input type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
      <button className="btn">Search</button>
      <p role="status">{status}</p>
      {hits && <ul className="rows">{hits.map((p) => <li key={p.id}><a href={`#/read/${bookId}/${p.id}`}>{p.title}</a></li>)}</ul>}
    </form>
  )
}

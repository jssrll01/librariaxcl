import { useLoad } from '../hooks/useLoad.js'
import { listBooks } from '../storage/library.js'

export default function Shelf({ children }) {
  const { data, error, loading } = useLoad(listBooks)
  if (loading) return <p role="status" className="skeleton">Opening your library</p>
  if (error) return <p role="alert">{error}</p>
  if (!data.length) {
    return <div><p>Your shelves are empty. Create your first book.</p><a className="btn" href="#/new">Create a book</a></div>
  }
  return children([...data].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)))
}

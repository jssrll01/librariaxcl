import Nav, { LINKS } from './components/Nav.jsx'
import StorageNotice from './components/StorageNotice.jsx'
import Home from './pages/Home.jsx'
import Library from './pages/Library.jsx'
import Collections from './pages/Collections.jsx'
import BookDetails from './pages/BookDetails.jsx'
import BookForm from './pages/BookForm.jsx'
import PageList from './pages/PageList.jsx'
import PageEditor from './pages/PageEditor.jsx'
import Reader from './pages/Reader.jsx'
import Preferences from './components/Preferences.jsx'
import Activity from './pages/Activity.jsx'
import Backup from './pages/Backup.jsx'
import { useHashRoute } from './hooks/useHashRoute.js'

function screen(page, id, sub) {
  if (page === 'pages' && id) return <PageList bookId={id} />
  if (page === 'write' && id && sub) return <PageEditor bookId={id} pageId={sub} />
  if (page === 'read' && id) return <Reader bookId={id} pageId={sub} />
  if (page === '') return <Home />
  if (page === 'library') return <Library />
  if (page === 'collections') return <Collections />
  if (page === 'new') return <BookForm />
  if (page === 'edit' && id) return <BookForm id={id} />
  if (page === 'book' && id) return <BookDetails id={id} />
  if (['recent', 'favorites', 'history'].includes(page)) return <Activity key={page} kind={page} />
  if (page === 'backup') return <Backup />
  const match = LINKS.find(([path]) => path === page)
  if (!match) return <><h1>Page not found</h1><p><a href="#/">Go back home</a></p></>
  return (
    <>
      <h1>{match[1]}</h1>
      {page === 'settings' ? <><StorageNotice /><Preferences /></> : <p>This screen arrives in a later phase.</p>}
    </>
  )
}

export default function App() {
  const [page, id, sub] = useHashRoute()
  const current = ['new', 'edit', 'book', 'pages', 'write', 'read'].includes(page) ? 'library' : page
  return (
    <>
      <Nav current={current} />
      <main className="main"><div className="view" key={`${page}/${id}/${page === 'write' ? sub : ''}`}>{screen(page, id, sub)}</div></main>
    </>
  )
}

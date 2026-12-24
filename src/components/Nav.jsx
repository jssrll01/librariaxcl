import { useRef } from 'react'
import ShelfIcon from './ShelfIcon.jsx'
import { House, Layers, Clock, Star, History, ArrowDownUp, Settings, Ellipsis } from 'lucide-react'

export const LINKS = [
  ['', 'Home', House], ['library', 'Library', ShelfIcon], ['collections', 'Collections', Layers],
  ['recent', 'Recent', Clock], ['favorites', 'Favorites', Star], ['history', 'History', History],
  ['settings', 'Settings', Settings]
]

export default function Nav({ current }) {
  const sheet = useRef(null)
  const item = ([path, label, Icon]) => (
    <a key={path} className="nav-item" href={`#/${path}`} aria-current={current === path ? 'page' : undefined}
      onClick={() => sheet.current?.close()}>
      <Icon size={20} strokeWidth={1.75} aria-hidden="true" />{label}
    </a>
  )
  return (
    <>
      <nav className="side" aria-label="Main"><strong><ShelfIcon size={28} />Libraria</strong>{LINKS.map(item)}</nav>
      <nav className="tabbar" aria-label="Main">
        {LINKS.slice(0, 4).map(item)}
        <button type="button" className="nav-item" onClick={() => sheet.current.showModal()}>
          <Ellipsis size={20} aria-hidden="true" />More
        </button>
      </nav>
      <dialog ref={sheet} className="sheet" aria-label="More pages" onClick={(e) => e.target === e.currentTarget && sheet.current.close()}>
        {LINKS.slice(4).map(item)}
      </dialog>
    </>
  )
}

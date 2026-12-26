import ShelfIcon from './ShelfIcon.jsx'
import { House, Search, BookMarked, SlidersHorizontal } from 'lucide-react'

const LINKS = [['', 'Home', House], ['library', 'Catalog', Search], ['shelf', 'My shelf', BookMarked], ['settings', 'Settings', SlidersHorizontal]]

export default function Nav({ current }) {
  return (
    <header className="topbar">
      <a className="brand" href="#/"><ShelfIcon size={26} />Libraria</a>
      <nav className="tabs" aria-label="Main">
        {LINKS.map(([path, label, Icon]) => (
          <a key={path} className="tab" href={`#/${path}`} aria-current={current === path ? 'page' : undefined}>
            <Icon size={20} strokeWidth={1.75} aria-hidden="true" />{label}
          </a>
        ))}
      </nav>
    </header>
  )
}

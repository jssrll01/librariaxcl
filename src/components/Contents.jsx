import { Check } from 'lucide-react'
import { href } from '../utils/library.js'

export default function Contents({ book, me, current, onPick }) {
  return (
    <ol className="contents">
      {book.pages.map((page, i) => (
        <li key={page.id}>
          <a href={href('read', book.id, page.id)} aria-current={current === page.id ? 'page' : undefined} onClick={onPick}>
            <span className="num">{i + 1}</span>
            <span>{page.title}</span>
            {me.read[book.id]?.includes(page.id) && <Check size={16} aria-label="Read" />}
          </a>
        </li>
      ))}
    </ol>
  )
}

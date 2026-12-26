import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Bookmark, List, Type, Volume2, Square } from 'lucide-react'
import { loadPage } from '../storage/content.js'
import { Lines } from '../components/Skeleton.jsx'
import Contents from '../components/Contents.jsx'
import Dialog from '../components/Dialog.jsx'
import Progress from '../components/Progress.jsx'
import { ReadingControls } from './Settings.jsx'
import { useReadAloud } from '../hooks/useReadAloud.js'
import { href, lastPage, minutes } from '../utils/library.js'

function Note({ value, onChange }) {
  const [startOpen] = useState(value !== '')
  return (
    <details className="margin" open={startOpen}>
      <summary>{value ? 'Your note' : 'Add a note'}</summary>
      <textarea aria-label="Note for this page" rows="3" maxLength="2000" value={value} onChange={(e) => onChange(e.target.value)} />
    </details>
  )
}

export default function Reader({ book, pageId, me, update }) {
  const wanted = pageId || lastPage(me, book)?.id
  const index = Math.max(book.pages.findIndex((p) => p.id === wanted), 0)
  const page = book.pages[index]
  const [data, setData] = useState({})
  const contents = useRef(null)
  const look = useRef(null)
  const touch = useRef(null)
  const voice = useReadAloud(page?.url)
  const same = (r) => r.bookId === book.id && r.pageId === page.id
  const marked = me.marks.some((m) => m.bookId === book.id && m.pageId === page?.id)
  const note = page ? me.notes.find(same)?.text ?? '' : ''
  const go = (i) => book.pages[i] && window.location.replace(href('read', book.id, book.pages[i].id))
  const ready = page && data.url === page.url

  useEffect(() => {
    if (!page) return
    window.scrollTo(0, 0)
    loadPage(page.url)
      .then((text) => {
        setData({ url: page.url, text })
        update((m) => ({ read: { ...m.read, [book.id]: [...new Set([...(m.read[book.id] ?? []), page.id])] } }))
      })
      .catch((e) => setData({ url: page.url, error: e.message }))
    update((m) => ({ history: [{ bookId: book.id, pageId: page.id }, ...m.history.filter((r) => !same(r))].slice(0, 200) }))
  }, [book.id, page?.url])

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, select, textarea, dialog')) return
      if (e.key === 'ArrowLeft') go(index - 1)
      if (e.key === 'ArrowRight') go(index + 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!page) return <p>This book has no pages yet.</p>
  const { font, size, line, width, progress, turn } = me.prefs
  const writeNote = (text) => update((m) => ({
    notes: [...(text ? [{ bookId: book.id, pageId: page.id, text }] : []), ...m.notes.filter((r) => !same(r))]
  }))
  const swipe = (e) => {
    if (!touch.current) return
    const dx = e.changedTouches[0].clientX - touch.current.x
    const dy = e.changedTouches[0].clientY - touch.current.y
    touch.current = null
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 2) go(index + (dx < 0 ? 1 : -1))
  }
  const tool = (label, Icon, onClick, extra) => (
    <button type="button" className="tool" onClick={onClick} {...extra}><Icon size={20} aria-hidden="true" />{label}</button>
  )

  return (
    <div className="reader" style={{ maxWidth: width }}>
      <a className="back" href={href('book', book.id)}><ArrowLeft size={18} aria-hidden="true" />{book.title}</a>
      <div className="tools">
        {tool('Contents', List, () => contents.current.showModal())}
        {tool('Text', Type, () => look.current.showModal())}
        {voice.supported && tool(voice.speaking ? 'Stop' : 'Listen', voice.speaking ? Square : Volume2,
          () => voice.speaking ? voice.stop() : voice.speak(`${page.title}. ${data.text}`), { disabled: !ready || !data.text })}
        {tool(marked ? 'Saved' : 'Bookmark', Bookmark,
          () => update((m) => ({ marks: marked ? m.marks.filter((r) => !same(r)) : [{ bookId: book.id, pageId: page.id }, ...m.marks] })), { 'aria-pressed': marked })}
      </div>
      {progress && <Progress value={((index + 1) / book.pages.length) * 100} label="Position in book" />}
      <article key={page.id} className={turn ? 'leaf' : 'leaf still'} style={{ fontSize: size, lineHeight: line, fontFamily: `var(--${font})` }}
        onTouchStart={(e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY } }} onTouchEnd={swipe}>
        <p className="meta">Page {index + 1} of {book.pages.length} · {minutes([page])} min</p>
        <h1>{page.title}</h1>
        {!ready && <div role="status" aria-label="Loading page"><Lines count={8} /></div>}
        {ready && (data.error ? <p role="alert">{data.error}</p> : <div className="text">{data.text}</div>)}
      </article>
      <Note key={page.id} value={note} onChange={writeNote} />
      <div className="pager">
        <button type="button" className="btn" disabled={index === 0} onClick={() => go(index - 1)}><ArrowLeft size={18} aria-hidden="true" />Previous</button>
        <button type="button" className="btn primary" disabled={index === book.pages.length - 1} onClick={() => go(index + 1)}>Next<ArrowRight size={18} aria-hidden="true" /></button>
      </div>
      <Dialog ref={contents} title="Contents"><Contents book={book} me={me} current={page.id} onPick={() => contents.current.close()} /></Dialog>
      <Dialog ref={look} title="Text and theme"><ReadingControls me={me} update={update} /></Dialog>
    </div>
  )
}

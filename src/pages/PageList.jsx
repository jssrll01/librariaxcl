import { useCallback, useRef, useState } from 'react'
import { ArrowUp, ArrowDown, Copy, Trash2, Plus } from 'lucide-react'
import { useLoad } from '../hooks/useLoad.js'
import { listPages, createPage, duplicatePage, deletePage, movePage } from '../storage/library.js'
import { errorMessage } from '../storage/db.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'

export default function PageList({ bookId }) {
  const load = useCallback(() => listPages(bookId), [bookId])
  const { data: pages, error, loading, reload } = useLoad(load)
  const [doomed, setDoomed] = useState(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const working = useRef(false)

  async function act(work) {
    if (working.current) return
    working.current = true
    setBusy(true)
    setProblem('')
    try { await work(); await reload() } catch (cause) { setProblem(errorMessage(cause)) }
    working.current = false
    setBusy(false)
    setDoomed(null)
  }

  if (loading) return <p role="status" className="skeleton">Loading pages</p>
  if (error) return <p role="alert">{error}</p>

  const icon = (label, Icon, onClick, off) => (
    <button type="button" className="icon" aria-label={label} title={label} disabled={busy || off} onClick={onClick}>
      <Icon size={18} aria-hidden="true" />
    </button>
  )

  return (
    <>
      <h1>Pages</h1>
      <p><a href={`#/book/${bookId}`}>Back to book</a></p>
      <button type="button" className="btn primary" disabled={busy} onClick={() => act(async () => {
        const page = await createPage(bookId, `Page ${pages.length + 1}`)
        window.location.hash = `#/write/${bookId}/${page.id}`
      })}><Plus size={18} aria-hidden="true" />New page</button>
      <p role="alert">{problem}</p>
      {!pages.length && <p>This book has no pages yet. Add the first one.</p>}
      <ol className="rows">
        {pages.map((page, i) => (
          <li key={page.id}>
            <a href={`#/write/${bookId}/${page.id}`}>{i + 1}. {page.title} <small>{page.words} words</small></a>
            <div>
              {icon(`Move ${page.title} up`, ArrowUp, () => act(() => movePage(bookId, page.id, i - 1)), i === 0)}
              {icon(`Move ${page.title} down`, ArrowDown, () => act(() => movePage(bookId, page.id, i + 1)), i === pages.length - 1)}
              {icon(`Duplicate ${page.title}`, Copy, () => act(() => duplicatePage(page.id)))}
              {icon(`Delete ${page.title}`, Trash2, () => setDoomed(page))}
            </div>
          </li>
        ))}
      </ol>
      {doomed && <ConfirmDialog title="Delete this page?" message={`"${doomed.title}" will be deleted permanently.`}
        action="Delete page" busy={busy} onCancel={() => setDoomed(null)}
        onConfirm={() => act(() => deletePage(bookId, doomed.id))} />}
    </>
  )
}

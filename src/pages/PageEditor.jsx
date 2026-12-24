import { useCallback, useEffect, useState } from 'react'
import { useLoad } from '../hooks/useLoad.js'
import { useAutosave } from '../hooks/useAutosave.js'
import { listPages, getPageText, savePage } from '../storage/library.js'
import { LIMITS, countWords } from '../utils/validate.js'

const drafts = new Map()
window.addEventListener('beforeunload', (event) => {
  if (drafts.size) { event.preventDefault(); event.returnValue = '' }
})

function Editor({ bookId, pageId, initial }) {
  const [value, setValue] = useState(() => drafts.get(pageId) || initial)
  const { status, error, change, flush } = useAutosave(async (next) => {
    await savePage(pageId, next)
    if (drafts.get(pageId) === next) drafts.delete(pageId)
  })

  useEffect(() => { if (drafts.has(pageId)) change(drafts.get(pageId)) }, [pageId, change])

  function edit(name, text) {
    const next = { ...value, [name]: text }
    drafts.set(pageId, next)
    setValue(next)
    change(next)
  }

  async function done() {
    if (await flush()) window.location.hash = `#/pages/${bookId}`
  }

  return (
    <div className="form wide">
      <label>Page title<input value={value.title} maxLength={LIMITS.title} autoComplete="off"
        onChange={(e) => edit('title', e.target.value)} /></label>
      <label>Text<textarea className="writing" value={value.text} maxLength={LIMITS.text}
        onChange={(e) => edit('text', e.target.value)} /></label>
      <p role="status">{{ saved: 'Saved', saving: 'Saving', unsaved: 'Unsaved changes', error: 'Not saved' }[status]}. {countWords(value.text)} words, {value.text.length} characters.</p>
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <button type="button" className="btn primary" onClick={done}>Done</button>
        {status === 'error' && <button type="button" className="btn" onClick={() => edit('text', value.text)}>Try again</button>}
      </div>
    </div>
  )
}

export default function PageEditor({ bookId, pageId }) {
  const load = useCallback(async () => {
    const [pages, text] = await Promise.all([listPages(bookId), getPageText(pageId)])
    const page = pages.find((item) => item.id === pageId)
    return page ? { title: page.title, text } : null
  }, [bookId, pageId])
  const { data, error, loading } = useLoad(load)
  if (loading) return <p role="status" className="skeleton">Opening page</p>
  if (error || !data) return <p role="alert">{error || 'Page not found.'}</p>
  return <Editor bookId={bookId} pageId={pageId} initial={data} />
}

import { useRef, useState } from 'react'
import { download, parseBackup, importData } from '../storage/backup.js'
import { errorMessage } from '../storage/db.js'
import ConfirmDialog from '../components/ConfirmDialog.jsx'

export default function Backup() {
  const [data, setData] = useState(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [asking, setAsking] = useState(false)
  const working = useRef(false)

  async function act(work) {
    if (working.current) return
    working.current = true
    setBusy(true)
    setMessage('')
    try { await work() } catch (cause) { setMessage(errorMessage(cause)) }
    working.current = false
    setBusy(false)
    setAsking(false)
  }

  function pick(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    setData(null)
    act(async () => {
      if (file.size > 100 * 1048576) throw new Error('That file is over 100 MB.')
      setData(parseBackup(await file.text()))
    })
  }

  const load = (replace) => act(async () => {
    await importData(data, replace)
    setMessage(replace ? 'Library restored.' : 'Books added.')
    setData(null)
  })

  return (
    <div className="form">
      <h1>Import and export</h1>
      <button type="button" className="btn primary" disabled={busy}
        onClick={() => act(async () => { await download(); setMessage('Backup created. Check your downloads.') })}>Back up library</button>
      <label>Choose a backup or book file<input type="file" accept=".json,application/json" disabled={busy} onChange={pick} /></label>
      {data && (
        <div>
          <p>This file has {data.books.length} books and {data.pages.length} pages.</p>
          <button type="button" className="btn" disabled={busy} onClick={() => load(false)}>Add to library</button>
          <button type="button" className="btn danger" disabled={busy} onClick={() => setAsking(true)}>Replace library</button>
        </div>
      )}
      <p role="status">{message}</p>
      {asking && <ConfirmDialog title="Replace your library?" message="Every current book is deleted and replaced by this file. Back up first if unsure."
        action="Replace library" busy={busy} onCancel={() => setAsking(false)} onConfirm={() => load(true)} />}
    </div>
  )
}

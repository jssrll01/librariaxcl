import { useEffect, useState } from 'react'
import { openDb, errorMessage } from '../storage/db.js'

const mb = (bytes = 0) => `${(bytes / 1048576).toFixed(1)} MB`

async function readInfo() {
  await openDb()
  const estimate = await navigator.storage?.estimate?.()
  const persisted = await navigator.storage?.persisted?.()
  return { estimate, persisted }
}

export default function StorageNotice() {
  const [info, setInfo] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    readInfo().then(setInfo).catch((error) => setMessage(errorMessage(error)))
  }, [])

  async function protect() {
    try {
      const granted = await navigator.storage.persist()
      setInfo(await readInfo())
      if (!granted) setMessage('The browser did not grant protection. Keep a backup of your books.')
    } catch (error) { setMessage(errorMessage(error)) }
  }

  return (
    <div>
      <p>Your books are kept only in this browser. Clearing site data deletes them.</p>
      {info?.estimate && <p>Using {mb(info.estimate.usage)} of about {mb(info.estimate.quota)}.</p>}
      {info?.persisted && <p>Storage is protected from automatic cleanup.</p>}
      {info && !info.persisted && navigator.storage?.persist && (
        <button type="button" className="btn" onClick={protect}>Protect my library</button>
      )}
      <p role="status">{message}</p>
    </div>
  )
}

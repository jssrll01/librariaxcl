import { useEffect, useRef } from 'react'

export default function ConfirmDialog({ title, message, action, busy, onConfirm, onCancel }) {
  const ref = useRef(null)
  useEffect(() => { if (!ref.current.open) ref.current.showModal() }, [])
  return (
    <dialog ref={ref} className="dialog" aria-labelledby="confirm-title"
      onCancel={(event) => { event.preventDefault(); if (!busy) onCancel() }}>
      <h2 id="confirm-title">{title}</h2>
      <p>{message}</p>
      <div className="actions">
        <button type="button" className="btn" autoFocus disabled={busy} onClick={onCancel}>Cancel</button>
        <button type="button" className="btn danger" disabled={busy} onClick={onConfirm}>{action}</button>
      </div>
    </dialog>
  )
}

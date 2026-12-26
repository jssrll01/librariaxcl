import { forwardRef } from 'react'
import { X } from 'lucide-react'

export default forwardRef(function Dialog({ title, children }, ref) {
  return (
    <dialog ref={ref} className="sheet" aria-label={title} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
      <div className="sheet-body">
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="icon" aria-label="Close" onClick={(e) => e.currentTarget.closest('dialog').close()}><X size={20} aria-hidden="true" /></button>
        </div>
        {children}
      </div>
    </dialog>
  )
})

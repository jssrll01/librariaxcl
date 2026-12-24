const editable = (el) => el instanceof Element && el.closest('input, textarea, [contenteditable="true"], .selectable')

export function installGuards() {
  const stopOutsideFields = (e) => { if (!editable(e.target)) e.preventDefault() }
  document.addEventListener('contextmenu', stopOutsideFields)
  document.addEventListener('dragstart', (e) => e.preventDefault())
  document.addEventListener('auxclick', (e) => e.preventDefault())
  document.addEventListener('mousedown', (e) => { if (e.button === 1) e.preventDefault() })
  window.open = () => null
  document.addEventListener('focusin', (e) => {
    if (e.target.matches?.('input:not([type=file]), textarea')) e.target.setAttribute('autocomplete', 'off')
  })
  if (!import.meta.env.PROD) return
  document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase()
    const mod = e.ctrlKey || e.metaKey
    if (key === 'f12' || (mod && ['s', 'p', 'u'].includes(key)) || (mod && e.shiftKey && ['i', 'j'].includes(key))) {
      e.preventDefault()
    }
  })
}

import { useEffect, useState } from 'react'
import { loadPrefs, savePrefs } from '../storage/reading.js'
import { errorMessage } from '../storage/db.js'

export default function Preferences() {
  const [prefs, setPrefs] = useState(null)
  const [problem, setProblem] = useState('')
  useEffect(() => { loadPrefs().then(setPrefs).catch((e) => setProblem(errorMessage(e))) }, [])
  if (!prefs) return <p role="status">{problem || 'Loading preferences'}</p>

  function set(name, value) {
    const next = { ...prefs, [name]: value }
    setPrefs(next)
    savePrefs(next).then(() => setProblem('')).catch((e) => setProblem(errorMessage(e)))
  }

  const range = (name, label, min, max, step) => (
    <label>{label}: {prefs[name]}<input type="range" min={min} max={max} step={step} value={prefs[name]}
      onChange={(e) => set(name, Number(e.target.value))} /></label>
  )

  return (
    <div className="form">
      <h2 className="section">Reading</h2>
      <label>Font<select value={prefs.font} onChange={(e) => set('font', e.target.value)}>
        <option value="serif">Serif</option><option value="sans">Sans serif</option>
      </select></label>
      {range('size', 'Font size', 16, 28, 1)}
      {range('line', 'Line spacing', 1.4, 2.2, 0.05)}
      {range('width', 'Page width', 480, 820, 20)}
      <p role="alert">{problem}</p>
    </div>
  )
}

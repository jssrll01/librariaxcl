import { useState } from 'react'
import { defaultPrefs } from '../storage/me.js'
import { useInstall } from '../utils/install.js'
import { exportBackup, parseBackup } from '../utils/backup.js'

function controls(p, set) {
  const choice = (name, label, options) => (
    <div className="row" role="group" aria-label={label}>
      <span>{label}</span>
      <div className="choices">
        {options.map(([value, text]) => (
          <button key={value} type="button" aria-pressed={p[name] === value} onClick={() => set(name, value)}>{text}</button>
        ))}
      </div>
    </div>
  )
  const range = (name, label, min, max, step) => (
    <label className="row">{label}<span>{p[name]}</span>
      <input type="range" min={min} max={max} step={step} value={p[name]} onChange={(e) => set(name, Number(e.target.value))} />
    </label>
  )
  const toggle = (name, label) => (
    <label className="row">{label}<input type="checkbox" checked={p[name]} onChange={(e) => set(name, e.target.checked)} /></label>
  )
  return { choice, range, toggle }
}

const setter = (update) => (name, value) => update((m) => ({ prefs: { ...m.prefs, [name]: value } }))
const THEMES = [['light', 'Light'], ['sepia', 'Sepia'], ['dark', 'Dark'], ['auto', 'Auto']]

export function ReadingControls({ me, update }) {
  const { choice, range } = controls(me.prefs, setter(update))
  return (
    <>
      {choice('theme', 'Theme', THEMES)}
      {choice('font', 'Font', [['serif', 'Serif'], ['sans', 'Sans']])}
      {range('size', 'Font size', 16, 28, 1)}
      {range('line', 'Line spacing', 1.4, 2.2, 0.05)}
    </>
  )
}

export default function Settings({ me, update }) {
  const [armed, setArmed] = useState('')
  const [message, setMessage] = useState('')
  const { installed, install } = useInstall()
  const p = me.prefs
  const { choice, range, toggle } = controls(p, setter(update))
  const restore = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      const saved = await parseBackup(file, defaultPrefs)
      update(() => saved)
      setMessage('Backup restored.')
    } catch (error) {
      setMessage(error.message)
    }
  }
  const danger = (key, label, change) => (
    <div className="row">
      <span>{label}</span>
      <button type="button" className="btn danger" onBlur={() => setArmed('')}
        onClick={() => { if (armed !== key) return setArmed(key); update(() => change); setArmed('') }}>
        {armed === key ? 'Tap again to confirm' : 'Clear'}
      </button>
    </div>
  )

  return (
    <div className="settings">
      <h1>Settings</h1>
      <h2>Appearance</h2>
      <div className="group">
        {choice('theme', 'Theme', THEMES)}
        {choice('cover', 'Cover size', [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']])}
        {toggle('motion', 'Animations')}
      </div>
      <h2>Reading</h2>
      <p className="sample" style={{ fontFamily: `var(--${p.font})`, fontSize: p.size, lineHeight: p.line }}>
        This is how your pages will look.
      </p>
      <div className="group">
        {choice('font', 'Font', [['serif', 'Serif'], ['sans', 'Sans']])}
        {range('size', 'Font size', 16, 28, 1)}
        {range('line', 'Line spacing', 1.4, 2.2, 0.05)}
        {range('width', 'Page width', 480, 820, 20)}
        {toggle('progress', 'Progress bar')}
        {toggle('turn', 'Page turn effect')}
      </div>
      <h2>App</h2>
      <div className="group">
        <div className="row">
          <span>{installed ? 'Libraria is installed' : 'Install Libraria'}</span>
          {install && <button type="button" className="btn primary" onClick={install}>Install</button>}
          {!install && !installed && <p>Open your browser menu and choose Install app or Add to Home screen.</p>}
        </div>
      </div>
      <h2>Your data</h2>
      <div className="group">
        <div className="row">
          <span>Back up or move your shelf</span>
          <div className="choices">
            <button type="button" className="btn" onClick={() => exportBackup(me)}>Export</button>
            <label className="btn">Restore<input className="sr" type="file" accept="application/json,.json" onChange={restore} /></label>
          </div>
          {message && <p role="status">{message}</p>}
        </div>
        {danger('history', 'Reading history and progress', { history: [], read: {} })}
        {danger('notes', 'Notes', { notes: [] })}
        {danger('marks', 'Bookmarks', { marks: [] })}
        {danger('prefs', 'Settings back to default', { prefs: defaultPrefs })}
      </div>
    </div>
  )
}

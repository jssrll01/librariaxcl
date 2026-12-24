import { useCallback, useEffect, useRef, useState } from 'react'
import { useLoad } from '../hooks/useLoad.js'
import { getBook, createBook, updateBook } from '../storage/library.js'
import { errorMessage } from '../storage/db.js'
import { LIMITS } from '../utils/validate.js'
import BookCover from '../components/BookCover.jsx'

const drafts = new Map()
window.addEventListener('beforeunload', (event) => {
  if (drafts.size) { event.preventDefault(); event.returnValue = '' }
})
const BLANK = { title: '', author: '', genre: '', description: '', color: '#6b4a2b', image: '' }

function Form({ id, initial }) {
  const key = id || 'new'
  const [values, setValues] = useState(() => drafts.get(key) || initial)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const saving = useRef(false)
  const back = id ? `#/book/${id}` : '#/library'

  useEffect(() => { if (values !== initial) drafts.set(key, values) }, [key, values, initial])
  const set = (name, value) => setValues((old) => ({ ...old, [name]: value }))

  function pickImage(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 1000000) {
      return setError('Use a PNG, JPEG or WebP cover under 1 MB.')
    }
    const reader = new FileReader()
    reader.onload = () => { set('image', reader.result); setError('') }
    reader.onerror = () => setError('That image could not be read.')
    reader.readAsDataURL(file)
  }

  async function submit(event) {
    event.preventDefault()
    if (saving.current) return
    saving.current = true
    setBusy(true)
    try {
      const book = id ? await updateBook(id, values) : await createBook(values)
      drafts.delete(key)
      window.location.replace(`#/book/${book.id}`)
    } catch (cause) {
      setError(errorMessage(cause))
      saving.current = false
      setBusy(false)
    }
  }

  const input = (name, label) => (
    <label>{label}<input value={values[name]} maxLength={LIMITS[name]} autoComplete="off"
      required={name === 'title'} onChange={(e) => set(name, e.target.value)} /></label>
  )

  return (
    <form className="form" onSubmit={submit}>
      <h1>{id ? 'Edit book' : 'New book'}</h1>
      <div className="preview"><BookCover book={values} /></div>
      {input('title', 'Title')}
      {input('author', 'Author')}
      {input('genre', 'Genre')}
      <label>Description<textarea rows="5" value={values.description} maxLength={LIMITS.description}
        onChange={(e) => set('description', e.target.value)} /></label>
      <label>Cover color<input type="color" value={values.color} onChange={(e) => set('color', e.target.value)} /></label>
      <label>Cover image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={pickImage} /></label>
      {values.image && <button type="button" className="btn" onClick={() => set('image', '')}>Remove image</button>}
      <p role="alert">{error}</p>
      <div className="actions">
        <button className="btn primary" disabled={busy}>{id ? 'Save changes' : 'Create book'}</button>
        <a className="btn" href={back} onClick={() => drafts.delete(key)}>Discard</a>
      </div>
    </form>
  )
}

export default function BookForm({ id }) {
  const load = useCallback(() => (id ? getBook(id) : Promise.resolve(BLANK)), [id])
  const { data, error, loading } = useLoad(load)
  if (loading) return <p role="status" className="skeleton">Loading</p>
  if (error || !data) return <p role="alert">{error || 'Book not found.'}</p>
  return <Form id={id} initial={data} />
}

const text = (v) => typeof v === 'string'
const ref = (r) => r && text(r.bookId) && text(r.pageId)
const list = (v, ok) => Array.isArray(v) ? v.filter(ok) : []

export function exportBackup(me) {
  const url = URL.createObjectURL(new Blob([JSON.stringify({ app: 'libraria', me }, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `libraria-backup-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function parseBackup(file, defaults) {
  if (file.size > 5_000_000) throw new Error('That file is too large to be a Libraria backup.')
  let data
  try { data = JSON.parse(await file.text()) } catch { throw new Error('That file is not valid JSON.') }
  if (data?.app !== 'libraria' || !data.me) throw new Error('That file is not a Libraria backup.')
  const { me } = data
  const prefs = { ...defaults }
  for (const key of Object.keys(defaults)) if (typeof me.prefs?.[key] === typeof defaults[key]) prefs[key] = me.prefs[key]
  return {
    favorites: list(me.favorites, text),
    marks: list(me.marks, ref),
    history: list(me.history, ref).slice(0, 200),
    notes: list(me.notes, (n) => ref(n) && text(n.text)),
    read: Object.fromEntries(Object.entries(me.read ?? {}).map(([id, pages]) => [id, list(pages, text)])),
    prefs
  }
}

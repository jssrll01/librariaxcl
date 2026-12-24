import { read, write } from './db.js'

const base = import.meta.env.BASE_URL
const keep = (key, value) => write(key, value).catch((e) => console.warn('Not cached:', e.message))

export async function loadLibrary() {
  let data
  try {
    const res = await fetch(`${base}library/manifest.json`, { cache: 'no-cache' })
    if (!res.ok) throw new Error('The library list could not be loaded.')
    data = await res.json()
    await keep('manifest', data)
  } catch (error) {
    data = await read('manifest')
    if (!data) throw error
  }
  return data.books.map((b) => ({ ...b, image: b.cover ? base + b.cover : '' }))
}

export async function loadPage(url) {
  const cached = await read(url)
  if (cached !== undefined) return cached
  const res = await fetch(base + url)
  if (!res.ok) throw new Error('This page could not be loaded.')
  const text = await res.text()
  await keep(url, text)
  return text
}

import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'

const dir = 'public/library/books'
mkdirSync(dir, { recursive: true })
const list = (path) => existsSync(path) ? readdirSync(path).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })) : []
const link = (path) => {
  const v = createHash('sha1').update(readFileSync(path)).digest('hex').slice(0, 8)
  return `${path.slice('public/'.length).split('/').map(encodeURIComponent).join('/')}?v=${v}`
}

const books = readdirSync(dir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
  .map(({ name }) => {
    const base = `${dir}/${name}`
    const info = JSON.parse(readFileSync(`${base}/book.json`, 'utf8'))
    if (!info.title) throw new Error(`${base}/book.json needs a title`)
    const cover = list(`${base}/assets`).find((f) => /^cover\.(jpe?g|png|webp)$/i.test(f))
    const pages = list(`${base}/pages`).filter((f) => /\.(txt|md)$/i.test(f)).map((file, i) => {
      const id = file.replace(/\.\w+$/, '')
      const words = id.replace(/^\d+[-_ ]*/, '').replace(/[-_]+/g, ' ')
      const count = readFileSync(`${base}/pages/${file}`, 'utf8').split(/\s+/).filter(Boolean).length
      return { id, title: words ? (words[0].toUpperCase() + words.slice(1)).replace(/\bi\b/g, 'I') : `Page ${i + 1}`, url: link(`${base}/pages/${file}`), words: count }
    })
    return { author: '', genre: '', description: '', color: '#6b4a2b', ...info, id: name,
      cover: cover ? link(`${base}/assets/${cover}`) : '', pages }
  })

writeFileSync('public/library/manifest.json', JSON.stringify({ books }))
console.log(`Library: ${books.length} books`)

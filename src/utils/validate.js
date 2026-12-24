export const LIMITS = { title: 200, author: 120, genre: 60, description: 2000, text: 200000, image: 1500000 }

export function field(value, name, required = false) {
  const text = String(value ?? '').trim()
  if (required && !text) throw new Error(`Enter a ${name}.`)
  if (text.length > LIMITS[name]) throw new Error(`The ${name} is longer than ${LIMITS[name]} characters.`)
  return text
}

export function pageText(value) {
  const text = String(value ?? '')
  if (text.length > LIMITS.text) throw new Error('This page is too long. Move some text to a new page.')
  return text
}

export function cleanBook(input) {
  const color = /^#[0-9a-f]{6}$/i.test(input.color) ? input.color : '#6b4a2b'
  const image = String(input.image ?? '')
  if (image && (!/^data:image\/(png|jpeg|webp);base64,/.test(image) || image.length > LIMITS.image)) {
    throw new Error('Use a PNG, JPEG or WebP cover under 1 MB.')
  }
  return {
    title: field(input.title, 'title', true),
    author: field(input.author, 'author'),
    genre: field(input.genre, 'genre'),
    description: field(input.description, 'description'),
    color,
    image,
    favorite: Boolean(input.favorite)
  }
}

export const countWords = (text) => (String(text).match(/\S+/g) || []).length

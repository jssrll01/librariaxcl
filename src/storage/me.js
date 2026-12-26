import { read, write } from './db.js'

const blank = { favorites: [], marks: [], history: [], read: {}, notes: [], prefs: { font: 'serif', size: 19, line: 1.75, width: 640, theme: 'light', cover: 'medium', motion: true, progress: true, turn: true } }
export const defaultPrefs = blank.prefs
export const loadMe = async () => {
  const saved = await read('me')
  return { ...blank, ...saved, prefs: { ...blank.prefs, ...saved?.prefs } }
}
export const saveMe = (me) => write('me', me)

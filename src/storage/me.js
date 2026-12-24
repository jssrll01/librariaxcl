import { read, write } from './db.js'

const blank = { favorites: [], marks: [], history: [], prefs: { font: 'serif', size: 19, line: 1.75, width: 640 } }
export const loadMe = async () => ({ ...blank, ...(await read('me')) })
export const saveMe = (me) => write('me', me)

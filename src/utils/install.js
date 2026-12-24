import { useEffect, useState } from 'react'

let prompt = null
const listeners = new Set()
const notify = () => listeners.forEach((fn) => fn())

window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; notify() })
window.addEventListener('appinstalled', () => { prompt = null; notify() })

export function useInstall() {
  const [, setTick] = useState(0)
  useEffect(() => {
    const fn = () => setTick((t) => t + 1)
    listeners.add(fn)
    fn()
    return () => listeners.delete(fn)
  }, [])
  const installed = window.matchMedia('(display-mode: standalone)').matches
  const install = async () => {
    const event = prompt
    prompt = null
    await event.prompt()
    notify()
  }
  return { installed, install: prompt && !installed ? install : null }
}

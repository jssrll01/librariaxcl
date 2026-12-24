import { useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage } from '../storage/db.js'

export function useAutosave(save, delay = 800) {
  const [status, setStatus] = useState('saved')
  const [error, setError] = useState('')
  const saveRef = useRef(save)
  const job = useRef(null)
  const timer = useRef(0)
  const chain = useRef(Promise.resolve(true))
  saveRef.current = save

  const flush = useCallback(() => {
    clearTimeout(timer.current)
    chain.current = chain.current.then(async () => {
      const current = job.current
      if (!current) return true
      setStatus('saving')
      try {
        await current.save(current.value)
        if (job.current === current) { job.current = null; setStatus('saved') }
        setError('')
        return true
      } catch (cause) {
        setStatus('error')
        setError(errorMessage(cause))
        return false
      }
    })
    return chain.current
  }, [])

  const change = useCallback((value) => {
    job.current = { value, save: saveRef.current }
    setStatus('unsaved')
    clearTimeout(timer.current)
    timer.current = setTimeout(flush, delay)
  }, [delay, flush])

  useEffect(() => {
    const hide = () => { if (document.visibilityState === 'hidden') flush() }
    const warn = (event) => {
      if (!job.current) return
      flush()
      event.preventDefault()
      event.returnValue = ''
    }
    document.addEventListener('visibilitychange', hide)
    window.addEventListener('beforeunload', warn)
    return () => {
      document.removeEventListener('visibilitychange', hide)
      window.removeEventListener('beforeunload', warn)
      flush()
    }
  }, [flush])

  return { status, error, change, flush }
}

import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '../storage/db.js'

export function useLoad(load) {
  const [state, setState] = useState({ loading: true })
  const reload = useCallback(() => load()
    .then((data) => setState({ data }))
    .catch((error) => setState({ error: errorMessage(error) })), [load])
  useEffect(() => { reload() }, [reload])
  return { ...state, reload }
}

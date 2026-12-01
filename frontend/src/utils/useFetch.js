import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'

// GET a path and keep { data, loading, error, reload }. pass null as path to skip the call
function useFetch(path, query) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(!!path)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)
  const key = JSON.stringify(query || {}) // so a new {} each render doesn't refetch forever

  useEffect(() => {
    if (!path) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    setError('')
    api(path, { query: JSON.parse(key) })
      .then((res) => !cancelled && setData(res))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [path, key, tick])

  const reload = useCallback(() => setTick((t) => t + 1), [])
  return { data, loading, error, reload }
}

export default useFetch

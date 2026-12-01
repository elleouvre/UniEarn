import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'

// loads data from the api. pass null as the path to skip. reload() fetches again.
export default function useFetch(path, query) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(Boolean(path))
  const [error, setError] = useState('')
  const key = path ? path + JSON.stringify(query || {}) : ''

  const load = useCallback(async () => {
    if (!path) return
    setLoading(true)
    setError('')
    try {
      setData(await api(path, { query }))
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => {
    load()
  }, [load])

  return { data, loading, error, reload: load, setData }
}

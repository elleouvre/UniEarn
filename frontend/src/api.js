// One place for all backend calls. Adds the base url, the token, and turns errors into Error(message).
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'
export const TOKEN_KEY = 'uniearn_token'

export async function api(path, { method = 'GET', body, query } = {}) {
  // query: { minPay: 100, skill: "" } -> empty values are left out of the url
  let url = `${API_URL}${path}`
  if (query) {
    const qs = new URLSearchParams()
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== false) qs.set(k, v)
    })
    const s = qs.toString()
    if (s) url += `?${s}`
  }

  const token = localStorage.getItem(TOKEN_KEY)
  let res
  try {
    res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Cannot reach the server. Is the backend running on port 8080?')
  }

  let data = null
  try {
    data = await res.json()
  } catch {
    /* 204 or empty body */
  }

  if (!res.ok) {
    // token expired or invalid on a protected call -> let AuthContext log out
    if (res.status === 401 && token && !path.startsWith('/api/auth/login')) {
      window.dispatchEvent(new Event('uniearn:unauthorized'))
    }
    const err = new Error(data?.message || `Request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return data
}

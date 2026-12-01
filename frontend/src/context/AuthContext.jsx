import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api, TOKEN_KEY } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true) // true while restoring a session

  const saveSession = useCallback((data) => {
    localStorage.setItem(TOKEN_KEY, data.token)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  // refresh / first load: ask the backend who the token belongs to
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      if (!localStorage.getItem(TOKEN_KEY)) {
        setLoading(false)
        return
      }
      try {
        const me = await api('/api/auth/me')
        if (!cancelled) setUser(me)
      } catch (err) {
        if (!cancelled && err.status === 401) localStorage.removeItem(TOKEN_KEY)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  // api.js fires this when any call gets a 401
  useEffect(() => {
    const onUnauthorized = () => logout()
    window.addEventListener('uniearn:unauthorized', onUnauthorized)
    return () => window.removeEventListener('uniearn:unauthorized', onUnauthorized)
  }, [logout])

  const login = async (email, password) =>
    saveSession(await api('/api/auth/login', { method: 'POST', body: { email, password } }))

  const register = async (payload) => saveSession(await api('/api/auth/register', { method: 'POST', body: payload }))

  const refreshUser = async () => setUser(await api('/api/auth/me'))

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
export const homeFor = (role) => (role === 'EMPLOYER' ? '/employer' : role === 'ADMIN' ? '/admin' : '/student')

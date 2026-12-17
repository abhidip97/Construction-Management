import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../lib/api.js'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('buildos_token'))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!token)

  useEffect(() => {
    if (!token) { setLoading(false); return }
    api('/auth/me', { token })
      .then((d) => setUser(d.user))
      .catch(() => logout())
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const saveSession = (data) => {
    localStorage.setItem('buildos_token', data.token)
    setToken(data.token)
    setUser(data.user)
  }

  const register = async (form) => saveSession(await api('/auth/register', { method: 'POST', body: form }))

  const login = async (form) => saveSession(await api('/auth/login', { method: 'POST', body: form }))

  function logout() {
    localStorage.removeItem('buildos_token')
    setToken(null)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, token, loading, register, login, logout }}>{children}</AuthContext.Provider>
}

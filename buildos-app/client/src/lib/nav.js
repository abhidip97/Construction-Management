import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export const NAV = [
  { label: 'Home', id: 'home' },
  { label: 'Features', id: 'features' },
  { label: 'Solutions', id: 'solutions' },
  { label: 'About', id: 'about' },
  { label: 'Contact', id: 'contact' },
]

// Scrolls to a landing section; if on another route, goes home first.
export function useGoTo() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  return useCallback((id) => {
    const scroll = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    if (pathname !== '/') { navigate('/'); setTimeout(scroll, 120) } else scroll()
  }, [pathname, navigate])
}

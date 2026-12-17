import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Building2, Menu, X } from 'lucide-react'
import { NAV, useGoTo } from '../lib/nav.js'

export function Logo({ light = false }) {
  const goTo = useGoTo()
  return (
    <button onClick={() => goTo('home')} className="flex items-center gap-2" aria-label="BuildOS home">
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand text-white"><Building2 size={20} /></span>
      <span className={`text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-navy'}`}>BuildOS</span>
    </button>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const goTo = useGoTo()
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 8)
    f(); window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  const go = (id) => { setOpen(false); goTo(id) }

  return (
    <header className={`sticky top-0 z-50 border-b bg-white/85 backdrop-blur ${scrolled ? 'border-slate-200' : 'border-transparent'}`}>
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Logo />
        <ul className="hidden items-center gap-8 md:flex">
          {NAV.map((n) => (
            <li key={n.id}><button onClick={() => go(n.id)} className="text-sm font-medium text-mute transition hover:text-navy">{n.label}</button></li>
          ))}
        </ul>
        <div className="hidden items-center gap-3 md:flex">
          <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-semibold text-navy transition hover:bg-slate-100">Login</Link>
          <Link to="/register" className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 active:scale-95">Get Started</Link>
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </nav>
      {open && (
        <div className="border-t border-slate-200 bg-white px-5 pb-5 md:hidden">
          {NAV.map((n) => (
            <button key={n.id} onClick={() => go(n.id)} className="block w-full py-3 text-left font-medium text-ink">{n.label}</button>
          ))}
          <div className="mt-2 grid grid-cols-2 gap-3">
            <Link to="/login" className="rounded-lg border border-slate-200 py-2.5 text-center text-sm font-semibold text-navy">Login</Link>
            <Link to="/register" className="rounded-lg bg-brand py-2.5 text-center text-sm font-semibold text-white">Get Started</Link>
          </div>
        </div>
      )}
    </header>
  )
}

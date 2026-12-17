import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, FolderKanban, Users, ShieldCheck, LogOut, Menu, X } from 'lucide-react'
import { Logo } from './Navbar.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { roleName } from '../lib/roles.js'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const items = user.role === 'superadmin' ? [{ to: '/platform', label: 'Platform', icon: ShieldCheck }] : [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/projects', label: 'Projects', icon: FolderKanban },
    ...(user.role === 'admin' ? [{ to: '/team', label: 'Team', icon: Users }] : []),
  ]
  const link = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-blue-50 text-brand' : 'text-mute hover:bg-slate-50 hover:text-navy'}`

  const sidebar = (
    <div className="flex h-full flex-col p-4">
      <div className="mb-8 px-1"><Logo /></div>
      <nav className="flex-1 space-y-1">
        {items.map(({ to, label, icon: I }) => (
          <NavLink key={to} to={to} className={link} onClick={() => setOpen(false)}><I size={18} />{label}</NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-200 pt-4">
        <p className="truncate text-sm font-semibold text-navy">{user.name}</p>
        <p className="truncate text-xs text-mute">{roleName(user.role)}{user.company ? ` · ${user.company.name}` : ''}</p>
        <button onClick={() => { logout(); navigate('/') }} className="mt-3 flex items-center gap-2 text-sm font-medium text-mute hover:text-navy"><LogOut size={16} /> Log out</button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="hidden border-r border-slate-200 bg-white lg:block">{sidebar}</aside>
      <div className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <Logo />
        <button onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy/40" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-white shadow-xl">
            <button className="absolute right-3 top-3" onClick={() => setOpen(false)} aria-label="Close menu"><X size={20} /></button>
            {sidebar}
          </aside>
        </div>
      )}
      <main className="min-w-0 p-5 sm:p-8"><Outlet /></main>
    </div>
  )
}

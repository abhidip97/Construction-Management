import { Link } from 'react-router-dom'
import { Logo } from './Navbar.jsx'
import { NAV, useGoTo } from '../lib/nav.js'

export default function Footer() {
  const goTo = useGoTo()
  const btn = 'text-blue-200 transition hover:text-white'
  return (
    <footer className="bg-[#0f1b45] px-5 pb-8 pt-16 text-sm sm:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div><Logo light /><p className="mt-4 max-w-xs text-blue-200">Manage Projects. Track Progress. Control Costs.</p></div>
        <div><h4 className="mb-4 font-semibold text-white">Quick Links</h4><ul className="space-y-2">{NAV.map((n) => <li key={n.id}><button className={btn} onClick={() => goTo(n.id)}>{n.label}</button></li>)}</ul></div>
        <div><h4 className="mb-4 font-semibold text-white">Product</h4><ul className="space-y-2">
          {[['Project Management', 'features'], ['Progress Tracking', 'progress'], ['Expense Management', 'expenses'], ['Analytics', 'analytics']].map(([l, id]) => <li key={l}><button className={btn} onClick={() => goTo(id)}>{l}</button></li>)}
        </ul></div>
        <div><h4 className="mb-4 font-semibold text-white">Account</h4><ul className="space-y-2"><li><Link className={btn} to="/login">Login</Link></li><li><Link className={btn} to="/register">Register</Link></li></ul></div>
      </div>
      <p className="mx-auto mt-12 max-w-6xl border-t border-white/10 pt-6 text-blue-300">© 2026 BuildOS. All rights reserved.</p>
    </footer>
  )
}

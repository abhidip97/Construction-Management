import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { Logo } from '../components/Navbar.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const field = 'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(form)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-canvas px-5 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-card">
        <div className="mb-6"><Logo /></div>
        <h1 className="text-2xl font-extrabold text-navy">Welcome back</h1>
        <p className="mt-1 text-sm text-mute">Log in to your BuildOS account.</p>

        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <label className="block text-sm font-medium">Email address
            <input type="email" autoComplete="email" className={field} value={form.email} onChange={set('email')} placeholder="you@company.com" required />
          </label>
          <label className="block text-sm font-medium">Password
            <div className="relative">
              <input type={show ? 'text' : 'password'} autoComplete="current-password" className={`${field} pr-10`} value={form.password} onChange={set('password')} required />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-[1.15rem] text-mute" aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

          <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">
            {busy && <Loader2 size={18} className="animate-spin" />} {busy ? 'Logging in...' : 'Log in'}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-mute">New to BuildOS? <Link to="/register" className="font-semibold text-brand">Create your company account</Link></p>
      </div>
    </div>
  )
}

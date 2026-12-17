import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { Logo } from '../components/Navbar.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const field = 'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20'

export default function Register() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ companyName: '', name: '', email: '', password: '', confirm: '' })
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (form.password.length < 8) return setError('Password must be at least 8 characters.')
    if (form.password !== form.confirm) return setError('Passwords do not match.')
    setBusy(true)
    try {
      const { confirm, ...payload } = form
      await register(payload)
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
        <h1 className="text-2xl font-extrabold text-navy">Create your company account</h1>
        <p className="mt-1 text-sm text-mute">You will be the admin of your company workspace.</p>

        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          <label className="block text-sm font-medium">Company name
            <input className={field} value={form.companyName} onChange={set('companyName')} placeholder="ABC Developers" required />
          </label>
          <label className="block text-sm font-medium">Your full name
            <input className={field} value={form.name} onChange={set('name')} placeholder="Abhidip Khatri" required />
          </label>
          <label className="block text-sm font-medium">Email address
            <input type="email" className={field} value={form.email} onChange={set('email')} placeholder="you@company.com" required />
          </label>
          <label className="block text-sm font-medium">Password
            <div className="relative">
              <input type={show ? 'text' : 'password'} className={`${field} pr-10`} value={form.password} onChange={set('password')} placeholder="At least 8 characters" required />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-[1.15rem] text-mute" aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
          <label className="block text-sm font-medium">Confirm password
            <input type={show ? 'text' : 'password'} className={field} value={form.confirm} onChange={set('confirm')} required />
          </label>

          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

          <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">
            {busy && <Loader2 size={18} className="animate-spin" />} {busy ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-mute">Already have an account? <Link to="/login" className="font-semibold text-brand">Log in</Link></p>
      </div>
    </div>
  )
}

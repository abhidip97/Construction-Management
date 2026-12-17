import { useEffect, useState } from 'react'
import { UserPlus, Loader2 } from 'lucide-react'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { ROLE_LABELS } from '../lib/roles.js'

const field = 'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'
const empty = { name: '', email: '', password: '', role: 'project_manager' }

export default function Team() {
  const { token } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = () =>
    api('/users', { token }).then((d) => setUsers(d.users)).catch((e) => setError(e.message)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function add(e) {
    e.preventDefault()
    setError(''); setBusy(true)
    try {
      const { user } = await api('/users', { method: 'POST', body: form, token })
      setUsers([...users, user]); setForm(empty); setAdding(false)
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  async function patch(id, body) {
    setError('')
    try {
      const { user } = await api(`/users/${id}`, { method: 'PATCH', body, token })
      setUsers(users.map((u) => (u.id === id ? user : u)))
    } catch (err) { setError(err.message) }
  }

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold text-navy">Team</h1><p className="text-sm text-mute">Add people to your company and set what they can do.</p></div>
        <button onClick={() => setAdding(!adding)} className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"><UserPlus size={16} /> Add member</button>
      </div>

      {adding && (
        <form onSubmit={add} className="mt-5 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:grid-cols-2">
          <label className="text-sm font-medium">Full name<input className={field} value={form.name} onChange={set('name')} required /></label>
          <label className="text-sm font-medium">Email<input type="email" className={field} value={form.email} onChange={set('email')} required /></label>
          <label className="text-sm font-medium">Temporary password<input className={field} value={form.password} onChange={set('password')} placeholder="At least 8 characters" required /></label>
          <label className="text-sm font-medium">Role
            <select className={field} value={form.role} onChange={set('role')}>
              {Object.entries(ROLE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <div className="flex gap-3 sm:col-span-2">
            <button disabled={busy} className="flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busy && <Loader2 size={16} className="animate-spin" />} Create member</button>
            <button type="button" onClick={() => setAdding(false)} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy">Cancel</button>
          </div>
          <p className="text-xs text-mute sm:col-span-2">Share the temporary password with them directly. Email invitations will come later.</p>
        </form>
      )}

      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
        {loading ? <p className="p-6 text-sm text-mute">Loading team...</p> : (
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b border-slate-100 text-mute"><tr><th className="p-4 font-medium">Name</th><th className="font-medium">Role</th><th className="font-medium">Status</th><th /></tr></thead>
            <tbody>
              {users.map((u) => {
                const locked = u.isOwner || u.isSelf
                return (
                  <tr key={u.id} className="border-t border-slate-100">
                    <td className="p-4"><p className="font-semibold text-navy">{u.name}{u.isSelf && <span className="ml-2 text-xs font-normal text-mute">(you)</span>}</p><p className="text-xs text-mute">{u.email}</p></td>
                    <td>
                      {locked ? <span>{ROLE_LABELS[u.role]}{u.isOwner && ' (owner)'}</span> : (
                        <select value={u.role} onChange={(e) => patch(u.id, { role: e.target.value })} className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm" aria-label={`Role for ${u.name}`}>
                          {Object.entries(ROLE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                        </select>
                      )}
                    </td>
                    <td><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${u.isActive ? 'bg-green-50 text-ok' : 'bg-slate-100 text-mute'}`}>{u.isActive ? 'Active' : 'Deactivated'}</span></td>
                    <td className="pr-4 text-right">
                      {!locked && <button onClick={() => patch(u.id, { isActive: !u.isActive })} className="text-sm font-semibold text-brand hover:underline">{u.isActive ? 'Deactivate' : 'Reactivate'}</button>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

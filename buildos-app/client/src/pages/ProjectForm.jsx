import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { STATUS } from '../lib/format.js'
import { ROLE_LABELS } from '../lib/roles.js'

const field = 'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'
const day = (d) => (d ? String(d).slice(0, 10) : '')
const blank = { name: '', location: '', description: '', client: '', team: [], budget: '', startDate: '', endDate: '', status: 'planning' }

export default function ProjectForm() {
  const { id } = useParams()
  const editing = !!id
  const { token } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(blank)
  const [opts, setOpts] = useState({ clients: [], staff: [] })
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const jobs = [api('/projects/options', { token }).then(setOpts)]
    if (editing) jobs.push(api(`/projects/${id}`, { token }).then(({ project: p }) =>
      setForm({ name: p.name, location: p.location, description: p.description, client: p.client?._id || '', team: p.team.map((t) => t._id),
        budget: p.budget, startDate: day(p.startDate), endDate: day(p.endDate), status: p.status })))
    Promise.all(jobs).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [id, token, editing])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const toggle = (uid) => setForm({ ...form, team: form.team.includes(uid) ? form.team.filter((x) => x !== uid) : [...form.team, uid] })

  async function submit(e) {
    e.preventDefault()
    setError(''); setBusy(true)
    try {
      const { project } = await api(editing ? `/projects/${id}` : '/projects', { method: editing ? 'PATCH' : 'POST', body: form, token })
      navigate(`/projects/${project._id}`)
    } catch (err) { setError(err.message); setBusy(false) }
  }

  if (loading) return <p className="text-sm text-mute">Loading...</p>
  return (
    <div className="max-w-3xl">
      <Link to={editing ? `/projects/${id}` : '/projects'} className="text-sm text-mute hover:text-navy">← Back</Link>
      <h1 className="mt-2 text-2xl font-extrabold text-navy">{editing ? 'Edit project' : 'New project'}</h1>
      <form onSubmit={submit} className="mt-5 grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:grid-cols-2">
        <label className="text-sm font-medium sm:col-span-2">Project name<input className={field} value={form.name} onChange={set('name')} placeholder="Riverside Tower" required /></label>
        <label className="text-sm font-medium">Location<input className={field} value={form.location} onChange={set('location')} placeholder="Kathmandu, Nepal" /></label>
        <label className="text-sm font-medium">Total budget (NPR)<input type="number" min="0" className={field} value={form.budget} onChange={set('budget')} required /></label>
        <label className="text-sm font-medium">Start date<input type="date" className={field} value={form.startDate} onChange={set('startDate')} /></label>
        <label className="text-sm font-medium">End date<input type="date" className={field} value={form.endDate} onChange={set('endDate')} /></label>
        <label className="text-sm font-medium">Client
          <select className={field} value={form.client} onChange={set('client')}>
            <option value="">No client assigned</option>
            {opts.clients.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">Status
          <select className={field} value={form.status} onChange={set('status')}>{Object.entries(STATUS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}</select>
        </label>
        <label className="text-sm font-medium sm:col-span-2">Description<textarea rows={3} className={field} value={form.description} onChange={set('description')} /></label>
        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-medium">Team members</legend>
          {opts.staff.length === 0 ? <p className="mt-2 text-sm text-mute">No project managers or site engineers yet. Add them from the Team page.</p> : (
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {opts.staff.map((s) => (
                <label key={s._id} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
                  <input type="checkbox" checked={form.team.includes(s._id)} onChange={() => toggle(s._id)} /> {s.name} <span className="text-xs text-mute">{ROLE_LABELS[s.role]}</span>
                </label>
              ))}
            </div>
          )}
        </fieldset>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 sm:col-span-2">{error}</p>}
        <div className="flex gap-3 sm:col-span-2">
          <button disabled={busy} className="flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busy && <Loader2 size={16} className="animate-spin" />} {editing ? 'Save changes' : 'Create project'}</button>
          <Link to={editing ? `/projects/${id}` : '/projects'} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy">Cancel</Link>
        </div>
      </form>
    </div>
  )
}

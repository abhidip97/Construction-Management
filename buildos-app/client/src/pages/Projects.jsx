import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, MapPin } from 'lucide-react'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { npr, fmtDate, STATUS } from '../lib/format.js'
import StatusBadge from '../components/StatusBadge.jsx'

export default function Projects() {
  const { token, user } = useAuth()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const canCreate = ['admin', 'project_manager'].includes(user.role)

  useEffect(() => {
    api('/projects', { token }).then((d) => setProjects(d.projects)).catch((e) => setError(e.message)).finally(() => setLoading(false))
  }, [token])

  const shown = useMemo(
    () => projects.filter((p) => (status === 'all' || p.status === status) && `${p.name} ${p.location}`.toLowerCase().includes(q.toLowerCase())),
    [projects, q, status]
  )

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold text-navy">Projects</h1><p className="text-sm text-mute">Manage all your construction projects.</p></div>
        {canCreate && <Link to="/projects/new" className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"><Plus size={16} /> New Project</Link>}
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={16} className="absolute left-3 top-3 text-mute" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects..." className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm" aria-label="Filter by status">
          <option value="all">All statuses</option>
          {Object.entries(STATUS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}
        </select>
      </div>

      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
      {loading ? <p className="mt-6 text-sm text-mute">Loading projects...</p> : shown.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-mute">
          {projects.length === 0 ? (canCreate ? 'No projects yet. Create your first one.' : 'No projects have been assigned to you yet.') : 'No projects match your search.'}
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {shown.map((p) => (
            <li key={p._id}>
              <Link to={`/projects/${p._id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:border-brand/40">
                <div className="min-w-0">
                  <p className="truncate font-bold text-navy">{p.name}</p>
                  <p className="mt-1 flex items-center gap-1 text-sm text-mute"><MapPin size={14} /> {p.location || 'No location'}</p>
                </div>
                <div className="flex items-center gap-6 text-sm">
                  {p.budget !== undefined && <div className="hidden sm:block"><p className="text-xs text-mute">Budget</p><p className="font-semibold">{npr(p.budget)}</p></div>}
                  <div className="hidden md:block"><p className="text-xs text-mute">Timeline</p><p className="font-semibold">{fmtDate(p.startDate)} – {fmtDate(p.endDate)}</p></div>
                  <StatusBadge status={p.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

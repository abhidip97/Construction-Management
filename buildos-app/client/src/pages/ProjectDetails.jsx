import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Pencil, Trash2, MapPin } from 'lucide-react'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { npr, fmtDate } from '../lib/format.js'
import { ROLE_LABELS } from '../lib/roles.js'
import StatusBadge from '../components/StatusBadge.jsx'
import ProgressTab from '../components/ProgressTab.jsx'
import ExpensesTab from '../components/ExpensesTab.jsx'
import TasksTab from '../components/TasksTab.jsx'
import RiskCard from '../components/RiskCard.jsx'
import { Bar } from '../components/ui.jsx'

const Info = ({ label, children }) => <div><dt className="text-xs text-mute">{label}</dt><dd className="mt-0.5 text-sm font-semibold text-navy">{children}</dd></div>

export default function ProjectDetails() {
  const { id } = useParams()
  const { token, user } = useAuth()
  const navigate = useNavigate()
  const [p, setP] = useState(null)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('overview')
  const [progress, setProgress] = useState(null)
  const [risk, setRisk] = useState(null)
  const canEdit = ['admin', 'project_manager'].includes(user.role)

  const loadProgress = () => api(`/projects/${id}/progress`, { token }).then(setProgress).catch((e) => setError(e.message))
  const loadRisk = () => canEdit && api(`/projects/${id}/risk`, { token }).then(setRisk).catch(() => {})
  useEffect(() => { loadRisk(); api(`/projects/${id}`, { token }).then((d) => setP(d.project)).catch((e) => setError(e.message)); loadProgress() }, [id, token])

  async function remove() {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return
    try { await api(`/projects/${id}`, { method: 'DELETE', token }); navigate('/projects') } catch (e) { setError(e.message) }
  }

  if (error) return <div><p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p><Link to="/projects" className="mt-3 inline-block text-sm text-brand">← Back to projects</Link></div>
  if (!p) return <p className="text-sm text-mute">Loading...</p>

  return (
    <div className="max-w-5xl">
      <Link to="/projects" className="text-sm text-mute hover:text-navy">← Projects</Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-3"><h1 className="text-2xl font-extrabold text-navy">{p.name}</h1><StatusBadge status={p.status} /></div>
          <p className="mt-1 flex items-center gap-1 text-sm text-mute"><MapPin size={14} /> {p.location || 'No location'}</p>
        </div>
        {canEdit && (
          <div className="flex gap-2">
            <Link to={`/projects/${id}/edit`} className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"><Pencil size={15} /> Edit</Link>
            {user.role === 'admin' && <button onClick={remove} className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"><Trash2 size={15} /> Delete</button>}
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-1 border-b border-slate-200 text-sm">
        {[['overview', 'Overview'], ['progress', 'Progress'], ...(user.role !== 'client' ? [['tasks', 'Tasks']] : []), ...(canEdit ? [['expenses', 'Expenses']] : [])].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`px-4 py-2 font-semibold ${tab === k ? 'border-b-2 border-brand text-brand' : 'text-mute hover:text-navy'}`}>{l}</button>
        ))}
              </div>

      {tab === 'progress' && progress && <ProgressTab projectId={id} data={progress} reload={() => { loadRisk(); return loadProgress() }} />}
      {tab === 'tasks' && user.role !== 'client' && <TasksTab projectId={id} team={p.team} onChange={loadRisk} />}
      {tab === 'expenses' && canEdit && <ExpensesTab projectId={id} onChange={loadRisk} />}
      {tab === 'overview' && (<>
      {progress && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="mb-2 flex justify-between text-sm"><span className="font-semibold text-navy">Project completion</span><span className="font-bold text-brand">{progress.completion ?? 0}%</span></div>
          <Bar value={progress.completion ?? 0} />
          <p className="mt-2 text-xs text-mute">{progress.milestones.length ? `Average of ${progress.milestones.length} milestones.` : 'No milestones yet. Add them in the Progress tab.'}</p>
        </div>
      )}
      {p.budget !== undefined && (<>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[['Budget', npr(p.budget)], ['Spent', npr(risk?.metrics.spent ?? 0)], ['Remaining', npr(p.budget - (risk?.metrics.spent ?? 0))]].map(([l, v]) => (
          <div key={l} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"><p className="text-sm text-mute">{l}</p><p className="mt-1 text-xl font-extrabold text-navy">{v}</p></div>
        ))}
      </div>
      {risk && <RiskCard data={risk} />}
      </>)}

      <div className="mt-6 grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:grid-cols-2">
        <dl className="space-y-4">
          <Info label="Client">{p.client?.name || 'Not assigned'}</Info>
          <Info label="Timeline">{fmtDate(p.startDate)} – {fmtDate(p.endDate)}</Info>
          <Info label="Description">{p.description || '—'}</Info>
        </dl>
        <div>
          <p className="text-xs text-mute">Team</p>
          {p.team.length === 0 ? <p className="mt-1 text-sm text-mute">No team members assigned.</p> : (
            <ul className="mt-2 space-y-2">{p.team.map((t) => <li key={t._id} className="text-sm"><span className="font-semibold text-navy">{t.name}</span> <span className="text-mute">· {ROLE_LABELS[t.role]}</span></li>)}</ul>
          )}
        </div>
      </div>
      </>)}
    </div>
  )
}

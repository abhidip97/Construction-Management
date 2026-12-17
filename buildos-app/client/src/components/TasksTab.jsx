import { useEffect, useMemo, useState } from 'react'
import { Pencil, Trash2, Loader2, CalendarClock } from 'lucide-react'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { fmtDate } from '../lib/format.js'

const field = 'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'
const STATUS = { todo: 'To do', in_progress: 'In progress', done: 'Done' }
const PRIORITY = { low: ['Low', 'bg-slate-100 text-mute'], medium: ['Medium', 'bg-blue-50 text-brand'], high: ['High', 'bg-red-50 text-red-600'] }
const blank = { title: '', description: '', assignee: '', dueDate: '', priority: 'medium', status: 'todo' }
const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d }
const overdue = (t) => t.status !== 'done' && t.dueDate && new Date(t.dueDate) < startOfToday()

export default function TasksTab({ projectId, team, onChange }) {
  const { token, user } = useAuth()
  const canManage = ['admin', 'project_manager'].includes(user.role)
  const [tasks, setTasks] = useState(null)
  const [form, setForm] = useState(blank)
  const [editing, setEditing] = useState(null)
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const base = `/projects/${projectId}/tasks`

  const load = () => api(base, { token }).then((d) => setTasks(d.tasks)).catch((e) => setError(e.message))
  useEffect(() => { load() }, [projectId, token])
  const run = async (fn) => { setError(''); setBusy(true); try { await fn(); await load(); onChange?.() } catch (e) { setError(e.message) } finally { setBusy(false) } }
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    run(async () => { await api(editing ? `${base}/${editing}` : base, { method: editing ? 'PATCH' : 'POST', body: form, token }); setForm(blank); setEditing(null) })
  }
  const edit = (t) => { setEditing(t._id); setForm({ title: t.title, description: t.description, assignee: t.assignee?._id || '', dueDate: t.dueDate ? t.dueDate.slice(0, 10) : '', priority: t.priority, status: t.status }) }
  const setStatus = (t, status) => run(() => api(`${base}/${t._id}`, { method: 'PATCH', body: { status }, token }))
  const remove = (t) => window.confirm(`Delete task "${t.title}"?`) && run(() => api(`${base}/${t._id}`, { method: 'DELETE', token }))

  const counts = useMemo(() => tasks && ({ todo: tasks.filter((t) => t.status === 'todo').length, in_progress: tasks.filter((t) => t.status === 'in_progress').length, done: tasks.filter((t) => t.status === 'done').length, late: tasks.filter(overdue).length }), [tasks])
  const shown = useMemo(() => (tasks || [])
    .filter((t) => filter === 'all' || (filter === 'overdue' ? overdue(t) : t.status === filter))
    .sort((a, b) => (a.status === 'done') - (b.status === 'done') || (a.dueDate ? +new Date(a.dueDate) : Infinity) - (b.dueDate ? +new Date(b.dueDate) : Infinity)), [tasks, filter])

  if (!tasks) return error ? <p role="alert" className="mt-6 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : <p className="mt-6 text-sm text-mute">Loading tasks...</p>
  return (
    <div className="mt-6 space-y-6">
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-4">
        {[['To do', counts.todo, 'text-navy'], ['In progress', counts.in_progress, 'text-brand'], ['Done', counts.done, 'text-ok'], ['Overdue', counts.late, 'text-red-600']].map(([l, v, c]) => (
          <div key={l} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"><p className="text-sm text-mute">{l}</p><p className={`text-2xl font-extrabold ${c}`}>{v}</p></div>
        ))}
      </div>

      {canManage && (
        <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:grid-cols-3">
          <h2 className="font-bold text-navy sm:col-span-3">{editing ? 'Edit task' : 'Add task'}</h2>
          <label className="text-sm font-medium sm:col-span-3">Title<input className={field} value={form.title} onChange={set('title')} placeholder="Install electrical wiring" required /></label>
          <label className="text-sm font-medium">Assign to
            <select className={field} value={form.assignee} onChange={set('assignee')}><option value="">Unassigned</option>{team.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}</select></label>
          <label className="text-sm font-medium">Due date<input type="date" className={field} value={form.dueDate} onChange={set('dueDate')} /></label>
          <label className="text-sm font-medium">Priority<select className={field} value={form.priority} onChange={set('priority')}>{Object.entries(PRIORITY).map(([v, [l]]) => <option key={v} value={v}>{l}</option>)}</select></label>
          <label className="text-sm font-medium sm:col-span-3">Details<textarea rows={2} className={field} value={form.description} onChange={set('description')} placeholder="Optional" /></label>
          {team.length === 0 && <p className="text-xs text-mute sm:col-span-3">Add team members to this project (Edit project) to assign tasks to them.</p>}
          <div className="flex gap-3 sm:col-span-3">
            <button disabled={busy} className="flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busy && <Loader2 size={16} className="animate-spin" />} {editing ? 'Save changes' : 'Add task'}</button>
            {editing && <button type="button" onClick={() => { setEditing(null); setForm(blank) }} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy">Cancel</button>}
          </div>
        </form>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-card">
        <div className="flex items-center justify-between p-5"><h2 className="font-bold text-navy">Tasks</h2>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" aria-label="Filter tasks"><option value="all">All tasks</option><option value="overdue">Overdue</option>{Object.entries(STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        {shown.length === 0 ? <p className="border-t border-slate-100 p-8 text-center text-sm text-mute">No tasks to show.</p> : (
          <ul>{shown.map((t) => {
            const mine = String(t.assignee?._id) === String(user.id)
            const late = overdue(t)
            return (
              <li key={t._id} className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className={`font-semibold ${t.status === 'done' ? 'text-mute line-through' : 'text-navy'}`}>{t.title}</p>
                  {t.description && <p className="mt-0.5 text-sm text-mute">{t.description}</p>}
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-mute">
                    <span>{t.assignee ? `Assigned to ${t.assignee.name}${mine ? ' (you)' : ''}` : 'Unassigned'}</span>
                    {t.dueDate && <span className={`flex items-center gap-1 ${late ? 'font-semibold text-red-500' : ''}`}><CalendarClock size={12} /> {late ? 'Overdue · ' : 'Due '}{fmtDate(t.dueDate)}</span>}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${PRIORITY[t.priority][1]}`}>{PRIORITY[t.priority][0]}</span>
                {canManage || mine ? (
                  <select value={t.status} onChange={(e) => setStatus(t, e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm" aria-label={`Status of ${t.title}`}>{Object.entries(STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                ) : <span className="text-sm text-mute">{STATUS[t.status]}</span>}
                {canManage && <span className="flex gap-3"><button onClick={() => edit(t)} aria-label="Edit task" className="text-mute hover:text-brand"><Pencil size={15} /></button><button onClick={() => remove(t)} aria-label="Delete task" className="text-mute hover:text-red-600"><Trash2 size={15} /></button></span>}
              </li>
            )
          })}</ul>
        )}
      </section>
    </div>
  )
}

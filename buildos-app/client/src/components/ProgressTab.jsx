import { useState } from 'react'
import { Plus, Pencil, Trash2, Camera, Loader2 } from 'lucide-react'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { fmtDate } from '../lib/format.js'
import { Ring, Bar } from './ui.jsx'

const DEFAULTS = ['Foundation', 'Columns', 'Brickwork', 'Plastering', 'Painting', 'Finishing']
const status = (v) => (v === 100 ? ['Completed', 'bg-green-50 text-ok'] : v > 0 ? ['In Progress', 'bg-blue-50 text-brand'] : ['Not started', 'bg-slate-100 text-mute'])
const field = 'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'
const today = () => new Date().toISOString().slice(0, 10)

export default function ProgressTab({ projectId, data, reload }) {
  const { token, user } = useAuth()
  const canManage = ['admin', 'project_manager'].includes(user.role)
  const canPost = canManage || user.role === 'site_engineer'
  const { milestones, updates, completion } = data
  const [error, setError] = useState('')
  const [newName, setNewName] = useState('')
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({ milestoneId: '', percent: 0, date: today(), description: '', files: [] })

  const run = async (fn) => { setError(''); setBusy(true); try { await fn(); await reload() } catch (e) { setError(e.message) } finally { setBusy(false) } }
  const post = (body) => api(`/projects/${projectId}/milestones`, { method: 'POST', body, token })
  const add = (e) => { e.preventDefault(); if (newName.trim()) run(async () => { await post({ name: newName }); setNewName('') }) }
  const rename = (m) => { const name = window.prompt('Milestone name', m.name); if (name?.trim()) run(() => api(`/projects/${projectId}/milestones/${m._id}`, { method: 'PATCH', body: { name }, token })) }
  const remove = (m) => window.confirm(`Delete "${m.name}" and its update history?`) && run(() => api(`/projects/${projectId}/milestones/${m._id}`, { method: 'DELETE', token }))

  const pick = (id) => setForm({ ...form, milestoneId: id, percent: milestones.find((m) => m._id === id)?.percent ?? 0 })
  const onFiles = (e) => {
    const chosen = [...e.target.files].slice(0, 6)
    if (chosen.some((f) => f.size > 5 * 1024 * 1024)) return setError('Each photo must be under 5 MB.')
    setError(''); setForm({ ...form, files: chosen })
  }
  const submit = (e) => {
    e.preventDefault()
    const fd = new FormData()
    fd.append('milestoneId', form.milestoneId || milestones[0]?._id)
    ;['percent', 'date', 'description'].forEach((k) => fd.append(k, form[k]))
    form.files.forEach((f) => fd.append('photos', f))
    run(async () => { await api(`/projects/${projectId}/updates`, { method: 'POST', body: fd, token }); setForm({ milestoneId: '', percent: 0, date: today(), description: '', files: [] }) })
  }

  return (
    <div className="mt-6 space-y-6">
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center gap-6">
          <Ring value={completion ?? 0} label="Complete" />
          <div className="min-w-0 flex-1"><h2 className="font-bold text-navy">Milestones</h2>
            <p className="text-sm text-mute">{milestones.length ? 'Overall completion is the average of all milestones.' : 'Break the project into milestones to track progress.'}</p></div>
        </div>
        <ul className="mt-5 space-y-3">
          {milestones.map((m) => { const [label, cls] = status(m.percent); return (
            <li key={m._id} className="rounded-xl border border-slate-100 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-navy">{m.name}</span>
                <span className="flex items-center gap-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>{label}</span><span className="w-10 text-right text-sm font-semibold">{m.percent}%</span>
                  {canManage && <><button onClick={() => rename(m)} aria-label={`Rename ${m.name}`} className="text-mute hover:text-brand"><Pencil size={15} /></button>
                    <button onClick={() => remove(m)} aria-label={`Delete ${m.name}`} className="text-mute hover:text-red-600"><Trash2 size={15} /></button></>}</span>
              </div>
              <div className="mt-3"><Bar value={m.percent} color={m.percent === 100 ? 'bg-ok' : 'bg-brand'} /></div>
            </li>) })}
        </ul>
        {canManage && (
          <div className="mt-5 flex flex-wrap gap-3">
            <form onSubmit={add} className="flex min-w-[240px] flex-1 gap-2">
              <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Add a milestone, e.g. Roofing" className={`${field} mt-0`} />
              <button disabled={busy} className="flex items-center gap-1 rounded-lg bg-brand px-4 text-sm font-semibold text-white disabled:opacity-60"><Plus size={16} /> Add</button>
            </form>
            {milestones.length === 0 && <button disabled={busy} onClick={() => run(() => post({ names: DEFAULTS }))} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-navy hover:bg-slate-50">Use standard milestones</button>}
          </div>
        )}
        {!canManage && milestones.length === 0 && <p className="mt-4 text-sm text-mute">No milestones have been set up yet.</p>}
      </section>

      {canPost && milestones.length > 0 && (
        <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:grid-cols-3">
          <h2 className="font-bold text-navy sm:col-span-3">Add progress update</h2>
          <label className="text-sm font-medium">Milestone
            <select className={field} value={form.milestoneId || milestones[0]._id} onChange={(e) => pick(e.target.value)}>{milestones.map((m) => <option key={m._id} value={m._id}>{m.name} ({m.percent}%)</option>)}</select></label>
          <label className="text-sm font-medium">Progress now: {form.percent}%
            <input type="range" min="0" max="100" step="5" value={form.percent} onChange={(e) => setForm({ ...form, percent: e.target.value })} className="mt-3 w-full accent-brand" /></label>
          <label className="text-sm font-medium">Date<input type="date" className={field} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label>
          <label className="text-sm font-medium sm:col-span-3">What was done?<textarea rows={2} className={field} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Columns completed for Block A" /></label>
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 px-4 py-3 text-sm text-mute hover:border-brand sm:col-span-3">
            <Camera size={18} /> {form.files.length ? `${form.files.length} photo(s) selected` : 'Add site photos (up to 6, JPG/PNG/WebP, 5 MB each)'}
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={onFiles} /></label>
          <div className="sm:col-span-3"><button disabled={busy} className="flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busy && <Loader2 size={16} className="animate-spin" />} Post update</button></div>
        </form>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <h2 className="mb-4 font-bold text-navy">Update history</h2>
        {updates.length === 0 ? <p className="text-sm text-mute">No updates yet.</p> : (
          <ul className="space-y-5">{updates.map((u) => (
            <li key={u._id} className="border-l-2 border-brand/30 pl-4">
              <p className="text-sm"><span className="font-semibold text-navy">{u.milestone?.name || 'Deleted milestone'}</span> <span className="text-mute">{u.previousPercent}% → {u.percent}%</span></p>
              {u.description && <p className="mt-1 text-sm">{u.description}</p>}
              <p className="mt-1 text-xs text-mute">{fmtDate(u.date)} · {u.createdBy?.name || 'Unknown'}</p>
              {u.photos.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{u.photos.map((src) => <a key={src} href={src} target="_blank" rel="noreferrer"><img src={src} alt="Site progress" className="h-20 w-28 rounded-lg object-cover" loading="lazy" /></a>)}</div>}
            </li>))}</ul>
        )}
      </section>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { FolderKanban, CheckCircle2, AlertTriangle, MapPin, CalendarClock, Camera } from 'lucide-react'
import { fmtDate, daysLabel, timelinePct } from '../lib/format.js'
import { ROLE_LABELS } from '../lib/roles.js'
import StatusBadge from './StatusBadge.jsx'

// Dashboard for clients (read-only portal) and site engineers (assigned projects).
export default function FieldDashboard({ data, user }) {
  const { summary: s, projects } = data
  const isClient = user.role === 'client'
  const stats = [
    [FolderKanban, isClient ? 'Your Projects' : 'Assigned Projects', s.total, 'bg-blue-50 text-brand'],
    [CheckCircle2, 'On Track', s.on_track, 'bg-green-50 text-ok'],
    [AlertTriangle, 'Delayed', s.delayed, 'bg-orange-50 text-orange-500'],
  ]
  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">{isClient ? 'Client Portal' : 'My Dashboard'}</h1>
        <p className="text-sm text-mute">Welcome, {user.name}. {isClient ? 'Follow the progress of your projects here.' : 'These are the projects you are assigned to.'}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(([I, l, v, c]) => (
          <div key={l} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
            <span className={`grid h-9 w-9 place-items-center rounded-lg ${c}`}><I size={18} /></span>
            <p className="mt-3 text-sm text-mute">{l}</p><p className="text-xl font-extrabold text-navy">{v}</p>
          </div>
        ))}
      </div>

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-mute">
          {isClient ? 'No projects are linked to your account yet. Your company will add you to a project.' : 'You have not been assigned to any project yet.'}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {projects.map((p) => {
            const real = p.completion != null
            const pct = real ? p.completion : timelinePct(p.startDate, p.endDate)
            const left = p.endDate ? Math.ceil((new Date(p.endDate) - Date.now()) / 864e5) : null
            return (
              <Link key={p._id} to={`/projects/${p._id}`} className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:border-brand/40">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0"><p className="truncate text-lg font-bold text-navy">{p.name}</p><p className="mt-1 flex items-center gap-1 text-sm text-mute"><MapPin size={14} /> {p.location || 'No location'}</p></div>
                  <StatusBadge status={p.status} />
                </div>
                {pct !== null && (
                  <div className="mt-5">
                    <div className="mb-1.5 flex justify-between text-xs text-mute"><span>{real ? 'Construction progress' : 'Schedule elapsed'}</span><span>{pct}%</span></div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} /></div>
                  </div>
                )}
                <p className="mt-4 flex items-center gap-2 text-sm text-mute"><CalendarClock size={15} /> {fmtDate(p.startDate)} – {fmtDate(p.endDate)}{left !== null && p.status !== 'completed' && <span className={`font-medium ${left < 0 ? 'text-red-500' : 'text-navy'}`}>· {daysLabel(left)}</span>}</p>
                {p.team.length > 0 && <p className="mt-3 text-xs text-mute">Team: {p.team.map((t) => `${t.name} (${ROLE_LABELS[t.role]})`).join(', ')}</p>}
                {!isClient && p.client && <p className="mt-1 text-xs text-mute">Client: {p.client}</p>}
              </Link>
            )
          })}
        </div>
      )}

      {data.myTasks && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <h2 className="mb-3 font-bold text-navy">My Open Tasks</h2>
          {data.myTasks.length === 0 ? <p className="text-sm text-mute">No open tasks assigned to you.</p> : (
            <ul className="divide-y divide-slate-100">{data.myTasks.map((t) => (
              <li key={t._id}><Link to={`/projects/${t.projectId}`} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div className="min-w-0"><p className="truncate text-sm font-semibold text-navy">{t.title}</p><p className="text-xs text-mute">{t.project}</p></div>
                <span className={`text-xs font-medium ${t.overdue ? 'text-red-500' : 'text-mute'}`}>{t.dueDate ? `${t.overdue ? 'Overdue \u00b7 ' : 'Due '}${fmtDate(t.dueDate)}` : 'No due date'}</span>
              </Link></li>
            ))}</ul>
          )}
        </section>
      )}
      {data.latestPhotos?.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <h2 className="mb-3 font-bold text-navy">Latest Photos</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {data.latestPhotos.map((ph, i) => (
              <a key={i} href={ph.url} target="_blank" rel="noreferrer"><img src={ph.url} alt={ph.project} className="aspect-[4/3] w-full rounded-xl object-cover" /><p className="mt-1 truncate text-xs text-mute">{ph.project} · {fmtDate(ph.date)}</p></a>
            ))}
          </div>
        </section>
      )}
      <div className={`${data.latestPhotos?.length ? 'hidden' : 'flex'} items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-mute shadow-card`}>
        <Camera size={18} className="mt-0.5 shrink-0 text-brand" />
        <p>{isClient ? 'Milestone progress and site photographs will appear here once your team starts posting progress updates.' : 'Milestone updates, daily reports and site photographs are coming in the next release.'}</p>
      </div>
    </div>
  )
}

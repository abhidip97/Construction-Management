import { useEffect, useMemo, useState } from 'react'
import { Building2, Activity, PauseCircle, Users, FolderKanban, UserPlus, Search } from 'lucide-react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { fmtDate, timeAgo } from '../lib/format.js'

const recent = (d) => d && Date.now() - new Date(d) < 7 * 864e5

export default function Platform() {
  const { token } = useAuth()
  const [stats, setStats] = useState(null)
  const [companies, setCompanies] = useState([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('all')

  const load = () =>
    Promise.all([api('/platform/stats', { token }), api('/platform/companies', { token })])
      .then(([s, c]) => { setStats(s); setCompanies(c.companies) })
      .catch((e) => setError(e.message))
  useEffect(() => { load() }, [token])

  async function act(fn) {
    setError(''); setNotice('')
    try { await fn(); await load() } catch (e) { setError(e.message) }
  }
  const toggle = (c) => act(() => api(`/platform/companies/${c.id}/status`, { method: 'PATCH', body: { status: c.status === 'active' ? 'suspended' : 'active' }, token }))
  const remove = (c) => window.confirm(`Delete "${c.name}" with all its ${c.users} users and ${c.projects} projects? This cannot be undone.`) &&
    act(() => api(`/platform/companies/${c.id}`, { method: 'DELETE', token }))
  const reset = (c) => {
    const password = window.prompt(`New temporary password for ${c.owner?.email} (min 8 characters):`)
    if (password) act(async () => setNotice((await api(`/platform/companies/${c.id}/reset-owner-password`, { method: 'POST', body: { password }, token })).message))
  }

  const shown = useMemo(() => companies.filter((c) => {
    const text = `${c.name} ${c.owner?.name || ''} ${c.owner?.email || ''}`.toLowerCase().includes(q.toLowerCase())
    const f = filter === 'all' || (filter === 'suspended' && c.status === 'suspended') ||
      (filter === 'active' && c.status === 'active' && recent(c.lastSeen)) || (filter === 'inactive' && c.status === 'active' && !recent(c.lastSeen))
    return text && f
  }), [companies, q, filter])

  if (!stats) return error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : <p className="text-sm text-mute">Loading platform...</p>

  const cards = [
    [Building2, 'Registered Companies', stats.companies, `+${stats.new7} this week · +${stats.new30} in 30 days`, 'bg-blue-50 text-brand'],
    [Activity, 'Active Companies', stats.activeCompanies7d, 'Used in the last 7 days', 'bg-green-50 text-ok'],
    [PauseCircle, 'Suspended', stats.suspended, 'Blocked from logging in', 'bg-orange-50 text-orange-500'],
    [Users, 'Total Users', stats.users, `${stats.activeUsers24h} active today · ${stats.activeUsers7d} this week`, 'bg-slate-100 text-navy'],
    [FolderKanban, 'Total Projects', stats.projects, 'Across all companies', 'bg-blue-50 text-brand'],
    [UserPlus, 'Signups (14 days)', stats.signups.reduce((s, d) => s + d.count, 0), 'New companies', 'bg-green-50 text-ok'],
  ]

  return (
    <div className="max-w-6xl space-y-6">
      <div><h1 className="text-2xl font-extrabold text-navy">Platform</h1><p className="text-sm text-mute">Every company registered on BuildOS and how they are using it.</p></div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([I, l, v, sub, c]) => (
          <div key={l} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
            <span className={`grid h-9 w-9 place-items-center rounded-lg ${c}`}><I size={18} /></span>
            <p className="mt-3 text-sm text-mute">{l}</p><p className="text-2xl font-extrabold text-navy">{v}</p><p className="mt-0.5 text-xs text-mute">{sub}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <h2 className="mb-3 font-bold text-navy">New companies per day</h2>
        <div className="h-40"><ResponsiveContainer><BarChart data={stats.signups}><CartesianGrid vertical={false} stroke="#E2E8F0" /><XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={11} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} width={28} /><Tooltip /><Bar dataKey="count" name="Companies" fill="#2563EB" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>
      </section>

      <section>
        <div className="mb-3 flex flex-wrap gap-3">
          <div className="relative min-w-[220px] flex-1"><Search size={16} className="absolute left-3 top-3 text-mute" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search company, owner or email..." className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" /></div>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm" aria-label="Filter companies">
            <option value="all">All companies</option><option value="active">Active (7 days)</option><option value="inactive">Inactive</option><option value="suspended">Suspended</option>
          </select>
        </div>
        {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        {notice && <p className="mb-3 rounded-lg bg-green-50 px-3 py-2 text-sm text-ok">{notice}</p>}
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead className="border-b border-slate-100 text-mute"><tr>{['Company', 'Owner', 'Users', 'Projects', 'Last active', 'Registered', 'Status', ''].map((h) => <th key={h} className="p-4 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {shown.length === 0 && <tr><td colSpan={8} className="p-8 text-center text-mute">No companies match.</td></tr>}
              {shown.map((c) => (
                <tr key={c.id} className="border-t border-slate-100">
                  <td className="p-4 font-semibold text-navy">{c.name}</td>
                  <td><p>{c.owner?.name || '—'}</p><p className="text-xs text-mute">{c.owner?.email}</p></td>
                  <td>{c.users}</td><td>{c.projects}</td>
                  <td className="text-mute">{c.lastSeen ? timeAgo(c.lastSeen) : 'Never'}</td>
                  <td className="text-mute">{fmtDate(c.createdAt)}</td>
                  <td>{c.status === 'suspended' ? <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-600">Suspended</span>
                    : recent(c.lastSeen) ? <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-ok">Active</span>
                    : <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-mute">Inactive</span>}</td>
                  <td className="whitespace-nowrap pr-4 text-right">
                    <button onClick={() => toggle(c)} className="font-semibold text-brand hover:underline">{c.status === 'active' ? 'Suspend' : 'Activate'}</button>
                    <button onClick={() => reset(c)} className="ml-3 font-semibold text-brand hover:underline">Reset password</button>
                    <button onClick={() => remove(c)} className="ml-3 font-semibold text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

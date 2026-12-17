import { Link } from 'react-router-dom'
import { FolderKanban, Activity, AlertTriangle, Wallet, Percent, Plus, Clock, Users, MapPin } from 'lucide-react'
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { npr, fmtDate, timeAgo, daysLabel, STATUS, CATS, CAT_COLORS } from '../lib/format.js'
import { ROLE_LABELS } from '../lib/roles.js'
import StatusBadge from './StatusBadge.jsx'

const COLORS = { planning: '#93C5FD', on_track: '#16A34A', delayed: '#F59E0B', completed: '#94A3B8' }
const compact = (v) => (v >= 1e6 ? `${v / 1e6}M` : v >= 1e3 ? `${v / 1e3}K` : v)
const Card = ({ title, action, children, className = '' }) => (
  <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-card ${className}`}>
    <div className="mb-4 flex items-center justify-between"><h2 className="font-bold text-navy">{title}</h2>{action}</div>{children}
  </section>
)
const Empty = ({ children }) => <p className="py-6 text-center text-sm text-mute">{children}</p>

export default function AdminDashboard({ data, user }) {
  const { summary: s, projects, endingSoon, budgetByProject, activity, team, spending, atRisk } = data
  const stats = [
    [FolderKanban, 'Total Projects', s.total, 'bg-blue-50 text-brand'],
    [Activity, 'Active Projects', s.active, 'bg-green-50 text-ok', `${s.tasksOpen} open tasks · ${s.tasksOverdue} overdue`],
    [AlertTriangle, 'Delayed', s.delayed, 'bg-orange-50 text-orange-500'],
    [Percent, 'Avg Completion', s.avgCompletion == null ? '\u2014' : `${s.avgCompletion}%`, 'bg-green-50 text-ok'],
    [Wallet, 'Total Budget', npr(s.budget), 'bg-slate-100 text-navy', `${npr(s.spent)} spent`],
  ]
  const pie = Object.keys(COLORS).map((k) => ({ key: k, name: STATUS[k].label, value: s[k] })).filter((d) => d.value > 0)

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold text-navy">Dashboard</h1><p className="text-sm text-mute">Welcome back, {user.name}. Here is an overview of {user.company?.name}.</p></div>
        <Link to="/projects/new" className="flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"><Plus size={16} /> New Project</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map(([I, l, v, c, sub]) => (
          <div key={l} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
            <span className={`grid h-9 w-9 place-items-center rounded-lg ${c}`}><I size={18} /></span>
            <p className="mt-3 text-sm text-mute">{l}</p><p className="text-xl font-extrabold text-navy">{v}</p>{sub && <p className="mt-0.5 text-xs text-mute">{sub}</p>}
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card title="Project Status" className="lg:col-span-2">
          {s.total === 0 ? <Empty>No projects yet.</Empty> : (
            <div className="flex items-center gap-5">
              <div className="relative h-40 w-40 shrink-0">
                <ResponsiveContainer><PieChart><Pie data={pie} dataKey="value" innerRadius={50} outerRadius={72} paddingAngle={2} stroke="none">{pie.map((d) => <Cell key={d.key} fill={COLORS[d.key]} />)}</Pie></PieChart></ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 grid place-items-center text-center"><div><p className="text-2xl font-extrabold text-navy">{s.total}</p><p className="text-[11px] text-mute">projects</p></div></div>
              </div>
              <ul className="space-y-2 text-sm">{Object.keys(COLORS).map((k) => <li key={k} className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: COLORS[k] }} />{STATUS[k].label} <span className="text-mute">{s[k]}</span></li>)}</ul>
            </div>
          )}
        </Card>
        <Card title="Budget by Project" className="lg:col-span-3">
          {budgetByProject.length === 0 ? <Empty>Budgets will appear here.</Empty> : (
            <div className="h-56"><ResponsiveContainer><BarChart data={budgetByProject} layout="vertical" margin={{ left: 8 }}>
              <CartesianGrid horizontal={false} stroke="#E2E8F0" /><XAxis type="number" tickFormatter={compact} tickLine={false} axisLine={false} fontSize={12} />
              <YAxis type="category" dataKey="name" width={110} tickLine={false} axisLine={false} fontSize={12} tickFormatter={(n) => (n.length > 14 ? n.slice(0, 13) + '…' : n)} />
              <Tooltip formatter={(v) => npr(v)} /><Bar dataKey="budget" name="Budget" fill="#93C5FD" radius={[0, 4, 4, 0]} barSize={9} /><Bar dataKey="spent" name="Spent" fill="#2563EB" radius={[0, 4, 4, 0]} barSize={9} />
            </BarChart></ResponsiveContainer></div>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Monthly Expenses">
          <div className="h-44"><ResponsiveContainer><BarChart data={spending.monthly}><CartesianGrid vertical={false} stroke="#E2E8F0" /><XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} /><YAxis tickFormatter={compact} tickLine={false} axisLine={false} fontSize={12} width={40} /><Tooltip formatter={(v) => npr(v)} /><Bar dataKey="amount" name="Spent" fill="#2563EB" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>
        </Card>
        <Card title="Expenses by Category">
          {spending.byCategory.length === 0 ? <Empty>No expenses recorded yet.</Empty> : (
            <div className="flex items-center gap-4">
              <div className="h-36 w-36 shrink-0"><ResponsiveContainer><PieChart><Pie data={spending.byCategory} dataKey="amount" nameKey="category" innerRadius={40} outerRadius={64} paddingAngle={2} stroke="none">{spending.byCategory.map((c) => <Cell key={c.category} fill={CAT_COLORS[c.category]} />)}</Pie><Tooltip formatter={(v) => npr(v)} /></PieChart></ResponsiveContainer></div>
              <ul className="space-y-2 text-sm">{spending.byCategory.map((c) => <li key={c.category} className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: CAT_COLORS[c.category] }} />{CATS[c.category]}</li>)}</ul>
            </div>
          )}
        </Card>
        <Card title="Needs Attention">
          {atRisk.length === 0 ? <Empty>No projects at risk right now.</Empty> : (
            <ul className="space-y-3">{atRisk.map((p) => (
              <li key={p._id}><Link to={`/projects/${p._id}`} className="block">
                <div className="flex items-center justify-between gap-2"><p className="truncate text-sm font-semibold text-navy">{p.name}</p><span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${p.level === 'high' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}>{p.level === 'high' ? 'High' : 'Medium'} · {p.score}</span></div>
                <p className="mt-0.5 text-xs text-mute">{p.message}</p>
              </Link></li>
            ))}</ul>
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Recent Projects" className="lg:col-span-2" action={<Link to="/projects" className="text-sm font-semibold text-brand">View all</Link>}>
          {projects.length === 0 ? <Empty>Create your first project to get started.</Empty> : (
            <ul className="divide-y divide-slate-100">
              {projects.map((p) => (
                <li key={p._id}><Link to={`/projects/${p._id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 hover:opacity-80">
                  <div className="min-w-0"><p className="truncate font-semibold text-navy">{p.name}</p><p className="flex items-center gap-1 text-xs text-mute"><MapPin size={12} /> {p.location || 'No location'} · {fmtDate(p.endDate)}</p></div>
                  <div className="flex items-center gap-4">{p.completion != null && <span className="text-xs text-mute">{p.completion}% complete</span>}<span className="text-sm font-semibold">{npr(p.budget)}</span><StatusBadge status={p.status} /></div>
                </Link></li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Upcoming Deadlines">
          {endingSoon.length === 0 ? <Empty>No deadlines in the next 30 days.</Empty> : (
            <ul className="space-y-3">{endingSoon.map((p) => (
              <li key={p._id}><Link to={`/projects/${p._id}`} className="flex items-start gap-3"><Clock size={16} className={`mt-0.5 shrink-0 ${p.daysLeft < 0 ? 'text-red-500' : 'text-brand'}`} />
                <div><p className="text-sm font-semibold text-navy">{p.name}</p><p className={`text-xs ${p.daysLeft < 0 ? 'text-red-500' : 'text-mute'}`}>{daysLabel(p.daysLeft)} · {fmtDate(p.endDate)}</p></div></Link></li>
            ))}</ul>
          )}
        </Card>
      </div>

      <div className={`grid gap-6 ${team ? 'lg:grid-cols-3' : ''}`}>
        <Card title="Recent Activity" className={team ? 'lg:col-span-2' : ''}>
          {activity.length === 0 ? <Empty>Activity will show up here.</Empty> : (
            <ul className="space-y-3">{activity.map((a, i) => (
              <li key={i} className="flex items-center justify-between gap-3 text-sm"><span className="flex items-center gap-3"><span className={`h-2 w-2 rounded-full ${a.kind === 'team' ? 'bg-ok' : 'bg-brand'}`} />{a.text}</span><span className="shrink-0 text-xs text-mute">{timeAgo(a.at)}</span></li>
            ))}</ul>
          )}
        </Card>
        {team && (
          <Card title="Team" action={<Link to="/team" className="text-sm font-semibold text-brand">Manage</Link>}>
            <ul className="space-y-3">{Object.entries(ROLE_LABELS).map(([k, l]) => (
              <li key={k} className="flex items-center justify-between text-sm"><span className="flex items-center gap-2 text-mute"><Users size={15} />{l}s</span><span className="font-semibold text-navy">{team[k]}</span></li>
            ))}</ul>
          </Card>
        )}
      </div>
    </div>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { Pencil, Trash2, Loader2, AlertTriangle } from 'lucide-react'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { npr, fmtDate, CATS, CAT_COLORS } from '../lib/format.js'
import { Bar } from './ui.jsx'

const field = 'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20'
const blank = () => ({ date: new Date().toISOString().slice(0, 10), category: 'material', vendor: '', amount: '', status: 'paid', description: '' })

export default function ExpensesTab({ projectId, onChange }) {
  const { token } = useAuth()
  const [data, setData] = useState(null)
  const [form, setForm] = useState(blank())
  const [editing, setEditing] = useState(null)
  const [cat, setCat] = useState('all')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = () => api(`/projects/${projectId}/expenses`, { token }).then(setData).catch((e) => setError(e.message))
  useEffect(() => { load() }, [projectId, token])
  const base = `/projects/${projectId}/expenses`
  const run = async (fn) => { setError(''); setBusy(true); try { await fn(); await load(); onChange?.() } catch (e) { setError(e.message) } finally { setBusy(false) } }
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    run(async () => {
      await api(editing ? `${base}/${editing}` : base, { method: editing ? 'PATCH' : 'POST', body: form, token })
      setForm(blank()); setEditing(null)
    })
  }
  const edit = (x) => { setEditing(x._id); setForm({ date: x.date.slice(0, 10), category: x.category, vendor: x.vendor, amount: x.amount, status: x.status, description: x.description }) }
  const toggle = (x) => run(() => api(`${base}/${x._id}`, { method: 'PATCH', body: { status: x.status === 'paid' ? 'pending' : 'paid' }, token }))
  const remove = (x) => window.confirm(`Delete this ${npr(x.amount)} expense?`) && run(() => api(`${base}/${x._id}`, { method: 'DELETE', token }))

  const shown = useMemo(() => (data ? data.expenses.filter((x) => cat === 'all' || x.category === cat) : []), [data, cat])
  if (!data) return error ? <p role="alert" className="mt-6 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p> : <p className="mt-6 text-sm text-mute">Loading expenses...</p>
  const s = data.summary
  const over = s.utilization >= 100, warn = s.utilization >= 80

  return (
    <div className="mt-6 space-y-6">
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        {[['Budget', s.budget, 'text-navy'], ['Spent', s.spent, 'text-orange-500'], ['Remaining', s.remaining, s.remaining < 0 ? 'text-red-600' : 'text-ok']].map(([l, v, c]) => (
          <div key={l} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"><p className="text-sm text-mute">{l}</p><p className={`mt-1 text-xl font-extrabold ${c}`}>{npr(v)}</p></div>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <div className="mb-2 flex justify-between text-sm"><span className="font-semibold text-navy">Budget utilization</span><span className="font-bold text-brand">{s.utilization}%</span></div>
        <Bar value={Math.min(100, s.utilization)} color={over ? 'bg-red-500' : warn ? 'bg-orange-500' : 'bg-brand'} />
        <p className="mt-2 text-xs text-mute">Paid {npr(s.paid)} · Pending {npr(s.pending)}</p>
        {warn && <p className={`mt-3 flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${over ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}><AlertTriangle size={16} /> {over ? 'This project has exceeded its budget.' : 'More than 80% of the budget has been used.'}</p>}
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          {s.byCategory.map((c) => (
            <div key={c.category} className="rounded-xl border border-slate-100 p-3"><p className="flex items-center gap-2 text-xs text-mute"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: CAT_COLORS[c.category] }} />{CATS[c.category]}</p><p className="mt-1 text-sm font-bold text-navy">{npr(c.amount)}</p></div>
          ))}
        </div>
      </section>

      <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:grid-cols-3">
        <h2 className="font-bold text-navy sm:col-span-3">{editing ? 'Edit expense' : 'Add expense'}</h2>
        <label className="text-sm font-medium">Date<input type="date" className={field} value={form.date} onChange={set('date')} required /></label>
        <label className="text-sm font-medium">Category<select className={field} value={form.category} onChange={set('category')}>{Object.entries(CATS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label className="text-sm font-medium">Amount (NPR)<input type="number" min="1" step="any" className={field} value={form.amount} onChange={set('amount')} required /></label>
        <label className="text-sm font-medium">Vendor<input className={field} value={form.vendor} onChange={set('vendor')} placeholder="ABC Cement" /></label>
        <label className="text-sm font-medium">Status<select className={field} value={form.status} onChange={set('status')}><option value="paid">Paid</option><option value="pending">Pending</option></select></label>
        <label className="text-sm font-medium">Note<input className={field} value={form.description} onChange={set('description')} placeholder="Optional" /></label>
        <div className="flex gap-3 sm:col-span-3">
          <button disabled={busy} className="flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busy && <Loader2 size={16} className="animate-spin" />} {editing ? 'Save changes' : 'Add expense'}</button>
          {editing && <button type="button" onClick={() => { setEditing(null); setForm(blank()) }} className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy">Cancel</button>}
        </div>
      </form>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-card">
        <div className="flex items-center justify-between p-5"><h2 className="font-bold text-navy">Transactions</h2>
          <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" aria-label="Filter by category"><option value="all">All categories</option>{Object.entries(CATS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-y border-slate-100 text-mute"><tr>{['Date', 'Vendor', 'Category', 'Amount', 'Status', ''].map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {shown.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-mute">No expenses recorded yet.</td></tr>}
              {shown.map((x) => (
                <tr key={x._id} className="border-b border-slate-100 last:border-0">
                  <td className="px-5 py-3 text-mute">{fmtDate(x.date)}</td>
                  <td><p className="font-medium text-navy">{x.vendor || '—'}</p>{x.description && <p className="text-xs text-mute">{x.description}</p>}</td>
                  <td>{CATS[x.category]}</td><td className="font-semibold">{npr(x.amount)}</td>
                  <td><button onClick={() => toggle(x)} title="Click to change" className={`rounded-full px-2.5 py-1 text-xs font-semibold ${x.status === 'paid' ? 'bg-green-50 text-ok' : 'bg-amber-50 text-amber-600'}`}>{x.status === 'paid' ? 'Paid' : 'Pending'}</button></td>
                  <td className="whitespace-nowrap pr-5 text-right"><button onClick={() => edit(x)} aria-label="Edit expense" className="text-mute hover:text-brand"><Pencil size={15} /></button><button onClick={() => remove(x)} aria-label="Delete expense" className="ml-3 text-mute hover:text-red-600"><Trash2 size={15} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

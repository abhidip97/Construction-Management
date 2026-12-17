export const npr = (n) => 'NPR ' + Number(n || 0).toLocaleString('en-US')
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—')
export const STATUS = {
  planning: { label: 'Planning', cls: 'bg-blue-50 text-brand' },
  on_track: { label: 'On Track', cls: 'bg-green-50 text-ok' },
  delayed: { label: 'Delayed', cls: 'bg-orange-50 text-orange-600' },
  completed: { label: 'Completed', cls: 'bg-slate-100 text-mute' },
}

export function timeAgo(d) {
  const s = Math.max(1, Math.floor((Date.now() - new Date(d)) / 1000))
  if (s < 60) return 'just now'
  const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`
  const days = Math.floor(h / 24); return days < 30 ? `${days}d ago` : fmtDate(d)
}
export const daysLabel = (n) => (n < 0 ? `Overdue by ${-n} day${n === -1 ? '' : 's'}` : n === 0 ? 'Due today' : `${n} day${n === 1 ? '' : 's'} left`)
export const timelinePct = (start, end) => {
  if (!start || !end) return null
  const t = (Date.now() - new Date(start)) / (new Date(end) - new Date(start))
  return Math.round(Math.min(1, Math.max(0, t)) * 100)
}

export const CATS = { material: 'Material', labor: 'Labor', equipment: 'Equipment', other: 'Other' }
export const CAT_COLORS = { material: '#2563EB', labor: '#16A34A', equipment: '#F59E0B', other: '#94A3B8' }

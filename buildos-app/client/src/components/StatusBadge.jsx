import { STATUS } from '../lib/format.js'

export default function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.planning
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${s.cls}`}>{s.label}</span>
}

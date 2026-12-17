import { ShieldAlert, AlertTriangle, Info } from 'lucide-react'

const LEVEL = { low: ['Low risk', 'bg-green-50 text-ok', 'bg-ok'], medium: ['Medium risk', 'bg-orange-50 text-orange-600', 'bg-orange-500'], high: ['High risk', 'bg-red-50 text-red-600', 'bg-red-500'] }
const SEV = { danger: 'text-red-600', warning: 'text-orange-500', info: 'text-brand' }
const pct = (v) => (v == null ? '—' : `${v}%`)
const gap = (v) => (v == null ? '—' : `${v > 0 ? '+' : ''}${v} pts`)

export default function RiskCard({ data }) {
  const { metrics: m, risk, alerts } = data
  const lv = LEVEL[risk.level]
  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-bold text-navy"><ShieldAlert size={18} className="text-brand" /> Risk assessment</h2>
        {lv && <span className={`rounded-full px-3 py-1 text-xs font-semibold ${lv[1]}`}>{lv[0]} · {risk.score}/100</span>}
      </div>

      {risk.available ? (
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${lv[2]}`} style={{ width: `${risk.score}%` }} /></div>
      ) : <p className="mt-3 text-sm text-mute">{risk.reason}</p>}

      <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-5">
        {[['Time elapsed', pct(m.elapsed)], ['Completion', pct(m.completion)], ['Budget used', pct(m.utilization)], ['Schedule gap', gap(m.scheduleGap)], ['Cost gap', gap(m.costGap)]].map(([l, v]) => (
          <div key={l}><dt className="text-xs text-mute">{l}</dt><dd className="font-semibold text-navy">{v}</dd></div>
        ))}
      </dl>

      {alerts.length > 0 && (
        <ul className="mt-5 space-y-2">{alerts.map((a) => (
          <li key={a.rule} className="flex items-start gap-2 text-sm">{a.severity === 'info' ? <Info size={16} className={`mt-0.5 shrink-0 ${SEV.info}`} /> : <AlertTriangle size={16} className={`mt-0.5 shrink-0 ${SEV[a.severity]}`} />}<span>{a.message}</span></li>
        ))}</ul>
      )}

      {risk.available && (
        <details className="mt-5 text-sm">
          <summary className="cursor-pointer font-semibold text-brand">How was this calculated?</summary>
          <p className="mt-2 text-mute">Fuzzy logic combines the schedule gap (time elapsed minus completion) and the cost gap (budget used minus completion). Each rule below fired with the strength shown, and the weighted result is converted to a 0–100 score. The alerts above come from a separate forward-chaining rule engine.</p>
          <ul className="mt-2 space-y-1">{risk.fired.map((f, i) => <li key={i} className="text-mute">{f.text} → <span className="font-medium text-navy">{f.result}</span> risk (strength {f.strength})</li>)}</ul>
        </details>
      )}
    </section>
  )
}

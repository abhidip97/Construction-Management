import { forwardChain } from './alerts.js'

// ---------- Fuzzy logic (Mamdani) ----------
const tri = (a, b, c) => (x) => (x <= a || x >= c ? 0 : x < b ? (x - a) / (b - a) : (c - x) / (c - b))
const trap = (a, b, c, d) => (x) => (x < a || x > d ? 0 : x < b ? (x - a) / (b - a) : x <= c ? 1 : (d - x) / (d - c))

// Inputs are "gaps" in percentage points (time elapsed minus completion, budget used minus completion).
const GAP = { low: trap(-100, -100, 0, 10), mid: tri(5, 15, 30), high: trap(20, 35, 100, 100) }
const LABEL = { schedule: { low: 'On time', mid: 'Slipping', high: 'Behind' }, cost: { low: 'On budget', mid: 'Overrunning', high: 'Severely over' } }
const OUT = { low: trap(0, 0, 20, 40), medium: tri(30, 50, 70), high: trap(60, 80, 100, 100) }

const COMBINED = [
  ['low', 'low', 'low'], ['low', 'mid', 'medium'], ['low', 'high', 'high'],
  ['mid', 'low', 'medium'], ['mid', 'mid', 'high'], ['mid', 'high', 'high'],
  ['high', 'low', 'high'], ['high', 'mid', 'high'], ['high', 'high', 'high'],
]
const SINGLE = [['low', 'low'], ['mid', 'medium'], ['high', 'high']]
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const r1 = (x) => (x == null ? null : Math.round(x * 10) / 10)

export function metrics(p, completion, spent, overdueTasks = 0) {
  const now = Date.now()
  const start = p.startDate && +new Date(p.startDate)
  const end = p.endDate && +new Date(p.endDate)
  const elapsed = start && end && end > start ? clamp(((now - start) / (end - start)) * 100, 0, 100) : null
  const utilization = p.budget > 0 ? (spent / p.budget) * 100 : null
  return {
    budget: p.budget, spent, remaining: p.budget - spent, completion, overdueTasks,
    elapsed: r1(elapsed), utilization: r1(utilization),
    scheduleGap: elapsed != null && completion != null ? r1(elapsed - completion) : null,
    costGap: utilization != null && completion != null ? r1(utilization - completion) : null,
    overdueDays: end && now > end && p.status !== 'completed' ? Math.ceil((now - end) / 864e5) : 0,
  }
}

export function fuzzyRisk(scheduleGap, costGap) {
  const s = scheduleGap == null ? null : clamp(scheduleGap, -100, 100)
  const c = costGap == null ? null : clamp(costGap, -100, 100)
  if (s == null && c == null) return { available: false, level: 'none', reason: 'Add milestones in the Progress tab to enable risk analysis.' }

  const rules = []
  if (s != null && c != null)
    COMBINED.forEach(([a, b, out]) => rules.push({ out, strength: Math.min(GAP[a](s), GAP[b](c)), text: `Schedule is ${LABEL.schedule[a]} AND cost is ${LABEL.cost[b]}` }))
  else {
    const [kind, x] = s != null ? ['schedule', s] : ['cost', c]
    SINGLE.forEach(([a, out]) => rules.push({ out, strength: GAP[a](x), text: `${kind === 'schedule' ? 'Schedule' : 'Cost'} is ${LABEL[kind][a]}` }))
  }
  const active = rules.filter((r) => r.strength > 0)

  // Centroid defuzzification over the 0-100 risk axis
  let num = 0, den = 0
  for (let x = 0; x <= 100; x++) {
    const mu = Math.max(0, ...active.map((r) => Math.min(r.strength, OUT[r.out](x))))
    num += x * mu; den += mu
  }
  const score = den ? Math.round(num / den) : 0
  return {
    available: true, score, level: score < 35 ? 'low' : score < 65 ? 'medium' : 'high',
    fired: active.map((r) => ({ text: r.text, result: r.out, strength: Math.round(r.strength * 100) / 100 })).sort((a, b) => b.strength - a.strength),
  }
}

export function analyze(project, completion, spent, overdueTasks = 0) {
  const m = metrics(project, completion, spent, overdueTasks)
  const done = project.status === 'completed'
  const risk = done ? { available: false, level: 'none', reason: 'This project is completed.' } : fuzzyRisk(m.scheduleGap, m.costGap)
  return { metrics: m, risk, alerts: done ? [] : forwardChain(m, risk) }
}

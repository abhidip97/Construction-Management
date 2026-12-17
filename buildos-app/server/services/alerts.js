// Forward-chaining rule engine (production system).
// Working memory = a set of facts. A rule fires when ALL its IF-facts are present and then
// either asserts a new fact or raises an alert. We loop until no new rule fires.
export function forwardChain(m, risk) {
  const facts = new Set()
  const add = (cond, f) => cond && facts.add(f)
  add(m.utilization != null && m.utilization >= 80, 'budget_80')
  add(m.utilization != null && m.utilization >= 100, 'budget_100')
  add(m.completion != null && m.completion < 50, 'progress_below_50')
  add(m.overdueDays > 0, 'past_due')
  add(m.scheduleGap != null && m.scheduleGap >= 20, 'schedule_behind')
  add(m.costGap != null && m.costGap >= 15 && !(m.utilization >= 100), 'cost_overrun')
  add(risk.available && risk.level === 'high', 'high_risk')
  add(m.completion == null, 'no_milestones')
  add(m.overdueTasks > 0, 'overdue_tasks')

  const rules = [
    { id: 'R1', if: ['budget_100'], alert: ['danger', `Budget exceeded: ${m.utilization}% of the budget has been spent.`] },
    { id: 'R2', if: ['budget_80', 'progress_below_50'], fact: 'burn_ahead' },
    { id: 'R3', if: ['burn_ahead'], alert: ['warning', `${m.utilization}% of the budget is spent but only ${m.completion}% of the work is complete.`] },
    { id: 'R4', if: ['past_due'], alert: ['danger', `Past its end date by ${m.overdueDays} day${m.overdueDays === 1 ? '' : 's'}.`] },
    { id: 'R5', if: ['schedule_behind'], alert: ['warning', `Work is ${m.scheduleGap} points behind the time elapsed.`] },
    { id: 'R6', if: ['cost_overrun'], alert: ['warning', `Spending is running ${m.costGap} points ahead of progress.`] },
    { id: 'R7', if: ['high_risk'], alert: ['danger', 'Overall risk is High. Review schedule and costs now.'] },
    { id: 'R8', if: ['no_milestones'], alert: ['info', 'Add milestones in the Progress tab to enable progress and risk analysis.'] },
    { id: 'R9', if: ['overdue_tasks'], alert: ['warning', `${m.overdueTasks} task${m.overdueTasks === 1 ? ' is' : 's are'} overdue.`] },
  ]

  const fired = new Set()
  const alerts = []
  let changed = true
  while (changed) {
    changed = false
    for (const r of rules) {
      if (fired.has(r.id) || !r.if.every((f) => facts.has(f))) continue
      fired.add(r.id); changed = true
      if (r.fact) facts.add(r.fact)
      else alerts.push({ rule: r.id, severity: r.alert[0], message: r.alert[1] })
    }
  }
  const order = { danger: 0, warning: 1, info: 2 }
  return alerts.sort((a, b) => order[a.severity] - order[b.severity])
}

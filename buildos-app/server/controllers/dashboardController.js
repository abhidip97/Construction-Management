import Project, { STATUSES } from '../models/Project.js'
import User from '../models/User.js'
import Milestone from '../models/Milestone.js'
import ProgressUpdate from '../models/ProgressUpdate.js'
import Expense from '../models/Expense.js'
import Task from '../models/Task.js'
import { analyze } from '../services/risk.js'
import { scope } from './projectController.js'

const DAY = 864e5

// GET /api/dashboard  -> data shaped for the caller's role
export async function getDashboard(req, res, next) {
  try {
    const role = req.user.role
    const noMoney = role === 'client' || role === 'site_engineer'
    const projects = await Project.find(scope(req)).populate('client', 'name').populate('team', 'name role').sort({ updatedAt: -1 }).lean()

    const ids = projects.map((p) => p._id)
    const comp = new Map((await Milestone.aggregate([{ $match: { project: { $in: ids } } }, { $group: { _id: '$project', avg: { $avg: '$percent' } } }])).map((m) => [String(m._id), Math.round(m.avg)]))
    const spentMap = noMoney ? new Map() : new Map((await Expense.aggregate([{ $match: { project: { $in: ids } } }, { $group: { _id: '$project', total: { $sum: '$amount' } } }])).map((x) => [String(x._id), x.total]))
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0)
    const tasks = role === 'client' ? [] : await Task.find({ project: { $in: ids } }).select('project status dueDate').lean()
    const isOverdue = (t) => t.status !== 'done' && t.dueDate && new Date(t.dueDate) < todayStart
    const overdueBy = new Map()
    tasks.filter(isOverdue).forEach((t) => overdueBy.set(String(t.project), (overdueBy.get(String(t.project)) || 0) + 1))
    const summary = { total: projects.length, active: projects.filter((p) => p.status !== 'completed').length }
    STATUSES.forEach((s) => (summary[s] = projects.filter((p) => p.status === s).length))
    const done = [...comp.values()]
    summary.avgCompletion = done.length ? Math.round(done.reduce((a, b) => a + b, 0) / done.length) : null
    if (!noMoney) {
      summary.budget = projects.reduce((t, p) => t + p.budget, 0)
      summary.spent = [...spentMap.values()].reduce((a, b) => a + b, 0)
      summary.tasksOpen = tasks.filter((t) => t.status !== 'done').length
      summary.tasksOverdue = tasks.filter(isOverdue).length
    }

    const now = Date.now()
    const endingSoon = projects
      .filter((p) => p.status !== 'completed' && p.endDate)
      .map((p) => ({ _id: p._id, name: p.name, endDate: p.endDate, daysLeft: Math.ceil((new Date(p.endDate) - now) / DAY) }))
      .filter((p) => p.daysLeft <= 30)
      .sort((a, b) => a.daysLeft - b.daysLeft)
      .slice(0, 5)

    const list = projects.slice(0, noMoney ? 20 : 5).map((p) => ({
      _id: p._id, name: p.name, completion: comp.get(String(p._id)) ?? null, location: p.location, status: p.status, startDate: p.startDate, endDate: p.endDate,
      client: p.client?.name || null, team: p.team.map((t) => ({ name: t.name, role: t.role })),
      ...(noMoney ? {} : { budget: p.budget }),
    }))

    const out = { summary, projects: list, endingSoon }
    if (noMoney) {
      if (role === 'site_engineer') {
        const mine = await Task.find({ assignee: req.user._id, status: { $ne: 'done' }, project: { $in: ids } }).sort({ dueDate: 1 }).limit(8).populate('project', 'name').lean()
        out.myTasks = mine.map((t) => ({ _id: t._id, title: t.title, project: t.project?.name, projectId: t.project?._id, dueDate: t.dueDate, overdue: !!isOverdue(t) }))
      }
      const ups = await ProgressUpdate.find({ project: { $in: ids }, 'photos.0': { $exists: true } }).sort({ createdAt: -1 }).limit(8).populate('project', 'name').lean()
      out.latestPhotos = ups.map((u) => ({ url: u.photos[0], project: u.project?.name, date: u.date }))
    }

    if (!noMoney) {
      out.budgetByProject = [...projects].sort((a, b) => b.budget - a.budget).slice(0, 6).map((p) => ({ name: p.name, budget: p.budget, spent: spentMap.get(String(p._id)) || 0 }))
      const first = new Date(new Date().getFullYear(), new Date().getMonth() - 5, 1)
      const [cats, months] = await Promise.all([
        Expense.aggregate([{ $match: { project: { $in: ids } } }, { $group: { _id: '$category', amount: { $sum: '$amount' } } }]),
        Expense.aggregate([{ $match: { project: { $in: ids }, date: { $gte: first } } }, { $group: { _id: { y: { $year: '$date' }, m: { $month: '$date' } }, amount: { $sum: '$amount' } } }]),
      ])
      const monthly = Array.from({ length: 6 }, (_, i) => {
        const d = new Date(first.getFullYear(), first.getMonth() + i, 1)
        const hit = months.find((x) => x._id.y === d.getFullYear() && x._id.m === d.getMonth() + 1)
        return { month: d.toLocaleString('en', { month: 'short' }), amount: hit?.amount || 0 }
      })
      out.spending = { byCategory: cats.map((c) => ({ category: c._id, amount: c.amount })), monthly }
      out.atRisk = projects.filter((p) => p.status !== 'completed')
        .map((p) => ({ p, a: analyze(p, comp.get(String(p._id)) ?? null, spentMap.get(String(p._id)) || 0, overdueBy.get(String(p._id)) || 0) }))
        .filter(({ a }) => a.risk.available && a.risk.level !== 'low')
        .sort((x, y) => y.a.risk.score - x.a.risk.score).slice(0, 5)
        .map(({ p, a }) => ({ _id: p._id, name: p.name, level: a.risk.level, score: a.risk.score, message: a.alerts[0]?.message || 'Review schedule and cost.' }))
      const activity = projects.flatMap((p) => {
        const edited = new Date(p.updatedAt) - new Date(p.createdAt) > 5000
        return [{ text: `Project created: ${p.name}`, at: p.createdAt, kind: 'project' }, ...(edited ? [{ text: `Project updated: ${p.name}`, at: p.updatedAt, kind: 'project' }] : [])]
      })
      if (role === 'admin') {
        const users = await User.find({ company: req.user.company._id }).select('name role isActive createdAt').lean()
        out.team = { admin: 0, project_manager: 0, site_engineer: 0, client: 0 }
        users.filter((u) => u.isActive).forEach((u) => out.team[u.role]++)
        users.filter((u) => String(u._id) !== String(req.user._id)).forEach((u) =>
          activity.push({ text: `Team member added: ${u.name}`, at: u.createdAt, kind: 'team' }))
      }
      out.activity = activity.sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 8)
    }
    res.json(out)
  } catch (e) { next(e) }
}

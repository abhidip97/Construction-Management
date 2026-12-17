import mongoose from 'mongoose'
import Project from '../models/Project.js'
import Milestone from '../models/Milestone.js'
import Expense from '../models/Expense.js'
import Task from '../models/Task.js'
import { analyze } from '../services/risk.js'

// GET /api/projects/:id/risk  (admin / project manager)
export async function getRisk(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Project not found.' })
    const p = await Project.findOne({ _id: req.params.id, company: req.user.company._id }).lean()
    if (!p) return res.status(404).json({ message: 'Project not found.' })
    const today = new Date(); today.setHours(0, 0, 0, 0)
    const [ms, ex, overdue] = await Promise.all([
      Milestone.find({ project: p._id }).select('percent').lean(),
      Expense.aggregate([{ $match: { project: p._id } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Task.countDocuments({ project: p._id, status: { $ne: 'done' }, dueDate: { $lt: today } }),
    ])
    const completion = ms.length ? Math.round(ms.reduce((s, m) => s + m.percent, 0) / ms.length) : null
    res.json(analyze(p, completion, ex[0]?.total || 0, overdue))
  } catch (e) { next(e) }
}

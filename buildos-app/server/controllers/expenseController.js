import mongoose from 'mongoose'
import Project from '../models/Project.js'
import Expense, { CATEGORIES } from '../models/Expense.js'

const fail = (res, status, message) => res.status(status).json({ message })

async function project(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) { fail(res, 404, 'Project not found.'); return null }
  const p = await Project.findOne({ _id: req.params.id, company: req.user.company._id }).select('_id company budget')
  if (!p) fail(res, 404, 'Project not found.')
  return p
}

function clean(b) {
  const amount = Number(b.amount)
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1e10) return { error: 'Enter a valid amount greater than 0.' }
  if (!CATEGORIES.includes(b.category)) return { error: 'Choose a category.' }
  const status = b.status || 'paid'
  if (!['paid', 'pending'].includes(status)) return { error: 'Invalid payment status.' }
  const date = b.date ? new Date(b.date) : new Date()
  if (Number.isNaN(date.getTime())) return { error: 'Enter a valid date.' }
  return { data: { amount, category: b.category, status, date, vendor: String(b.vendor || '').slice(0, 100), description: String(b.description || '').slice(0, 300) } }
}

// GET /api/projects/:id/expenses
export async function listExpenses(req, res, next) {
  try {
    const p = await project(req, res); if (!p) return
    const expenses = await Expense.find({ project: p._id }).sort({ date: -1, createdAt: -1 }).lean()
    const sum = (arr) => arr.reduce((t, e) => t + e.amount, 0)
    const spent = sum(expenses)
    res.json({
      expenses,
      summary: {
        budget: p.budget, spent, remaining: p.budget - spent,
        paid: sum(expenses.filter((e) => e.status === 'paid')), pending: sum(expenses.filter((e) => e.status === 'pending')),
        utilization: p.budget > 0 ? Math.round((spent / p.budget) * 100) : 0,
        byCategory: CATEGORIES.map((c) => ({ category: c, amount: sum(expenses.filter((e) => e.category === c)) })),
      },
    })
  } catch (e) { next(e) }
}

export async function createExpense(req, res, next) {
  try {
    const p = await project(req, res); if (!p) return
    const { error, data } = clean(req.body)
    if (error) return fail(res, 400, error)
    const expense = await Expense.create({ ...data, company: p.company, project: p._id, createdBy: req.user._id })
    res.status(201).json({ expense })
  } catch (e) { next(e) }
}

export async function updateExpense(req, res, next) {
  try {
    const p = await project(req, res); if (!p) return
    const ex = mongoose.isValidObjectId(req.params.eid) && await Expense.findOne({ _id: req.params.eid, project: p._id })
    if (!ex) return fail(res, 404, 'Expense not found.')
    const { error, data } = clean({ ...ex.toObject(), ...req.body })
    if (error) return fail(res, 400, error)
    ex.set(data)
    await ex.save()
    res.json({ expense: ex })
  } catch (e) { next(e) }
}

export async function deleteExpense(req, res, next) {
  try {
    const p = await project(req, res); if (!p) return
    const del = mongoose.isValidObjectId(req.params.eid) && await Expense.findOneAndDelete({ _id: req.params.eid, project: p._id })
    if (!del) return fail(res, 404, 'Expense not found.')
    res.json({ message: 'Expense deleted.' })
  } catch (e) { next(e) }
}

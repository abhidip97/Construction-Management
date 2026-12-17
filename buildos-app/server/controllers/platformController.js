import mongoose from 'mongoose'
import Company from '../models/Company.js'
import User from '../models/User.js'
import Project from '../models/Project.js'
import Milestone from '../models/Milestone.js'
import ProgressUpdate from '../models/ProgressUpdate.js'
import Expense from '../models/Expense.js'
import Task from '../models/Task.js'

const DAY = 864e5
const since = (days) => new Date(Date.now() - days * DAY)
const perCompanyUsers = () =>
  User.aggregate([{ $match: { company: { $ne: null } } }, { $group: { _id: '$company', users: { $sum: 1 }, lastSeen: { $max: '$lastSeenAt' } } }])

// GET /api/platform/stats
export async function stats(req, res, next) {
  try {
    const real = { role: { $ne: 'superadmin' } }
    const [companies, suspended, users, projects, new7, new30, active24, active7, perCompany, recent] = await Promise.all([
      Company.countDocuments(), Company.countDocuments({ status: 'suspended' }),
      User.countDocuments(real), Project.countDocuments(),
      Company.countDocuments({ createdAt: { $gte: since(7) } }), Company.countDocuments({ createdAt: { $gte: since(30) } }),
      User.countDocuments({ ...real, lastSeenAt: { $gte: since(1) } }), User.countDocuments({ ...real, lastSeenAt: { $gte: since(7) } }),
      perCompanyUsers(), Company.find({ createdAt: { $gte: since(14) } }).select('createdAt').lean(),
    ])
    const cutoff = since(7)
    const signups = Array.from({ length: 14 }, (_, i) => {
      const key = new Date(Date.now() - (13 - i) * DAY).toISOString().slice(0, 10)
      return { day: key.slice(5), count: recent.filter((c) => c.createdAt.toISOString().slice(0, 10) === key).length }
    })
    res.json({
      companies, suspended, users, projects, new7, new30, activeUsers24h: active24, activeUsers7d: active7,
      activeCompanies7d: perCompany.filter((c) => c.lastSeen && c.lastSeen >= cutoff).length, signups,
    })
  } catch (e) { next(e) }
}

// GET /api/platform/companies
export async function listCompanies(req, res, next) {
  try {
    const [companies, users, projects] = await Promise.all([
      Company.find().populate('owner', 'name email').sort({ createdAt: -1 }).lean(),
      perCompanyUsers(), Project.aggregate([{ $group: { _id: '$company', n: { $sum: 1 } } }]),
    ])
    const u = new Map(users.map((x) => [String(x._id), x]))
    const p = new Map(projects.map((x) => [String(x._id), x.n]))
    res.json({
      companies: companies.map((c) => ({
        id: c._id, name: c.name, status: c.status, createdAt: c.createdAt,
        owner: c.owner ? { name: c.owner.name, email: c.owner.email } : null,
        users: u.get(String(c._id))?.users || 0, projects: p.get(String(c._id)) || 0, lastSeen: u.get(String(c._id))?.lastSeen || null,
      })),
    })
  } catch (e) { next(e) }
}

const findCompany = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) { res.status(404).json({ message: 'Company not found.' }); return null }
  const c = await Company.findById(req.params.id)
  if (!c) res.status(404).json({ message: 'Company not found.' })
  return c
}

// PATCH /api/platform/companies/:id/status
export async function setStatus(req, res, next) {
  try {
    if (!['active', 'suspended'].includes(req.body.status)) return res.status(400).json({ message: 'Invalid status.' })
    const c = await findCompany(req, res); if (!c) return
    c.status = req.body.status
    await c.save()
    res.json({ id: c._id, status: c.status })
  } catch (e) { next(e) }
}

// DELETE /api/platform/companies/:id  (removes the company and everything in it)
export async function deleteCompany(req, res, next) {
  try {
    const c = await findCompany(req, res); if (!c) return
    await Promise.all([Project.deleteMany({ company: c._id }), User.deleteMany({ company: c._id }), Milestone.deleteMany({ company: c._id }), ProgressUpdate.deleteMany({ company: c._id }), Expense.deleteMany({ company: c._id }), Task.deleteMany({ company: c._id })])
    await c.deleteOne()
    res.json({ message: 'Company deleted.' })
  } catch (e) { next(e) }
}

// POST /api/platform/companies/:id/reset-owner-password
export async function resetOwnerPassword(req, res, next) {
  try {
    const { password } = req.body
    if (!password || password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters.' })
    const c = await findCompany(req, res); if (!c) return
    const owner = c.owner && (await User.findById(c.owner))
    if (!owner) return res.status(404).json({ message: 'Company owner not found.' })
    owner.password = password
    await owner.save()
    res.json({ message: `Password reset for ${owner.email}.` })
  } catch (e) { next(e) }
}

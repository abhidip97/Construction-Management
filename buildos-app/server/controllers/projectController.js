import mongoose from 'mongoose'
import Project, { STATUSES } from '../models/Project.js'
import User from '../models/User.js'
import Milestone from '../models/Milestone.js'
import ProgressUpdate from '../models/ProgressUpdate.js'
import Expense from '../models/Expense.js'
import Task from '../models/Task.js'

// Which projects this user may see: admin/PM = all in company, engineer = assigned, client = own.
export const scope = (req) => {
  const q = { company: req.user.company._id }
  if (req.user.role === 'site_engineer') q.team = req.user._id
  if (req.user.role === 'client') q.client = req.user._id
  return q
}
const populate = (q) => q.populate('client', 'name email').populate('team', 'name email role')
// Clients and site engineers never receive budget figures.
const strip = ({ budget, ...rest }) => rest
const hide = (req, x) => (['client', 'site_engineer'].includes(req.user.role) ? (Array.isArray(x) ? x.map(strip) : strip(x)) : x)
const fail = (res, status, message) => res.status(status).json({ message })

async function validate(req) {
  const { name, location, description, client, team = [], budget, startDate, endDate, status } = req.body
  if (!name?.trim()) return { error: 'Project name is required.' }
  const b = Number(budget)
  if (budget === '' || budget == null || Number.isNaN(b) || b < 0) return { error: 'Enter a valid budget.' }
  if (status && !STATUSES.includes(status)) return { error: 'Invalid status.' }
  if (startDate && endDate && new Date(endDate) < new Date(startDate)) return { error: 'End date must be after the start date.' }
  const companyId = req.user.company._id
  if (client) {
    if (!mongoose.isValidObjectId(client) || !(await User.exists({ _id: client, company: companyId, role: 'client' })))
      return { error: 'Choose a valid client.' }
  }
  const ids = [...new Set(team.map(String))]
  if (ids.length) {
    const ok = ids.every(mongoose.isValidObjectId) &&
      (await User.countDocuments({ _id: { $in: ids }, company: companyId, role: { $in: ['project_manager', 'site_engineer'] }, isActive: true })) === ids.length
    if (!ok) return { error: 'One or more team members are invalid.' }
  }
  return {
    data: { name, location, description, client: client || null, team: ids, budget: b,
      startDate: startDate || undefined, endDate: endDate || undefined, status: status || 'planning' },
  }
}

export async function listProjects(req, res, next) {
  try { res.json({ projects: hide(req, await populate(Project.find(scope(req)).sort({ createdAt: -1 })).lean()) }) } catch (e) { next(e) }
}

export async function getProject(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, 'Project not found.')
    const project = await populate(Project.findOne({ _id: req.params.id, ...scope(req) })).lean()
    if (!project) return fail(res, 404, 'Project not found.')
    res.json({ project: hide(req, project) })
  } catch (e) { next(e) }
}

export async function createProject(req, res, next) {
  try {
    const { error, data } = await validate(req)
    if (error) return fail(res, 400, error)
    const project = await Project.create({ ...data, company: req.user.company._id, createdBy: req.user._id })
    res.status(201).json({ project: await populate(Project.findById(project._id)) })
  } catch (e) { next(e) }
}

export async function updateProject(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, 'Project not found.')
    const project = await Project.findOne({ _id: req.params.id, company: req.user.company._id })
    if (!project) return fail(res, 404, 'Project not found.')
    const { error, data } = await validate(req)
    if (error) return fail(res, 400, error)
    project.set(data)
    await project.save()
    res.json({ project: await populate(Project.findById(project._id)) })
  } catch (e) { next(e) }
}

export async function deleteProject(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, 'Project not found.')
    const del = await Project.findOneAndDelete({ _id: req.params.id, company: req.user.company._id })
    if (!del) return fail(res, 404, 'Project not found.')
    await Promise.all([Milestone.deleteMany({ project: del._id }), ProgressUpdate.deleteMany({ project: del._id }), Expense.deleteMany({ project: del._id }), Task.deleteMany({ project: del._id })])
    res.json({ message: 'Project deleted.' })
  } catch (e) { next(e) }
}

// Active users the form can pick from (clients and team members)
export async function formOptions(req, res, next) {
  try {
    const users = await User.find({ company: req.user.company._id, isActive: true }).select('name role').sort({ name: 1 })
    res.json({
      clients: users.filter((u) => u.role === 'client'),
      staff: users.filter((u) => ['project_manager', 'site_engineer'].includes(u.role)),
    })
  } catch (e) { next(e) }
}

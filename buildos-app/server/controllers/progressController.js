import mongoose from 'mongoose'
import Project from '../models/Project.js'
import Milestone from '../models/Milestone.js'
import ProgressUpdate from '../models/ProgressUpdate.js'
import { scope } from './projectController.js'
import { removeFiles } from '../middleware/upload.js'

const fail = (res, status, message) => res.status(status).json({ message })
const completion = (ms) => (ms.length ? Math.round(ms.reduce((s, m) => s + m.percent, 0) / ms.length) : null)

// Finds the project only if this user is allowed to see it.
async function project(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) { fail(res, 404, 'Project not found.'); return null }
  const p = await Project.findOne({ _id: req.params.id, ...scope(req) }).select('_id company')
  if (!p) fail(res, 404, 'Project not found.')
  return p
}

// GET /api/projects/:id/progress
export async function getProgress(req, res, next) {
  try {
    const p = await project(req, res); if (!p) return
    const [milestones, updates] = await Promise.all([
      Milestone.find({ project: p._id }).sort({ order: 1, createdAt: 1 }).lean(),
      ProgressUpdate.find({ project: p._id }).sort({ date: -1, createdAt: -1 }).limit(50)
        .populate('milestone', 'name').populate('createdBy', 'name').lean(),
    ])
    res.json({ milestones, updates, completion: completion(milestones) })
  } catch (e) { next(e) }
}

// POST /api/projects/:id/milestones   body: { name } or { names: [...] }
export async function addMilestones(req, res, next) {
  try {
    const p = await project(req, res); if (!p) return
    const names = (req.body.names || [req.body.name]).map((n) => String(n || '').trim()).filter(Boolean)
    if (!names.length) return fail(res, 400, 'Enter a milestone name.')
    if (names.some((n) => n.length > 80)) return fail(res, 400, 'Milestone names must be under 80 characters.')
    const count = await Milestone.countDocuments({ project: p._id })
    if (count + names.length > 30) return fail(res, 400, 'A project can have up to 30 milestones.')
    const milestones = await Milestone.insertMany(names.map((name, i) => ({ company: p.company, project: p._id, name, order: count + i })))
    res.status(201).json({ milestones })
  } catch (e) { next(e) }
}

export async function renameMilestone(req, res, next) {
  try {
    const p = await project(req, res); if (!p) return
    const name = String(req.body.name || '').trim()
    if (!name || name.length > 80) return fail(res, 400, 'Enter a valid milestone name.')
    const m = mongoose.isValidObjectId(req.params.mid) && await Milestone.findOne({ _id: req.params.mid, project: p._id })
    if (!m) return fail(res, 404, 'Milestone not found.')
    m.name = name
    await m.save()
    res.json({ milestone: m })
  } catch (e) { next(e) }
}

export async function deleteMilestone(req, res, next) {
  try {
    const p = await project(req, res); if (!p) return
    const m = mongoose.isValidObjectId(req.params.mid) && await Milestone.findOneAndDelete({ _id: req.params.mid, project: p._id })
    if (!m) return fail(res, 404, 'Milestone not found.')
    await ProgressUpdate.deleteMany({ milestone: m._id })
    res.json({ message: 'Milestone deleted.' })
  } catch (e) { next(e) }
}

// POST /api/projects/:id/updates  (multipart: milestoneId, percent, description, date, photos[])
export async function createUpdate(req, res, next) {
  const files = req.files || []
  const bail = (status, message) => { removeFiles(files); return fail(res, status, message) }
  try {
    const p = await project(req, res)
    if (!p) return removeFiles(files)
    const { milestoneId, description = '', date } = req.body
    const percent = Number(req.body.percent)
    if (!Number.isInteger(percent) || percent < 0 || percent > 100) return bail(400, 'Progress must be a whole number from 0 to 100.')
    const m = mongoose.isValidObjectId(milestoneId) && await Milestone.findOne({ _id: milestoneId, project: p._id })
    if (!m) return bail(400, 'Choose a milestone.')
    const when = date ? new Date(date) : new Date()
    if (Number.isNaN(when.getTime())) return bail(400, 'Enter a valid date.')

    const previousPercent = m.percent
    m.percent = percent
    await m.save()
    const update = await ProgressUpdate.create({
      company: p.company, project: p._id, milestone: m._id, previousPercent, percent,
      description: description.slice(0, 1000), date: when, createdBy: req.user._id,
      photos: files.map((f) => `/uploads/progress/${f.filename}`),
    })
    res.status(201).json({ update })
  } catch (e) { removeFiles(files); next(e) }
}

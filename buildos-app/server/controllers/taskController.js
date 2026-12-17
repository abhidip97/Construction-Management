import mongoose from 'mongoose'
import Project from '../models/Project.js'
import Task, { TASK_STATUSES, PRIORITIES } from '../models/Task.js'
import { scope } from './projectController.js'

const fail = (res, status, message) => res.status(status).json({ message })
const manager = (req) => ['admin', 'project_manager'].includes(req.user.role)

async function project(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) { fail(res, 404, 'Project not found.'); return null }
  const p = await Project.findOne({ _id: req.params.id, ...scope(req) }).select('_id company team')
  if (!p) fail(res, 404, 'Project not found.')
  return p
}

function clean(b, p) {
  const title = String(b.title || '').trim()
  if (!title || title.length > 120) return { error: 'Enter a task title (up to 120 characters).' }
  if (!PRIORITIES.includes(b.priority || 'medium')) return { error: 'Invalid priority.' }
  if (!TASK_STATUSES.includes(b.status || 'todo')) return { error: 'Invalid status.' }
  const dueDate = b.dueDate ? new Date(b.dueDate) : undefined
  if (dueDate && Number.isNaN(dueDate.getTime())) return { error: 'Enter a valid due date.' }
  const assignee = b.assignee || null
  if (assignee && !p.team.some((t) => String(t) === String(assignee))) return { error: 'Assign the task to a member of this project\u2019s team.' }
  return { data: { title, description: String(b.description || '').slice(0, 1000), assignee, dueDate, priority: b.priority || 'medium', status: b.status || 'todo' } }
}
const stamp = (task) => { task.completedAt = task.status === 'done' ? task.completedAt || new Date() : undefined }

// GET /api/projects/:id/tasks
export async function listTasks(req, res, next) {
  try {
    const p = await project(req, res); if (!p) return
    const tasks = await Task.find({ project: p._id }).populate('assignee', 'name').sort({ createdAt: -1 }).lean()
    res.json({ tasks })
  } catch (e) { next(e) }
}

export async function createTask(req, res, next) {
  try {
    const p = await project(req, res); if (!p) return
    const { error, data } = clean(req.body, p)
    if (error) return fail(res, 400, error)
    const task = new Task({ ...data, company: p.company, project: p._id, createdBy: req.user._id })
    stamp(task)
    await task.save()
    res.status(201).json({ task })
  } catch (e) { next(e) }
}

// Managers can edit everything. A site engineer can only change the status of a task assigned to them.
export async function updateTask(req, res, next) {
  try {
    const p = await project(req, res); if (!p) return
    const task = mongoose.isValidObjectId(req.params.tid) && await Task.findOne({ _id: req.params.tid, project: p._id })
    if (!task) return fail(res, 404, 'Task not found.')
    if (manager(req)) {
      const { error, data } = clean({ ...task.toObject(), ...req.body }, p)
      if (error) return fail(res, 400, error)
      task.set(data)
    } else {
      if (String(task.assignee) !== String(req.user._id)) return fail(res, 403, 'You can only update tasks assigned to you.')
      if (!TASK_STATUSES.includes(req.body.status)) return fail(res, 400, 'Invalid status.')
      task.status = req.body.status
    }
    stamp(task)
    await task.save()
    res.json({ task })
  } catch (e) { next(e) }
}

export async function deleteTask(req, res, next) {
  try {
    const p = await project(req, res); if (!p) return
    const del = mongoose.isValidObjectId(req.params.tid) && await Task.findOneAndDelete({ _id: req.params.tid, project: p._id })
    if (!del) return fail(res, 404, 'Task not found.')
    res.json({ message: 'Task deleted.' })
  } catch (e) { next(e) }
}

import User from '../models/User.js'

const TEAM_ROLES = ['admin', 'project_manager', 'site_engineer', 'client']

const shape = (u, req) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  isActive: u.isActive,
  createdAt: u.createdAt,
  isOwner: String(u._id) === String(req.user.company.owner),
  isSelf: String(u._id) === String(req.user._id),
})

// GET /api/users  (users of the admin's company only)
export async function listUsers(req, res, next) {
  try {
    const users = await User.find({ company: req.user.company._id }).sort({ createdAt: 1 })
    res.json({ users: users.map((u) => shape(u, req)) })
  } catch (err) { next(err) }
}

// POST /api/users  (admin adds a team member with a temporary password)
export async function createUser(req, res, next) {
  try {
    const { name, email, password, role } = req.body
    if (!name?.trim() || !email?.trim() || !password)
      return res.status(400).json({ message: 'Name, email and password are required.' })
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address.' })
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters.' })
    if (!TEAM_ROLES.includes(role)) return res.status(400).json({ message: 'Choose a valid role.' })
    if (await User.findOne({ email: email.toLowerCase() }))
      return res.status(409).json({ message: 'An account with this email already exists.' })
    const user = await User.create({ name, email, password, role, company: req.user.company._id })
    res.status(201).json({ user: shape(user, req) })
  } catch (err) { next(err) }
}

// PATCH /api/users/:id  (change role or activate/deactivate)
export async function updateUser(req, res, next) {
  try {
    const user = await User.findOne({ _id: req.params.id, company: req.user.company._id })
    if (!user) return res.status(404).json({ message: 'User not found.' })
    const s = shape(user, req)
    if (s.isOwner || s.isSelf)
      return res.status(400).json({ message: 'You cannot change the company owner or your own account.' })
    const { role, isActive } = req.body
    if (role !== undefined) {
      if (!TEAM_ROLES.includes(role)) return res.status(400).json({ message: 'Choose a valid role.' })
      user.role = role
    }
    if (typeof isActive === 'boolean') user.isActive = isActive
    await user.save()
    res.json({ user: shape(user, req) })
  } catch (err) { next(err) }
}

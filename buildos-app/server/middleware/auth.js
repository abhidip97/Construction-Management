import jwt from 'jsonwebtoken'
import User from '../models/User.js'

export async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    if (!token) return res.status(401).json({ message: 'Not authorized.' })
    const { id } = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(id).populate('company')
    if (!user || !user.isActive) return res.status(401).json({ message: 'Account unavailable.' })
    if (user.company?.status === 'suspended') return res.status(403).json({ message: 'This company account is suspended. Contact support.' })
    // Record activity (at most once every 10 minutes per user)
    if (!user.lastSeenAt || Date.now() - user.lastSeenAt > 10 * 60 * 1000)
      User.updateOne({ _id: user._id }, { lastSeenAt: new Date() }).catch(() => {})
    req.user = user
    next()
  } catch {
    res.status(401).json({ message: 'Session expired. Please log in again.' })
  }
}

// Usage: router.get('/x', protect, authorize('admin', 'project_manager'), handler)
export const authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'You do not have permission to do this.' })

// Company routes are not for the platform superadmin (who has no company).
export const requireCompany = (req, res, next) =>
  req.user.company ? next() : res.status(403).json({ message: 'This area is for company accounts.' })

import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import Company from '../models/Company.js'

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' })

const publicUser = (u, company) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  company: company ? { id: company._id, name: company.name } : undefined,
})

// POST /api/auth/register  -> creates a company and its first admin user
export async function register(req, res, next) {
  try {
    const { companyName, name, email, password } = req.body
    if (!companyName?.trim() || !name?.trim() || !email?.trim() || !password)
      return res.status(400).json({ message: 'All fields are required.' })
    if (!/^\S+@\S+\.\S+$/.test(email))
      return res.status(400).json({ message: 'Enter a valid email address.' })
    if (password.length < 8)
      return res.status(400).json({ message: 'Password must be at least 8 characters.' })
    if (await User.findOne({ email: email.toLowerCase() }))
      return res.status(409).json({ message: 'An account with this email already exists.' })

    const company = await Company.create({ name: companyName })
    try {
      const user = await User.create({ name, email, password, role: 'admin', company: company._id, lastSeenAt: new Date() })
      company.owner = user._id
      await company.save()
      res.status(201).json({ token: signToken(user._id), user: publicUser(user, company) })
    } catch (err) {
      await Company.findByIdAndDelete(company._id) // don't leave an orphan company
      throw err
    }
  } catch (err) {
    next(err)
  }
}

// POST /api/auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body
    if (!email?.trim() || !password)
      return res.status(400).json({ message: 'Enter your email and password.' })
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password').populate('company')
    // Same message for unknown email and wrong password, so accounts can't be probed.
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Incorrect email or password.' })
    if (!user.isActive) return res.status(403).json({ message: 'This account has been deactivated. Contact your admin.' })
    if (user.company?.status === 'suspended') return res.status(403).json({ message: 'This company account is suspended. Contact support.' })
    await User.updateOne({ _id: user._id }, { lastSeenAt: new Date() })
    res.json({ token: signToken(user._id), user: publicUser(user, user.company) })
  } catch (err) {
    next(err)
  }
}

// GET /api/auth/me
export function me(req, res) {
  res.json({ user: publicUser(req.user, req.user.company) })
}

// Run once on the server:  npm run seed:superadmin
// Reads SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD / SUPERADMIN_NAME from server/.env
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import User from '../models/User.js'

dotenv.config()
const { SUPERADMIN_EMAIL: email, SUPERADMIN_PASSWORD: password, SUPERADMIN_NAME: name = 'Platform Admin', MONGO_URI } = process.env

if (!email || !password || !MONGO_URI) { console.error('Set SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD and MONGO_URI in server/.env'); process.exit(1) }
if (password.length < 8) { console.error('SUPERADMIN_PASSWORD must be at least 8 characters.'); process.exit(1) }

try {
  await mongoose.connect(MONGO_URI)
  const existing = await User.findOne({ email: email.toLowerCase() })
  if (existing && existing.role !== 'superadmin') {
    console.error('That email already belongs to a normal company user. Use a different SUPERADMIN_EMAIL.')
    process.exit(1)
  }
  if (existing) {
    existing.name = name
    existing.password = password
    await existing.save()
    console.log(`Superadmin updated: ${email}`)
  } else {
    await User.create({ name, email, password, role: 'superadmin' })
    console.log(`Superadmin created: ${email}`)
  }
} catch (err) {
  console.error('Seed failed:', err.message)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}

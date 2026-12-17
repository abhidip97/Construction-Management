import express from 'express'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import cors from 'cors'
import dotenv from 'dotenv'
dotenv.config()

import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import userRoutes from './routes/userRoutes.js'
import projectRoutes from './routes/projectRoutes.js'
import dashboardRoutes from './routes/dashboardRoutes.js'
import platformRoutes from './routes/platformRoutes.js'
import { notFound, errorHandler } from './middleware/error.js'

const app = express()
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json())

// Uploaded progress photos (random, unguessable file names)
const __dirname = path.dirname(fileURLToPath(import.meta.url))
fs.mkdirSync(path.join(__dirname, 'uploads', 'progress'), { recursive: true })
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), { maxAge: '7d' }))

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/platform', platformRoutes)

app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000
connectDB().then(() => app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`)))

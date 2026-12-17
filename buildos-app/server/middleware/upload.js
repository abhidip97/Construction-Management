import multer from 'multer'
import crypto from 'crypto'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads', 'progress')
fs.mkdirSync(dir, { recursive: true })
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }

const upload = multer({
  storage: multer.diskStorage({
    destination: dir,
    // Random name + extension chosen from the mime type (never the user's file name)
    filename: (req, file, cb) => cb(null, crypto.randomBytes(16).toString('hex') + EXT[file.mimetype]),
  }),
  fileFilter: (req, file, cb) =>
    EXT[file.mimetype] ? cb(null, true) : cb(Object.assign(new Error('Only JPG, PNG or WebP photos are allowed.'), { status: 400 })),
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
})

export const uploadPhotos = upload.array('photos', 6)
export const removeFiles = (files = []) => files.forEach((f) => fs.unlink(f.path, () => {}))

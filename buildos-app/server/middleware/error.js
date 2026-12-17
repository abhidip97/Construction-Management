export const notFound = (req, res) => res.status(404).json({ message: `Route not found: ${req.originalUrl}` })

export const errorHandler = (err, req, res, next) => {
  console.error(err)
  if (err.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' })
  if (err.name === 'ValidationError') return res.status(400).json({ message: Object.values(err.errors)[0].message })
  if (err.name === 'MulterError')
    return res.status(400).json({ message: err.code === 'LIMIT_FILE_SIZE' ? 'Each photo must be under 5 MB.' : 'You can upload up to 6 photos per update.' })
  if (err.status === 400) return res.status(400).json({ message: err.message })
  res.status(500).json({ message: 'Something went wrong on the server.' })
}

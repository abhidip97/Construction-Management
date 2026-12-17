import mongoose from 'mongoose'

const updateSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    milestone: { type: mongoose.Schema.Types.ObjectId, ref: 'Milestone', required: true },
    previousPercent: { type: Number, default: 0 },
    percent: { type: Number, required: true, min: 0, max: 100 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    date: { type: Date, default: Date.now },
    photos: [String],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
)

export default mongoose.model('ProgressUpdate', updateSchema)

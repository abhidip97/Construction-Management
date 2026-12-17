import mongoose from 'mongoose'

const milestoneSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    order: { type: Number, default: 0 },
    percent: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
)

export default mongoose.model('Milestone', milestoneSchema)

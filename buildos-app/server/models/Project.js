import mongoose from 'mongoose'

export const STATUSES = ['planning', 'on_track', 'delayed', 'completed']

const projectSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    location: { type: String, trim: true, maxlength: 160, default: '' },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    team: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    budget: { type: Number, required: true, min: 0 },
    startDate: { type: Date },
    endDate: { type: Date },
    status: { type: String, enum: STATUSES, default: 'planning' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
)

export default mongoose.model('Project', projectSchema)

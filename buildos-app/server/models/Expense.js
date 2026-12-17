import mongoose from 'mongoose'

export const CATEGORIES = ['material', 'labor', 'equipment', 'other']

const expenseSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    date: { type: Date, required: true, default: Date.now },
    category: { type: String, enum: CATEGORIES, required: true },
    vendor: { type: String, trim: true, maxlength: 100, default: '' },
    description: { type: String, trim: true, maxlength: 300, default: '' },
    amount: { type: Number, required: true, min: 0.01, max: 1e10 },
    status: { type: String, enum: ['paid', 'pending'], default: 'paid' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
)

export default mongoose.model('Expense', expenseSchema)

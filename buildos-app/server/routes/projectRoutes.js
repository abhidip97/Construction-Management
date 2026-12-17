import { Router } from 'express'
import { protect, authorize, requireCompany } from '../middleware/auth.js'
import { uploadPhotos } from '../middleware/upload.js'
import { getProgress, addMilestones, renameMilestone, deleteMilestone, createUpdate } from '../controllers/progressController.js'
import { listExpenses, createExpense, updateExpense, deleteExpense } from '../controllers/expenseController.js'
import { listTasks, createTask, updateTask, deleteTask } from '../controllers/taskController.js'
import { getRisk } from '../controllers/riskController.js'
import { listProjects, getProject, createProject, updateProject, deleteProject, formOptions } from '../controllers/projectController.js'

const router = Router()
router.use(protect, requireCompany)
const manage = authorize('admin', 'project_manager')

router.get('/options', manage, formOptions) // must stay above '/:id'
router.route('/').get(listProjects).post(manage, createProject)
router.route('/:id').get(getProject).patch(manage, updateProject).delete(authorize('admin'), deleteProject)
router.get('/:id/progress', getProgress)
router.post('/:id/milestones', manage, addMilestones)
router.patch('/:id/milestones/:mid', manage, renameMilestone)
router.delete('/:id/milestones/:mid', manage, deleteMilestone)
router.post('/:id/updates', authorize('admin', 'project_manager', 'site_engineer'), uploadPhotos, createUpdate)
router.get('/:id/expenses', manage, listExpenses)
router.post('/:id/expenses', manage, createExpense)
router.patch('/:id/expenses/:eid', manage, updateExpense)
router.delete('/:id/expenses/:eid', manage, deleteExpense)
const staff = authorize('admin', 'project_manager', 'site_engineer')
router.get('/:id/tasks', staff, listTasks)
router.post('/:id/tasks', manage, createTask)
router.patch('/:id/tasks/:tid', staff, updateTask)
router.delete('/:id/tasks/:tid', manage, deleteTask)
router.get('/:id/risk', manage, getRisk)
export default router

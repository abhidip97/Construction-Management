import { Router } from 'express'
import { protect, requireCompany } from '../middleware/auth.js'
import { getDashboard } from '../controllers/dashboardController.js'

const router = Router()
router.get('/', protect, requireCompany, getDashboard)
export default router

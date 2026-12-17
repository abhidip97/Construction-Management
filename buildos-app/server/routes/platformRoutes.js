import { Router } from 'express'
import { protect, authorize } from '../middleware/auth.js'
import { stats, listCompanies, setStatus, deleteCompany, resetOwnerPassword } from '../controllers/platformController.js'

const router = Router()
router.use(protect, authorize('superadmin'))
router.get('/stats', stats)
router.get('/companies', listCompanies)
router.patch('/companies/:id/status', setStatus)
router.delete('/companies/:id', deleteCompany)
router.post('/companies/:id/reset-owner-password', resetOwnerPassword)
export default router

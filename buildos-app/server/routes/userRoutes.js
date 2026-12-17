import { Router } from 'express'
import { listUsers, createUser, updateUser } from '../controllers/userController.js'
import { protect, authorize } from '../middleware/auth.js'

const router = Router()
router.use(protect, authorize('admin'))
router.route('/').get(listUsers).post(createUser)
router.patch('/:id', updateUser)
export default router

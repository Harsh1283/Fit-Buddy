import { Router }       from 'express'
import { verifytJWT as protect }      from '../middleware/authMiddleware.js'
import { getDailySummary } from '../controllers/getDailySummary.js'

const router = Router()
router.use(protect)
router.get('/today', getDailySummary)

export default router
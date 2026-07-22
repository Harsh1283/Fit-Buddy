import { Router } from 'express'
import { analyzePhoto } from '../controllers/photoController.js'
import { verifytJWT } from '../middleware/authMiddleware.js'
import upload from '../middleware/uploadMiddleware.js'

const router = Router()

router.use(verifytJWT)

router.post('/analyze', upload.single('photo'), analyzePhoto)

export default router

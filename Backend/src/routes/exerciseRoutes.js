import { Router }  from 'express'
import { verifytJWT as protect } from '../middleware/authMiddleware.js'
import {
    getMuscleGroups,
    getExercisesByMuscle,
    searchExercise,
    getExerciseVideo
} from '../controllers/exerciseController.js'

const router = Router()

router.use(protect)

router.get('/muscles',         getMuscleGroups)       
router.get('/muscle/:muscle',  getExercisesByMuscle)  
router.get('/search',          searchExercise)        
router.get('/youtube',         getExerciseVideo)        

export default router

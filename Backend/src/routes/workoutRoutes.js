import { Router }   from 'express'
import { verifytJWT as protect }  from '../middleware/authMiddleware.js'
import {
    logWorkout,
    getTodayWorkouts,
    getAllWorkouts,
    deleteWorkout
} from '../controllers/workoutController.js'

const router = Router()

router.use(protect)

router.post('/log',      logWorkout)       
router.get('/today',     getTodayWorkouts) 
router.get('/all',       getAllWorkouts)   
router.delete('/:id',    deleteWorkout)    

export default router
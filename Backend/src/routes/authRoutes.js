import {Router} from 'express'
import { registerUser,loginUser, LogoutUser,getCurrentUser } from '../controllers/auth.Controller.js'
import { verifytJWT } from '../middleware/authMiddleware.js'

const router=Router()

router.route("/register").post(
    registerUser
)
router.route("/login").post(
    loginUser

)
router.route("/logout").post(verifytJWT,LogoutUser)

router.route("/me").get(verifytJWT, getCurrentUser)
export default router
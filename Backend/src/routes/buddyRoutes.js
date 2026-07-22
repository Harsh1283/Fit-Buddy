import {Router} from "express";
import { findbudddies,
    sendRequest,
    respondToRequest,
    getMyBuddies,
    getPendingRequests,
    cancelRequest,
    updateGymProfile } from "../controllers/buddyController.js";
import { verifytJWT  as protect} from "../middleware/authMiddleware.js";

const router=Router();

router.use(protect);

router.get("/find", findbudddies);
router.post("/request/:userId", sendRequest);
router.put("/respond/:buddyId", respondToRequest);
router.get("/list", getMyBuddies);
router.get("/pending", getPendingRequests);
router.delete("/cancel/:buddyId", cancelRequest);
router.put("/gym-profile", updateGymProfile);

export default router;
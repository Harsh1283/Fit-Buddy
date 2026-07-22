import { Router } from "express";
import { getChatHistory,markAsSeen,getUnreadCount } from "../controllers/chatController.js";
import { verifytJWT as protect } from "../middleware/authMiddleware.js";

const router=Router();

router.use(protect);
router.get("/history/:buddyId", getChatHistory);
router.put("/seen/:buddyId", markAsSeen);
router.get("/unread-count", getUnreadCount);

export default router;
import { Router } from "express";
import * as notificationController from "../controllers/notificationController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", authenticate, notificationController.listNotifications);
router.patch("/:id/read", authenticate, notificationController.markRead);
router.patch("/read-all", authenticate, notificationController.markAllRead);

export default router;


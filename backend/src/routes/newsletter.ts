import { Router } from "express";
import rateLimit from "express-rate-limit";
import { authenticate, authorize } from "../middleware/authMiddleware.js";
import * as newsletter from "../controllers/newsletterController.js";

const router = Router();
const limiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false });

router.post("/", limiter, newsletter.subscribe);
router.post("/unsubscribe", limiter, newsletter.unsubscribe);

router.get("/subscribers", authenticate, authorize("admin", "staff"), newsletter.listSubscribers);
router.delete("/subscribers/:id", authenticate, authorize("admin"), newsletter.removeSubscriber);

export default router;

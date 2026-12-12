import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as newsletter from "../controllers/newsletterController.js";

const router = Router();
const limiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false });

router.post("/", limiter, newsletter.subscribe);
router.post("/unsubscribe", limiter, newsletter.unsubscribe);

export default router;

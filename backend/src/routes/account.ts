import { Router } from "express";
import * as account from "../controllers/accountController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = Router();
router.use(authenticate);
router.get("/sessions", account.listSessions);
router.post("/sessions/revoke-all", account.revokeOtherSessions);
router.delete("/sessions/:id", account.revokeSession);
export default router;
